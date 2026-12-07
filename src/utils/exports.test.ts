import test from 'node:test';
import assert from 'node:assert/strict';
import {
  brandsToCsv,
  brandsToPdfBytes,
  buildDynoCsvFilename,
  comparisonToCsv,
  comparisonToPdfBytes,
  dynoCurvesToCsv,
  escapeCsvCell,
  vehicleDetailToPdfBytes,
  vehiclesToCsv,
  vehiclesToPdfBytes,
} from './exports';
import { SA_BRAND_PROFILES, SA_VEHICLES } from '../data/saVehicles';

test('escapeCsvCell properly quotes commas, quotes, and newlines', () => {
  assert.equal(escapeCsvCell('Brembo'), 'Brembo');
  assert.equal(escapeCsvCell('Brembo, 6-Piston'), '"Brembo, 6-Piston"');
  assert.equal(escapeCsvCell('6"30\' "GT"'), '"6""30\' ""GT"""');
});

test('vehiclesToCsv exports header and matching row counts including tyres, powertrain, and post-plan cost', () => {
  const subset = SA_VEHICLES.slice(0, 3);
  const csv = vehiclesToCsv(subset);
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 4);
  assert.ok(lines[0].includes('Effective Price (ZAR)'));
  assert.ok(lines[0].includes('Powertrain'));
  assert.ok(lines[0].includes('Claimed Range (km)'));
  assert.ok(lines[0].includes('Stock Tyres'));
  assert.ok(lines[0].includes('Monthly Cost Post-Plan (ZAR)'));
  assert.ok(lines[0].includes('Active SA Recalls'));
  assert.ok(lines[1].includes('Toyota'));
  assert.ok(lines[3].includes('Toyota'));
});

test('comparisonToCsv and brandsToCsv produce structured CSV exports', () => {
  const compCsv = comparisonToCsv(SA_VEHICLES[0], SA_VEHICLES[2]);
  assert.ok(compCsv.includes('Specification,'));
  assert.ok(compCsv.includes('Verified Source URL'));
  assert.ok(compCsv.includes('Stock Tyres'));
  assert.ok(compCsv.includes('Monthly Ownership (Post Plan/Warranty)'));

  const brandCsv = brandsToCsv(SA_BRAND_PROFILES);
  const brandLines = brandCsv.split('\r\n');
  assert.equal(brandLines.length, SA_BRAND_PROFILES.length + 1);
});

test('PDF generators output valid PDF 1.4 structure with xref, EOF markers, and ownership/tyre specs', () => {
  const listBytes = vehiclesToPdfBytes(SA_VEHICLES.slice(0, 4));
  const listStr = new TextDecoder().decode(listBytes);
  assert.ok(listStr.startsWith('%PDF-1.4\n'));
  assert.ok(listStr.includes('xref\n'));
  assert.ok(listStr.trimEnd().endsWith('%%EOF'));
  assert.ok(listStr.includes('AutoSpec SA - Search Results Export'));

  const detailBytes = vehicleDetailToPdfBytes(SA_VEHICLES[0]);
  const detailStr = new TextDecoder().decode(detailBytes);
  assert.ok(detailStr.startsWith('%PDF-1.4\n'));
  assert.ok(detailStr.includes('Verified Source: https://topauto.co.za/car-prices/'));
  assert.ok(detailStr.includes('Not stated by OEM'));
  assert.ok(detailStr.includes('Stock Tyres:'));
  assert.ok(detailStr.includes('Cost of Ownership'));
  assert.ok(detailStr.includes('AFTER service'));

  const compBytes = comparisonToPdfBytes(SA_VEHICLES[0], SA_VEHICLES[2]);
  const compStr = new TextDecoder().decode(compBytes);
  assert.ok(compStr.startsWith('%PDF-1.4\n'));
  assert.ok(compStr.includes('Side-by-Side Comparison Report'));

  const brandBytes = brandsToPdfBytes(SA_BRAND_PROFILES);
  const brandStr = new TextDecoder().decode(brandBytes);
  assert.ok(brandStr.startsWith('%PDF-1.4\n'));
  assert.ok(brandStr.includes('Toyota'));
});

