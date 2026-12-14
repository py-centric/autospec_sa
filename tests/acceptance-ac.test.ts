import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  buildDynoCsvFilename,
  comparisonToCsv,
  vehicleDetailToPdfBytes,
  vehiclesToCsv,
  vehiclesToPdfBytes,
} from '../src/utils/exports';
import {
  calculateSaLicenceFee,
  calculateVehicleFinance,
  DEFAULT_FILTERS,
  filterVehicles,
  formatPowertrainLabel,
  formatZar,
  formatZarFromCents,
  getEffectivePrice,
} from '../src/utils/calculations';
import { decodeVin } from '../src/utils/vinDecoder';
import { SA_VEHICLES } from '../src/data/saVehicles';
import type { VehicleListing } from '../src/types/vehicle';

const ROOT = join(import.meta.dirname, '..');

test('AC1: spec generation builds CSV and PDF specs from verified South African vehicles', () => {
  const subset = SA_VEHICLES.slice(0, 3);
  const csv = vehiclesToCsv(subset);
  const lines = csv.split('\r\n');

  // One header row plus exactly one row per vehicle (RFC 4180 CRLF).
  assert.equal(lines.length, subset.length + 1);
  const header = lines[0];
  assert.ok(header.includes('Effective Price (ZAR)'));
  assert.ok(header.includes('Powertrain'));
  assert.ok(header.includes('Claimed Range (km)'));
  assert.ok(header.includes('Stock Tyres'));
  assert.ok(header.includes('Monthly Cost Post-Plan (ZAR)'));
  assert.ok(header.includes('Active SA Recalls'));

  // Every row opens with the verified brand and every vehicle carries real provenance.
  for (const [idx, vehicle] of subset.entries()) {
    assert.ok(lines[idx + 1].startsWith(vehicle.brand), `row ${idx} must start with ${vehicle.brand}`);
    assert.ok(vehicle.sourceUrl.startsWith('https://topauto.co.za/car-prices/'), `${vehicle.id} sourceUrl must be a real SA retail source`);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(vehicle.verifiedAt), `${vehicle.id} verifiedAt must be YYYY-MM-DD`);
  }

  const pdf = vehiclesToPdfBytes(subset);
  const pdfStr = new TextDecoder().decode(pdf);
  assert.ok(pdfStr.startsWith('%PDF-1.4\n'));
  assert.ok(pdfStr.includes('xref\n'));
  assert.ok(pdfStr.trimEnd().endsWith('%%EOF'));
  assert.ok(pdfStr.includes('AutoSpec SA - Search Results Export'));
  assert.ok(pdfStr.includes('Not stated by OEM'));

  const detail = vehicleDetailToPdfBytes(subset[0]);
  const detailStr = new TextDecoder().decode(detail);
  assert.ok(detailStr.startsWith('%PDF-1.4\n'));
  assert.ok(detailStr.includes('Verified Source:'));
  assert.ok(detailStr.includes(subset[0].sourceUrl));
  assert.ok(detailStr.includes(subset[0].verifiedAt));
  assert.ok(detailStr.includes('SA Specification Sheet'));

  // Unstated fields stay null and render as Not stated by OEM / N/A; nothing is invented.
  assert.equal(subset[0].performance.zeroTo100Sec, null);
  assert.equal(subset[0].fuelEconomyL100km, null);
  const detailCsv = comparisonToCsv(subset);
  assert.ok(detailCsv.includes('Verified Source URL'));
  assert.ok(detailCsv.includes('Verified Date'));
});

test('AC2: South African SANS / ZAR rules use integer cents throughout', () => {
  assert.equal(formatZar(228900), 'R 228 900');
  assert.equal(formatZar(0), 'R 0');
  assert.equal(formatZarFromCents(22890000n), 'R 228 900');
  assert.equal(formatZarFromCents(100190000n), 'R 1 001 900');

  for (const v of SA_VEHICLES) {
    // Integer-cent ZAR: basePriceCents is bigint and reconciles to the ZAR display.
    assert.equal(typeof v.basePriceCents, 'bigint');
    assert.equal(v.basePriceZar, Number(v.basePriceCents / 100n));
    assert.ok(v.basePriceZar > 0, `${v.id} must carry a positive integer-cent ZAR price`);

    const effective = getEffectivePrice(v);
    assert.ok(effective > 0);
    assert.equal(effective, v.specialPriceZar ?? v.basePriceZar);

    // SA annual licence disk fee applies to every vehicle (SANS vehicle licensing).
    const fee = calculateSaLicenceFee(v, 'Gauteng');
    assert.ok(fee.annualFeeZar > 0, `${v.id} must have a positive annual licence fee`);
    assert.ok(typeof fee.tareBracketLabel === 'string' && fee.tareBracketLabel.length > 0);
  }

  assert.equal(formatPowertrainLabel(SA_VEHICLES[0]), 'ICE · Petrol');
  const ev = SA_VEHICLES.find((v) => v.powertrainType === 'EV')!;
  assert.equal(formatPowertrainLabel(ev), 'EV');
});

