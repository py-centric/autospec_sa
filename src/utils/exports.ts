import {
  DriverOnboardingProfile,
  TorquePowerPoint,
  VehicleListing,
  BrandProfile,
} from '../types/vehicle';
import {
  calculateOwnershipBreakdown,
  calculateProfileInsuranceEstimate,
  calculateSaLicenceFee,
  DEFAULT_ONBOARDING_PROFILE,
  evaluateEhailingViability,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  getActiveRecalls,
  getDiscountAmount,
  getEffectivePrice,
} from './calculations';
import {
  formatGroundClearanceSummary,
  getVehicleGroundClearance,
} from '../data/saGroundClearance';
import { getVehicleParkingAndAutonomousSpec } from '../data/saParkingAndAutonomousSpecs';

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvDocument(
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...bodyLines].join('\r\n');
}

export function vehiclesToCsv(vehicles: VehicleListing[]): string {
  const headers = [
    'Brand',
    'Model',
    'Year',
    'Category',
    'Body Style',
    'Listing Type',
    'Powertrain',
    'Effective Price (ZAR)',
    'Demo Savings (ZAR)',
    'Engine Code',
    'Capacity (cc)',
    'Power (kW)',
    'Power (hp)',
    'Torque (Nm)',
    'Drivetrain',
    'Gearbox',
    'Efficiency',
    'Claimed Range (km)',
    'Stock Tyres',
    'Tyre Replacement Set (ZAR)',
    'Monthly Cost In-Plan (ZAR)',
    'Monthly Cost Post-Plan (ZAR)',
    'Active SA Recalls',
    '0-100 km/h (s)',
    'Quarter Mile (s)',
    'Trap Speed (km/h)',
    'Brake Supplier',
    'Brake Pistons (F/R)',
    'Nurburgring Lap',
    'SA Safety Stars',
    'Airbags',
    'Reliability (/5)',
    'Warranty',
    'Service Plan',
    '3-Yr Resale (%)',
    'Trims Count',
  ];

  const rows = vehicles.map((v) => {
    const ownership = calculateOwnershipBreakdown(v, {
      annualKm: 18000,
      ownershipYears: 5,
      selectedAddonIds: [],
    });
    return [
      v.brand,
      v.model,
      v.year,
      v.category === 'motorbike' ? 'Motorbike' : 'Car',
      v.bodyStyle,
      v.listingType,
      formatPowertrainLabel(v),
      getEffectivePrice(v),
      getDiscountAmount(v),
      v.engineCode,
      v.engineCapacityCc,
      v.powerKw,
      v.powerHp,
      v.torqueNm,
      v.drivetrain,
      v.gearbox,
      formatEfficiency(v),
      v.claimedRangeKm,
      v.stockTyres.brandAndModel,
      v.stockTyres.replacementSetZar,
      ownership.monthlyCostDuringPlanZar,
      ownership.monthlyCostAfterPlanZar,
      getActiveRecalls(v).length,
      v.performance.zeroTo100Sec ?? 'N/A',
      v.performance.quarterMileSec ?? 'N/A',
      v.performance.quarterMileTrapKmh ?? 'N/A',
      v.brakes ? v.brakes.supplier : 'Not stated by OEM',
      v.brakes ? `${v.brakes.frontPistons}F/${v.brakes.rearPistons}R` : 'N/A',
      v.nurburgring ? v.nurburgring.lapTime : 'N/A',
      v.safetySA.stars > 0 ? v.safetySA.stars : 'Not stated by OEM',
      v.safetySA.airbags,
      v.reliabilityRating,
      v.warranty,
      v.servicePlan,
      v.resaleRetention3YrPct,
      v.trims.length,
    ];
  });

  return buildCsvDocument(headers, rows);
}

function resolveComparisonVehicles(
  firstOrList: VehicleListing | VehicleListing[],
  second?: VehicleListing
): VehicleListing[] {
  if (Array.isArray(firstOrList)) {
    return firstOrList.slice(0, 4);
  }
  return second ? [firstOrList, second] : [firstOrList];
}