test('comparisonToCsv and comparisonToPdfBytes support up to 4 vehicles side by side with licence, e-hailing, and insurance rows', () => {
  const four = SA_VEHICLES.slice(0, 4);
  const csv = comparisonToCsv(four);
  const lines = csv.split('\r\n');
  // Header should have Specification + 4 vehicle columns = 5 columns
  assert.equal(lines[0].split(',').length, 5);
  assert.ok(csv.includes('SA Annual Licence Disk Fee'));
  assert.ok(csv.includes('E-Hailing Eligibility & Viability'));
  assert.ok(csv.includes('Est. Profile Insurance (Monthly)'));
  assert.ok(csv.includes('AWD Power Splits'));

  const pdfBytes = comparisonToPdfBytes(four);
  const pdfStr = new TextDecoder().decode(pdfBytes);
  assert.ok(pdfStr.startsWith('%PDF-1.4\n'));
  assert.ok(pdfStr.includes('4-Vehicle Side-by-Side Comparison Report'));
  assert.ok(pdfStr.includes('Vehicle D:'));
});

test('dynoCurvesToCsv exports strictly raw RPM breakpoints for single and overlaid curves without fabricating missing points', () => {
  const golf = SA_VEHICLES[0];
  const singleCsv = dynoCurvesToCsv([
    {
      id: golf.id,
      label: `${golf.brand} ${golf.model}`,
      curve: golf.torquePowerCurve,
      redlineRpm: 6500,
    },
  ]);
  const singleLines = singleCsv.split('\r\n');
  assert.equal(singleLines.length, golf.torquePowerCurve.length + 1);
  assert.equal(
    singleLines[0],
    `RPM,${golf.brand} ${golf.model} Power (kW),${golf.brand} ${golf.model} Power (hp),${golf.brand} ${golf.model} Torque (Nm),${golf.brand} ${golf.model} Redline RPM`
  );
  const firstPt = [...golf.torquePowerCurve].sort((a, b) => a.rpm - b.rpm)[0];
  const expectedHp = Math.round(firstPt.powerKw * 1.34102 * 10) / 10;
  assert.equal(
    singleLines[1],
    `${firstPt.rpm},${firstPt.powerKw},${expectedHp},${firstPt.torqueNm},6500`
  );

  // Two curves with mismatched RPM grids + EV null redline + comma in label
  const overlayCsv = dynoCurvesToCsv([
    {
      id: 'trim-a',
      label: 'Golf 8, GTI',
      curve: [
        { rpm: 2000, powerKw: 75, torqueNm: 370 },
        { rpm: 5000, powerKw: 180, torqueNm: 344 },
      ],
      redlineRpm: 6500,
    },
    {
      id: 'trim-b',
      label: 'EV Dual-Motor',
      curve: [
        { rpm: 2000, powerKw: 120, torqueNm: 500 },
        { rpm: 7000, powerKw: 220, torqueNm: 300 },
      ],
      redlineRpm: null,
    },
  ]);
  const overlayLines = overlayCsv.split('\r\n');
  assert.equal(overlayLines.length, 4); // Header + 3 unique RPMs (2000, 5000, 7000)
  assert.ok(overlayLines[0].includes('"Golf 8, GTI Power (kW)"'));
  assert.ok(overlayLines[0].includes('EV Dual-Motor Torque (Nm)'));
  // 2000 RPM present in both; EV redline cell is empty
  assert.equal(overlayLines[1], '2000,75,100.6,370,6500,120,160.9,500,');
  // 5000 RPM only in Trim A -> Trim B cells stay blank
  assert.equal(overlayLines[2], '5000,180,241.4,344,6500,,,,');
  // 7000 RPM only in Trim B -> Trim A cells stay blank
  assert.equal(overlayLines[3], '7000,,,,,220,295,300,');

  // Empty input returns clean header-only CSV
  assert.equal(dynoCurvesToCsv([]), 'RPM');
});

test('buildDynoCsvFilename builds deterministic, slugified filenames for single and multi-curve exports', () => {
  const sampleCurve = [{ rpm: 2000, powerKw: 80, torqueNm: 350 }];
  assert.equal(
    buildDynoCsvFilename(
      [{ id: 'a', label: 'Golf 8 GTI', curve: sampleCurve }],
      '2025 Volkswagen Golf 8 GTI & R'
    ),
    'autospec-sa-dyno-2025-volkswagen-golf-8-gti-r-golf-8-gti.csv'
  );
  assert.equal(
    buildDynoCsvFilename(
      [
        { id: 'a', label: 'Golf 8 GTI', curve: sampleCurve },
        { id: 'b', label: 'Golf 8 R', curve: sampleCurve },
      ],
      '2025 Volkswagen Golf 8 GTI & R'
    ),
    'autospec-sa-dyno-2025-volkswagen-golf-8-gti-r-2-curves-overlay.csv'
  );
  assert.equal(
    buildDynoCsvFilename([], 'empty'),
    'autospec-sa-dyno-empty.csv'
  );
});