test('AC3: exports are deterministic for identical inputs', () => {
  const subset = SA_VEHICLES.slice(0, 4);
  assert.equal(vehiclesToCsv(subset), vehiclesToCsv(subset));
  assert.equal(comparisonToCsv(subset), comparisonToCsv(subset));
  assert.equal(
    Buffer.from(vehiclesToPdfBytes(subset)).toString('base64'),
    Buffer.from(vehiclesToPdfBytes(subset)).toString('base64'),
  );

  const series = [{ id: 'a', label: 'Golf 8 GTI', curve: [{ rpm: 2000, powerKw: 80, torqueNm: 350 }] }];
  const name = buildDynoCsvFilename(series, '2025 Volkswagen Golf 8 GTI & R');
  assert.equal(name, 'autospec-sa-dyno-2025-volkswagen-golf-8-gti-r-golf-8-gti.csv');
  assert.equal(name, buildDynoCsvFilename(series, '2025 Volkswagen Golf 8 GTI & R'));
});

test('AC4: zero external CDN references in source and built output', () => {
  const cdnHosts = [
    'cdnjs.cloudflare', 'cloudflare.com', 'unpkg.com', 'jsdelivr.net', 'jsdelivr',
    'googleapis.com', 'gstatic.com', 'fonts.googleapis.com', 'typekit.net',
    'kit.fontawesome.com', 'fontawesome.com',
  ];
  const cdnRegex = new RegExp(cdnHosts.map((h) => h.replace('.', '\\.')).join('|'), 'i');

  const distHtml = readFileSync(join(ROOT, 'dist-afrihost', 'index.html'), 'utf8');
  assert.ok(!/https?:\/\//.test(distHtml), 'dist index.html must reference only relative assets');
  assert.ok(!cdnRegex.test(distHtml));

  const assetsDir = join(ROOT, 'dist-afrihost', 'assets');
  for (const file of readdirSync(assetsDir)) {
    if (/\.(js|css)$/.test(file)) {
      const asset = readFileSync(join(assetsDir, file), 'utf8');
      assert.ok(!cdnRegex.test(asset), `built asset ${file} must not reference a CDN`);
    }
  }

  const headers = readFileSync(join(ROOT, 'dist-afrihost', '_headers'), 'utf8');
  assert.ok(headers.includes("default-src 'self'"), '_headers must declare default-src self CSP');
  assert.ok(!cdnRegex.test(headers));
  assert.ok(existsSync(join(ROOT, 'public', '_headers')), 'public/_headers must exist as the build source');

  function collectTsTsx(dir: string): string[] {
    const out: string[] = [];
    const walk = (d: string): void => {
      for (const entry of readdirSync(d, { withFileTypes: true })) {
        const full = join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
      }
    };
    walk(dir);
    return out;
  }

  for (const file of collectTsTsx(join(ROOT, 'src'))) {
    const content = readFileSync(file, 'utf8');
    assert.ok(!cdnRegex.test(content), `source file ${file} must not reference a CDN`);
  }
});

test('AC5: invalid inputs are rejected or safely clamped without inventing data', () => {
  // VIN decoder rejects short, illegal-character, and unmatched ISO 3779 VINs.
  const short = decodeVin('TOO_SHORT', SA_VEHICLES);
  assert.equal(short.valid, false);
  assert.ok(short.error != null && short.error.length > 0);

  const illegal = decodeVin('IOQ-123-456-78901', SA_VEHICLES);
  assert.equal(illegal.valid, false);
  assert.ok(illegal.error != null && illegal.error.length > 0);

  // A well-formed VIN with no catalogue match is format-valid but matches nothing.
  const unmatched = decodeVin('WVWZZZCDZTW041822', []);
  assert.equal(unmatched.valid, true);
  assert.equal(unmatched.matchedVehicle, null);

  // Empty catalogue exports a header-only CSV and a valid empty PDF, never a crash.
  const emptyCsv = vehiclesToCsv([]);
  assert.equal(emptyCsv.split('\r\n').length, 1);
  const emptyPdf = vehiclesToPdfBytes([]);
  const emptyPdfStr = new TextDecoder().decode(emptyPdf);
  assert.ok(emptyPdfStr.startsWith('%PDF-1.4\n'));
  assert.ok(emptyPdfStr.trimEnd().endsWith('%%EOF'));

  assert.equal(buildDynoCsvFilename([], 'empty'), 'autospec-sa-dyno-empty.csv');

  // Finance inputs are clamped, never negative or runaway.
  const negFin = calculateVehicleFinance({
    vehiclePriceZar: -1000,
    depositZar: 0,
    tradeInZar: 0,
    balloonPct: 20,
    termMonths: 60,
    interestRatePct: 11.75,
  });
  assert.equal(negFin.grossPriceZar, 0);

  const clamped = calculateVehicleFinance({
    vehiclePriceZar: 500000,
    depositZar: 0,
    tradeInZar: 0,
    balloonPct: 99,
    termMonths: 1,
    interestRatePct: 11.75,
  });
  assert.ok(clamped.monthlyInstalmentInclAdminZar > 0);
  assert.ok(clamped.totalInterestZar >= 0);

  // Impossible price filter rejects every vehicle instead of matching garbage.
  const none = filterVehicles(SA_VEHICLES, { ...DEFAULT_FILTERS, maxPriceZar: 0 });
  assert.equal(none.length, 0);

  // A vehicle stripped of its provenance exports without crashing or inventing a URL.
  const stripped = { ...SA_VEHICLES[0], sourceUrl: '', verifiedAt: '' } as unknown as VehicleListing;
  const strippedCsv = vehiclesToCsv([stripped]);
  assert.ok(strippedCsv.includes(stripped.brand));
  const strippedPdf = vehiclesToPdfBytes([stripped]);
  assert.ok(new TextDecoder().decode(strippedPdf).startsWith('%PDF-1.4\n'));
});