export function comparisonToCsv(
  firstOrList: VehicleListing | VehicleListing[],
  second?: VehicleListing,
  profile: DriverOnboardingProfile = DEFAULT_ONBOARDING_PROFILE
): string {
  const list = resolveComparisonVehicles(firstOrList, second);
  const owns = list.map((v) =>
    calculateOwnershipBreakdown(v, {
      annualKm: 18000,
      ownershipYears: 5,
      selectedAddonIds: [],
    })
  );
  const licences = list.map((v) => calculateSaLicenceFee(v, profile.province ?? 'Gauteng'));
  const ehailings = list.map((v) => evaluateEhailingViability(v));
  const insurances = list.map((v) => calculateProfileInsuranceEstimate(v, profile));

  const headers = [
    'Specification',
    ...list.map((v) => `${v.year} ${v.brand} ${v.model}`),
  ];

  const buildRow = (label: string, getter: (v: VehicleListing, idx: number) => string | number) => [
    label,
    ...list.map((v, idx) => getter(v, idx)),
  ];

  const rows: Array<Array<string | number>> = [
    buildRow('Listed Price (ZAR)', (v) => formatZar(getEffectivePrice(v))),
    buildRow('Verified Source URL', (v) => v.sourceUrl),
    buildRow('Verified Date', (v) => v.verifiedAt),
    buildRow('Powertrain Classification', (v) => formatPowertrainLabel(v)),
    buildRow('Claimed Range (km)', (v) => v.claimedRangeKm !== null ? `${v.claimedRangeKm} km` : 'Not stated by OEM'),
    buildRow('Fuel / Energy Efficiency', (v) => formatEfficiency(v)),
    buildRow('Engine Family & Generation', (v) => v.engineSpec ? `${v.engineSpec.engineFamilyName} (${v.engineSpec.engineGeneration})` : v.engineCode),
    buildRow('Power Rating (Crank vs Wheel)', (v) => v.engineSpec ? `${v.engineSpec.crankKw} kW / ${v.engineSpec.crankHp} hp (${v.engineSpec.powerMeasurement}) | ~${v.engineSpec.wheelHp} whp` : `${v.powerKw} kW (${v.powerHp} hp)`),
    buildRow('AWD Power Splits', (v) => v.drivetrainHardware?.awdPowerSplits?.map((m) => `${m.mode}: ${m.splitLabel}`).join('; ') ?? '2WD / Single-Axle'),
    buildRow('Differential & LSD', (v) => v.drivetrainHardware ? `${v.drivetrainHardware.differentialType} | LSD: ${v.drivetrainHardware.hasLsd ? 'Yes' : 'No'}` : v.drivetrain),
    buildRow('Parking & Drift Brake', (v) => v.drivetrainHardware ? `${v.drivetrainHardware.parkingBrakeType} | Drift: ${v.drivetrainHardware.hasDriftBrake ? 'Yes' : 'No'}` : 'Standard'),
    buildRow('Park Assist & Autonomy', (v) => {
      const p = getVehicleParkingAndAutonomousSpec(v);
      return `${p.autonomyLevel} | ${p.parkAssistSystemName} | ${p.pdcSensorCoverage}`;
    }),
    buildRow('Key & App Telematics', (v) => {
      const p = getVehicleParkingAndAutonomousSpec(v);
      return `App: ${p.appName} | Remote Park: ${p.remoteParkingSupported ? 'Yes' : 'No'} | Remote Start: ${p.remoteStartSupported ? 'Yes' : 'No'} | Climate: ${p.climatePreConditioningSupported ? 'Yes' : 'No'}`;
    }),
    buildRow('Suspension & Active Damping', (v) => v.suspensionSpec ? `${v.suspensionSpec.hasActiveSuspension ? `Active (${v.suspensionSpec.activeSuspensionSystem ?? 'Adaptive'})` : 'Passive'} | ${v.suspensionSpec.frontSuspension} / ${v.suspensionSpec.rearSuspension}` : 'Standard'),
    buildRow('Ground Clearance & Off-Road Angles', (v) => formatGroundClearanceSummary(getVehicleGroundClearance(v))),
    buildRow('Stock Tyres', (v) => v.stockTyres.brandAndModel),
    buildRow('Tyre Fitment & Rating', (v) => `${v.stockTyres.setupType ?? (v.stockTyres.isStaggered ? 'Staggered' : 'Square')} | ${v.stockTyres.sizeSummary}${v.stockTyres.performanceScore != null ? ` | Perf ${v.stockTyres.performanceScore.toFixed(1)}/10, Dur ${v.stockTyres.durabilityScore?.toFixed(1) ?? '-'}/10` : ''}`),
    buildRow('Tyre Replacement Set', (v) => formatZar(v.stockTyres.replacementSetZar)),
    buildRow('Monthly Ownership (In Plan)', (_, idx) => formatZar(owns[idx].monthlyCostDuringPlanZar)),
    buildRow('Monthly Ownership (Post Plan/Warranty)', (_, idx) => formatZar(owns[idx].monthlyCostAfterPlanZar)),
    buildRow('SA Annual Licence Disk Fee', (_, idx) => `${formatZar(licences[idx].annualFeeZar)}/yr (${licences[idx].tareBracketLabel})`),
    buildRow('E-Hailing Eligibility & Viability', (_, idx) => ehailings[idx].eligible ? `${ehailings[idx].viabilityTier} (${ehailings[idx].eligiblePlatforms.join('/')})` : `Ineligible: ${ehailings[idx].disqualificationReason}`),
    buildRow('Est. Profile Insurance (Monthly)', (_, idx) => `${formatZar(insurances[idx].monthlyZar)}/mo (${insurances[idx].riskRatingLabel})`),
    buildRow('Active SA Recalls', (v) => getActiveRecalls(v).length),
    buildRow('Category & Body Style', (v) => `${v.category} / ${v.bodyStyle}`),
    buildRow('Engine Code', (v) => v.engineCode),
    buildRow('Capacity (cc)', (v) => v.engineCapacityCc ?? 'Not stated by OEM'),
    buildRow('Power (kW / hp)', (v) => `${v.powerKw} kW (${v.powerHp} hp)`),
    buildRow('Torque (Nm)', (v) => v.torqueNm),
    buildRow('Drivetrain', (v) => v.drivetrain),
    buildRow('Gearbox', (v) => v.gearbox),
    buildRow('0-100 km/h (s)', (v) => v.performance.zeroTo100Sec ?? 'Not stated by OEM'),
    buildRow('Quarter Mile', (v) => v.performance.quarterMileSec !== null ? `${v.performance.quarterMileSec}s @ ${v.performance.quarterMileTrapKmh ?? 'N/A'} km/h` : 'Not stated by OEM'),
    buildRow('Brakes & Pistons', (v) => v.brakes ? `${v.brakes.supplier} (${v.brakes.frontPistons}F/${v.brakes.rearPistons}R, ${v.brakes.frontDiscMm}mm)` : 'Not stated by OEM'),
    buildRow('Nurburgring Lap Time', (v) => v.nurburgring?.lapTime ?? 'Not Recorded'),
    buildRow('Warranty', (v) => v.warranty),
    buildRow('Service Plan', (v) => v.servicePlan),
    buildRow('Maintenance Plan', (v) => v.maintenancePlan),
    buildRow('SA Safety Rating', (v) => v.safetySA.agency),
    buildRow('Reliability (/5.0)', (v) => v.reliabilityRating),
    buildRow('3-Yr Resale Retention', (v) => `${v.resaleRetention3YrPct}%`),
  ];

  return buildCsvDocument(headers, rows);
}

export function brandsToCsv(brands: BrandProfile[]): string {
  const headers = [
    'Brand',
    'Origin / Assembly',
    'SA Dealers',
    'Locally Built in SA',
    'Reliability (/5.0)',
    'Parts Availability (/10)',
    '3-Yr Resale Retention (%)',
    'Avg Safety Stars',
    'Warranty Baseline',
    'Aftermarket Ecosystem',
  ];

  const rows = brands.map((b) => [
    b.brand,
    b.country,
    b.saDealerCount,
    b.localAssembly ? 'Yes' : 'No',
    b.reliabilityIndex,
    b.partsAvailabilityScore,
    b.avgResaleRetention3YrPct,
    b.avgSafetyStars > 0 ? b.avgSafetyStars : 'Motorbike IMU',
    b.avgWarranty,
    b.aftermarketEcosystem,
  ]);

  return buildCsvDocument(headers, rows);
}

export interface DynoExportSeries {
  id: string;
  label: string;
  curve: TorquePowerPoint[];
  redlineRpm?: number | null;
}

function slugifyFilenamePart(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

/**
 * Builds a clean, descriptive `.csv` filename for one or more displayed dyno curves.
 */
export function buildDynoCsvFilename(
  series: DynoExportSeries[],
  prefix?: string
): string {
  const validSeries = series.filter((s) => s.curve.length > 0);
  const parts: string[] = ['autospec-sa-dyno'];
  if (prefix && prefix.trim().length > 0) {
    const cleanPrefix = slugifyFilenamePart(prefix);
    if (cleanPrefix) parts.push(cleanPrefix);
  }
  if (validSeries.length === 1) {
    const cleanLabel = slugifyFilenamePart(validSeries[0].label);
    if (cleanLabel && !parts.includes(cleanLabel)) {
      parts.push(cleanLabel);
    }
  } else if (validSeries.length > 1) {
    parts.push(`${validSeries.length}-curves-overlay`);
  }
  return `${parts.join('-')}.csv`;
}

/**
 * Serializes the raw data points of one or more displayed dyno curves into RFC 4180 CSV.
 * Rows are anchored on the sorted union of raw RPM breakpoints across all curves;
 * missing breakpoints for a given series remain empty cells (never fabricated/interpolated)
 * so downstream offline tools (Excel, Google Sheets, pandas, MATLAB) receive strictly raw telemetry.
 */
export function dynoCurvesToCsv(series: DynoExportSeries[]): string {
  const validSeries = series.filter((s) => s.curve.length > 0);
  if (validSeries.length === 0) {
    return buildCsvDocument(['RPM'], []);
  }

  const headers: string[] = ['RPM'];
  const curveLookupMaps: Array<Map<number, TorquePowerPoint>> = [];
  const rpmSet = new Set<number>();

  for (const s of validSeries) {
    const label = s.label.trim() || s.id;
    headers.push(
      `${label} Power (kW)`,
      `${label} Power (hp)`,
      `${label} Torque (Nm)`,
      `${label} Redline RPM`
    );

    const pointMap = new Map<number, TorquePowerPoint>();
    for (const pt of s.curve) {
      rpmSet.add(pt.rpm);
      pointMap.set(pt.rpm, pt);
    }
    curveLookupMaps.push(pointMap);
  }

  const sortedRpms = Array.from(rpmSet).sort((a, b) => a - b);
  const rows = sortedRpms.map((rpm) => {
    const row: Array<string | number> = [rpm];
    validSeries.forEach((s, idx) => {
      const pt = curveLookupMaps[idx].get(rpm);
      if (pt) {
        const powerHp = Math.round(pt.powerKw * 1.34102 * 10) / 10;
        row.push(
          pt.powerKw,
          powerHp,
          pt.torqueNm,
          typeof s.redlineRpm === 'number' && s.redlineRpm > 0 ? s.redlineRpm : ''
        );
      } else {
        row.push('', '', '', '');
      }
    });
    return row;
  });

  return buildCsvDocument(headers, rows);
}

// ============================================================================
// Pure Client-Side PDF 1.4 Generator (Zero External Dependencies)
// ============================================================================

function sanitizePdfAscii(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/ü/g, 'u')
    .replace(/Ü/g, 'U')
    .replace(/ö/g, 'o')
    .replace(/Ö/g, 'O')
    .replace(/é/g, 'e')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfString(text: string): string {
  return sanitizePdfAscii(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars: number): string[] {
  const clean = sanitizePdfAscii(text);
  if (clean.length <= maxChars) return [clean];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface PdfLineItem {
  text: string;
  bold?: boolean;
  size?: number;
  spaceAfter?: number;
}

export function generatePdfBytes(title: string, subtitle: string, items: PdfLineItem[]): Uint8Array {
  // A4 portrait: 595 x 842 pt
  const pageWidth = 595;
  const pageHeight = 842;
  const marginX = 42;
  const topY = 795;
  const bottomY = 52;

  const pagesContent: string[] = [];
  let streamLines: string[] = [];
  let y = topY;

  const pushHeader = (isCont: boolean) => {
    streamLines.push('BT');
    streamLines.push('/F2 14 Tf');
    streamLines.push(`${marginX} ${y} Td`);
    streamLines.push(`(${escapePdfString(isCont ? `${title} (Continued)` : title)}) Tj`);
    streamLines.push('ET');
    y -= 18;

    streamLines.push('BT');
    streamLines.push('/F1 9 Tf');
    streamLines.push(`${marginX} ${y} Td`);
    streamLines.push(`(${escapePdfString(subtitle)}) Tj`);
    streamLines.push('ET');
    y -= 12;

    streamLines.push(`${marginX} ${y} m ${pageWidth - marginX} ${y} l 0.6 w S`);
    y -= 18;
  };

  pushHeader(false);

  for (const item of items) {
    const fontSize = item.size ?? 9.5;
    const lineHeight = fontSize + 4;
    const maxChars = fontSize >= 11 ? 82 : 96;
    const wrapped = wrapLine(item.text, maxChars);

    for (const line of wrapped) {
      if (y - lineHeight < bottomY) {
        pagesContent.push(streamLines.join('\n'));
        streamLines = [];
        y = topY;
        pushHeader(true);
      }
      const fontRef = item.bold ? '/F2' : '/F1';
      streamLines.push('BT');
      streamLines.push(`${fontRef} ${fontSize} Tf`);
      streamLines.push(`${marginX} ${y} Td`);
      streamLines.push(`(${escapePdfString(line)}) Tj`);
      streamLines.push('ET');
      y -= lineHeight;
    }

    if (item.spaceAfter) {
      y -= item.spaceAfter;
    }
  }

  pagesContent.push(streamLines.join('\n'));

  // Build PDF Objects:
  // 1: Catalog, 2: Pages, 3: Helvetica (/F1), 4: Helvetica-Bold (/F2),
  // 5..: Page + Content pairs
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjIds: number[] = [];
  const baseObjId = 5;
  pagesContent.forEach((_, idx) => {
    pageObjIds.push(baseObjId + idx * 2);
  });

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
  );

  pagesContent.forEach((contentStream, idx) => {
    const pageId = baseObjId + idx * 2;
    const contentId = pageId + 1;
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}

export function vehiclesToPdfBytes(vehicles: VehicleListing[]): Uint8Array {
  const items: PdfLineItem[] = [];
  vehicles.forEach((v, idx) => {
    const own = calculateOwnershipBreakdown(v, {
      annualKm: 18000,
      ownershipYears: 5,
      selectedAddonIds: [],
    });
    const activeRecalls = getActiveRecalls(v).length;
    items.push({
      text: `${idx + 1}. ${v.year} ${v.brand} ${v.model} [${formatPowertrainLabel(v)}] - ${formatZar(getEffectivePrice(v))}`,
      bold: true,
      size: 11,
      spaceAfter: 2,
    });
    items.push({
      text: `Stock: ${v.listingType.toUpperCase()} | Body: ${v.bodyStyle} | Location: ${v.dealerLocation}${activeRecalls > 0 ? ` | ACTIVE SA RECALLS: ${activeRecalls}` : ''}`,
      size: 9,
    });
    items.push({
      text: `Powertrain: ${v.engineCode} | Output: ${v.powerKw} kW / ${v.torqueNm} Nm | Efficiency: ${formatEfficiency(v)} | Range: ${v.claimedRangeKm !== null ? `${v.claimedRangeKm} km` : 'N/A'}`,
      size: 9,
    });
    items.push({
      text: `Tyres: ${v.stockTyres.brandAndModel} (Set: ${formatZar(v.stockTyres.replacementSetZar)}) | Ownership: ${formatZar(own.monthlyCostDuringPlanZar)}/mo in plan -> ${formatZar(own.monthlyCostAfterPlanZar)}/mo post-plan`,
      size: 9,
    });
    items.push({
      text: `Performance: 0-100 ${v.performance.zeroTo100Sec !== null ? `${v.performance.zeroTo100Sec}s` : 'N/A'} | 1/4 Mile: ${v.performance.quarterMileSec !== null ? `${v.performance.quarterMileSec}s @ ${v.performance.quarterMileTrapKmh ?? 'N/A'} km/h` : 'N/A'} | Brakes: ${v.brakes ? `${v.brakes.supplier} (${v.brakes.frontPistons}F/${v.brakes.rearPistons}R)` : 'Not stated by OEM'}${v.nurburgring ? ` | Nurburgring: ${v.nurburgring.lapTime}` : ''}`,
      size: 9,
      spaceAfter: 10,
    });
  });

  return generatePdfBytes(
    'AutoSpec SA - Search Results Export',
    `South African Car & Motorcycle Directory | ${vehicles.length} Vehicles | Prices in ZAR incl. VAT`,
    items
  );
}

export function vehicleDetailToPdfBytes(v: VehicleListing): Uint8Array {
  const own = calculateOwnershipBreakdown(v, {
    annualKm: 18000,
    ownershipYears: 5,
    selectedAddonIds: [],
  });
  const items: PdfLineItem[] = [
    {
      text: `Listed Price: ${formatZar(getEffectivePrice(v))} (${v.listingType.toUpperCase()} | ${formatPowertrainLabel(v)})`,
      bold: true,
      size: 11,
      spaceAfter: 4,
    },
    { text: `Verified Source: ${v.sourceUrl} (Verified ${v.verifiedAt})` },
    { text: `Dealer / Availability: ${v.dealerLocation} (${v.mileageKm} km)` },
    { text: `Everyday Summary: ${v.everydaySummary}`, spaceAfter: 8 },
    { text: 'Powertrain, Range, Tyres & Post-Plan Ownership Costs', bold: true, size: 11, spaceAfter: 3 },
    {
      text: `Powertrain: ${formatPowertrainLabel(v)} | Efficiency: ${formatEfficiency(v)} | Claimed Range: ${v.claimedRangeKm !== null ? `${v.claimedRangeKm} km` : 'Not stated by OEM'}${v.electricOnlyRangeKm ? ` (${v.electricOnlyRangeKm} km EV)` : ''}`,
    },
    {
      text: `Stock Tyres: ${v.stockTyres.brandAndModel} (${v.stockTyres.sizeSummary}) | Replacement Set: ${formatZar(v.stockTyres.replacementSetZar)}`,
    },
    {
      text: `Cost of Ownership (18,000 km/yr): ${formatZar(own.monthlyCostDuringPlanZar)}/mo during plan | ${formatZar(own.monthlyCostAfterPlanZar)}/mo AFTER service & warranty plan`,
      spaceAfter: 8,
    },
    { text: 'Mechanical & Performance Telemetry', bold: true, size: 11, spaceAfter: 3 },
    {
      text: `Engine: ${v.engineCode} | Layout: ${v.engineLayout} | Capacity: ${v.engineCapacityCc !== null ? `${v.engineCapacityCc} cc` : 'N/A'} | Fuel: ${v.fuelType}`,
    },
    {
      text: `Output: ${v.powerKw} kW (${v.powerHp} hp) | Torque: ${v.torqueNm} Nm | Drivetrain: ${v.drivetrain}`,
    },
    {
      text: `Gearbox: ${v.gearbox} | Efficiency: ${formatEfficiency(v)} | Weight: ${v.performance.kerbWeightKg !== null ? `${v.performance.kerbWeightKg} kg` : 'Not stated by OEM'} | Ground Clearance: ${formatGroundClearanceSummary(getVehicleGroundClearance(v))}`,
    },
    {
      text: `0-100 km/h: ${v.performance.zeroTo100Sec !== null ? `${v.performance.zeroTo100Sec}s` : 'Not stated by OEM'} | Quarter Mile: ${v.performance.quarterMileSec !== null ? `${v.performance.quarterMileSec}s @ ${v.performance.quarterMileTrapKmh ?? 'N/A'} km/h` : 'Not stated by OEM'} | Top Speed: ${v.performance.topSpeedKmh !== null ? `${v.performance.topSpeedKmh} km/h` : 'Not stated by OEM'}`,
    },
    {
      text: v.brakes
        ? `Brakes: ${v.brakes.supplier} | ${v.brakes.frontPistons}-Piston Front (${v.brakes.frontDiscMm}mm) / ${v.brakes.rearPistons}-Piston Rear (${v.brakes.rearDiscMm}mm)`
        : 'Brakes: Not stated by OEM',
      spaceAfter: 4,
    },
    {
      text: `Parking & Autonomous Systems: ${getVehicleParkingAndAutonomousSpec(v).autonomyLevel} (${getVehicleParkingAndAutonomousSpec(v).pdcSensorCoverage}) | App: ${getVehicleParkingAndAutonomousSpec(v).appName} (Remote Start: ${getVehicleParkingAndAutonomousSpec(v).remoteStartSupported ? 'Yes' : 'No'}, Remote Park: ${getVehicleParkingAndAutonomousSpec(v).remoteParkingSupported ? 'Yes' : 'No'})`,
      spaceAfter: 8,
    },
  ];

  if (v.nurburgring) {
    items.push({
      text: `Official Nurburgring Nordschleife: ${v.nurburgring.lapTime} (${v.nurburgring.driver}, ${v.nurburgring.year}) - ${v.nurburgring.configuration}`,
      bold: true,
      spaceAfter: 8,
    });
  }

  items.push({ text: 'Trim Levels Available in South Africa', bold: true, size: 11, spaceAfter: 3 });
  v.trims.forEach((t) => {
    items.push({
      text: `- ${t.name}: ${formatZar(t.specialPriceZar ?? t.priceZar)} | ${t.powerKw} kW / ${t.torqueNm} Nm | ${t.gearbox} | ${t.brakeSummary}`,
      bold: true,
    });
    items.push({
      text: `  Differences: ${t.keyDifferences.join('; ')}`,
      spaceAfter: 4,
    });
  });

  items.push({ text: 'SA Warranty, Safety, Recalls & Owner Issues', bold: true, size: 11, spaceAfter: 3 });
  items.push({ text: `Warranty: ${v.warranty} | Service: ${v.servicePlan} | Maintenance: ${v.maintenancePlan}` });
  items.push({
    text: `SA Safety (${v.safetySA.agency}): ${v.safetySA.stars > 0 ? `${v.safetySA.stars}/5 Stars` : 'IMU Rider Suite'}, ${v.safetySA.airbags} Airbags. ${v.safetySA.saSpecCaveat}`,
    spaceAfter: 4,
  });

  if (v.recalls.length > 0) {
    v.recalls.forEach((r) => {
      items.push({ text: `Recall ${r.campaignId} [${r.status.toUpperCase()}] (${r.date} - ${r.severity}): ${r.component} - ${r.remedy}` });
    });
  }

  v.commonIssues.forEach((c) => {
    items.push({
      text: `Owner Issue (${c.frequency}): ${c.title} [${c.mileageRangeKm}, Est. ${c.saRepairEstimateZar}] - ${c.symptoms}`,
    });
  });

  return generatePdfBytes(
    `${v.year} ${v.brand} ${v.model} - SA Specification Sheet`,
    `AutoSpec SA Technical & Ownership Report | Reliability: ${v.reliabilityRating.toFixed(1)}/5.0 | 3-Yr Resale: ${v.resaleRetention3YrPct}%`,
    items
  );
}

export function comparisonToPdfBytes(
  firstOrList: VehicleListing | VehicleListing[],
  second?: VehicleListing,
  profile: DriverOnboardingProfile = DEFAULT_ONBOARDING_PROFILE
): Uint8Array {
  const list = resolveComparisonVehicles(firstOrList, second);
  const items: PdfLineItem[] = [];
  const labels = ['A', 'B', 'C', 'D'];

  list.forEach((v, idx) => {
    items.push({
      text: `Vehicle ${labels[idx]}: ${v.year} ${v.brand} ${v.model} (${formatZar(getEffectivePrice(v))}) [${formatPowertrainLabel(v)}]`,
      bold: true,
      size: 11,
      spaceAfter: idx === list.length - 1 ? 8 : 2,
    });
  });

  const addSpecGroup = (label: string, getter: (v: VehicleListing) => string) => {
    items.push({
      text: `${label}: ${list.map((v, idx) => `${labels[idx]}=${getter(v)}`).join(' | ')}`,
      size: 9,
      spaceAfter: 2,
    });
  };

  addSpecGroup('Engine & Gen', (v) =>
    v.engineSpec ? `${v.engineSpec.engineFamilyName} [${v.engineSpec.powerMeasurement}]` : v.engineCode
  );
  addSpecGroup('Output (Crank vs Wheel)', (v) =>
    v.engineSpec
      ? `${v.engineSpec.crankKw}kW/${v.engineSpec.crankHp}hp Crank (~${v.engineSpec.wheelHp} whp)`
      : `${v.powerKw}kW / ${v.torqueNm}Nm`
  );
  addSpecGroup('Diff, LSD & Brakes', (v) =>
    v.drivetrainHardware
      ? `${v.drivetrainHardware.hasLsd ? 'LSD' : 'Open'} | ${v.drivetrainHardware.parkingBrakeType} | Drift: ${v.drivetrainHardware.hasDriftBrake ? 'Yes' : 'No'}`
      : v.drivetrain
  );
  addSpecGroup('Park Assist & Autonomy', (v) => {
    const p = getVehicleParkingAndAutonomousSpec(v);
    return `${p.autonomyLevel} (${p.pdcSensorCoverage}) | App: ${p.appName}`;
  });
  addSpecGroup('Suspension', (v) =>
    v.suspensionSpec
      ? `${v.suspensionSpec.hasActiveSuspension ? 'Active' : 'Passive'} (${v.suspensionSpec.activeSuspensionSystem ?? v.suspensionSpec.rearSuspension})`
      : 'Standard'
  );
  addSpecGroup('Efficiency & Range', (v) => `${formatEfficiency(v)} (${v.claimedRangeKm} km)`);
  addSpecGroup('0-100 & 1/4 Mile', (v) => `${v.performance.zeroTo100Sec}s / ${v.performance.quarterMileSec}s`);
  addSpecGroup('Stock Tyres', (v) => `${v.stockTyres.brandAndModel} (${formatZar(v.stockTyres.replacementSetZar)}) | ${v.stockTyres.isStaggered ? 'Staggered' : 'Square'} | Perf ${v.stockTyres.performanceScore?.toFixed(1) ?? '-'} / Dur ${v.stockTyres.durabilityScore?.toFixed(1) ?? '-'}`);
  addSpecGroup('Ownership (In -> Post)', (v) => {
    const o = calculateOwnershipBreakdown(v, { annualKm: 18000, ownershipYears: 5, selectedAddonIds: [] });
    return `${formatZar(o.monthlyCostDuringPlanZar)} -> ${formatZar(o.monthlyCostAfterPlanZar)}/mo`;
  });
  addSpecGroup('SA Licence Fee', (v) => `${formatZar(calculateSaLicenceFee(v, profile.province ?? 'Gauteng').annualFeeZar)}/yr`);
  addSpecGroup('E-Hailing Viability', (v) => {
    const eh = evaluateEhailingViability(v);
    return eh.eligible ? eh.viabilityTier : 'Ineligible';
  });
  addSpecGroup('Est. Profile Insurance', (v) => `${formatZar(calculateProfileInsuranceEstimate(v, profile).monthlyZar)}/mo`);
  addSpecGroup('Nurburgring', (v) => v.nurburgring?.lapTime ?? 'N/A');
  addSpecGroup('Warranty & Service', (v) => `${v.warranty} | ${v.servicePlan}`);
  addSpecGroup('Reliability & Resale', (v) => `${v.reliabilityRating}/5.0 | ${v.resaleRetention3YrPct}%`);

  return generatePdfBytes(
    `AutoSpec SA - ${list.length}-Vehicle Side-by-Side Comparison Report`,
    list.map((v) => `${v.brand} ${v.model}`).join(' vs '),
    items
  );
}

export function brandsToPdfBytes(brands: BrandProfile[]): Uint8Array {
  const items: PdfLineItem[] = brands.map((b) => ({
    text: `${b.brand} (${b.country}) | Dealers: ${b.saDealerCount} | Rel: ${b.reliabilityIndex}/5.0 | Parts: ${b.partsAvailabilityScore}/10 | 3-Yr Resale: ${b.avgResaleRetention3YrPct}% | Warranty: ${b.avgWarranty}`,
    size: 9,
    spaceAfter: 5,
  }));

  return generatePdfBytes(
    'AutoSpec SA - South African Brand Comparison Index',
    `${brands.length} Car & Motorcycle Brands Evaluated for SA Ownership`,
    items
  );
}

export function triggerFileDownload(
  content: string | Uint8Array,
  filename: string,
  mimeType: string
): void {
  const blobPart: BlobPart =
    typeof content === 'string'
      ? content
      : new Uint8Array(content).buffer;
  const blob = new Blob([blobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
