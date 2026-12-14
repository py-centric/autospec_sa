import { SaProvince, VehicleListing, VehicleTrim } from '../types/vehicle';
import { formatZarFromCents } from './calculations';
import { calculateBigIntScenario, StressTermMonths } from './balloonStressTester';

export type SessionRole = 'retail-buyer' | 'dealer-principal' | 'fleet-procurement';

export interface EnterpriseTenant {
  id: string;
  name: string;
  region: SaProvince;
  code: string;
  fleetDiscountBps: number; // basis points, e.g., 250 = 2.50%
  defaultPrimeRatePct: number;
  tierLabel: string;
}

export interface SessionProfile {
  role: SessionRole;
  label: string;
  operatorName: string;
  badge: string;
  showWholesaleMargin: boolean;
}

export const ENTERPRISE_TENANTS: EnterpriseTenant[] = [
  {
    id: 'sandton-exec',
    name: 'Sandton Executive Motors',
    region: 'Gauteng',
    code: 'JHB-DEALER-01',
    fleetDiscountBps: 0,
    defaultPrimeRatePct: 11.25,
    tierLabel: 'Dealer Pro',
  },
  {
    id: 'cape-fleet',
    name: 'Cape Town Fleet Operations',
    region: 'Western Cape',
    code: 'CPT-FLEET-04',
    fleetDiscountBps: 350,
    defaultPrimeRatePct: 10.75,
    tierLabel: 'Corporate Fleet',
  },
  {
    id: 'national-retail',
    name: 'National Retail Advisory',
    region: 'Gauteng',
    code: 'ZA-RETAIL-HQ',
    fleetDiscountBps: 0,
    defaultPrimeRatePct: 11.5,
    tierLabel: 'Retail Desk',
  },
];

export const SESSION_ROLES: SessionProfile[] = [
  {
    role: 'retail-buyer',
    label: 'Retail Buyer',
    operatorName: 'Private Buyer Session',
    badge: 'Buyer',
    showWholesaleMargin: false,
  },
  {
    role: 'dealer-principal',
    label: 'Dealer Principal',
    operatorName: 'Dealer Desk Session',
    badge: 'Dealer',
    showWholesaleMargin: true,
  },
  {
    role: 'fleet-procurement',
    label: 'Fleet Procurement',
    operatorName: 'Fleet TCO Analyst',
    badge: 'Fleet',
    showWholesaleMargin: true,
  },
];

export interface EnterpriseTcoInput {
  depositPct: number;
  balloonPct: number;
  termMonths: number;
  primeRatePct: number;
  monthlyKm: number;
  petrol95CentsPerLitre: bigint;
  diesel50PpmCentsPerLitre: bigint;
  electricityCentsPerKwh: bigint;
  tradeInEquityCents: bigint;
  fleetDiscountBps: number;
}

export interface EnterpriseTcoResult {
  vehicleId: string;
  trimId: string;
  listPriceCents: bigint;
  netPriceCents: bigint;
  depositCents: bigint;
  financedPrincipalCents: bigint;
  monthlyInstallmentCents: bigint;
  monthlyInstallmentShockCents: bigint;
  balloonDueCents: bigint;
  monthlyEnergyCents: bigint;
  monthlyInsuranceCents: bigint;
  monthlyMaintenanceReserveCents: bigint;
  totalMonthlyTcoCents: bigint;
  residual3YrCents: bigint;
  residual5YrCents: bigint;
  fiveYearTotalOutlayCents: bigint;
}

export function getTrimPriceCents(vehicle: VehicleListing, trim?: VehicleTrim): bigint {
  if (trim) {
    if (typeof trim.priceCents === 'bigint' && trim.priceCents > 0n) {
      return trim.priceCents;
    }
    return BigInt(Math.round(trim.priceZar)) * 100n;
  }
  return vehicle.basePriceCents;
}

export function computeEnterpriseTcoCents(
  vehicle: VehicleListing,
  input: EnterpriseTcoInput,
  trim?: VehicleTrim
): EnterpriseTcoResult {
  const listPriceCents = getTrimPriceCents(vehicle, trim);
  const discountCents = (listPriceCents * BigInt(Math.max(0, input.fleetDiscountBps))) / 10000n;
  const discountedPriceCents = listPriceCents - discountCents;
  const effectivePriceCents =
    discountedPriceCents > input.tradeInEquityCents
      ? discountedPriceCents - input.tradeInEquityCents
      : 0n;

  const depositCents = (effectivePriceCents * BigInt(Math.round(input.depositPct))) / 100n;
  const safeTerm: StressTermMonths =
    input.termMonths === 48 ? 48 : input.termMonths === 60 ? 60 : 72;
  const baseScenario = calculateBigIntScenario({
    vehiclePriceCents: effectivePriceCents,
    depositPct: input.depositPct,
    balloonPct: input.balloonPct,
    termMonths: safeTerm,
    annualRatePct: input.primeRatePct,
    initiationFeeCents: 120_750n,
    monthlyAdminFeeCents: 6_900n,
  });
  const shockScenario = calculateBigIntScenario({
    vehiclePriceCents: effectivePriceCents,
    depositPct: input.depositPct,
    balloonPct: input.balloonPct,
    termMonths: safeTerm,
    annualRatePct: input.primeRatePct + 2,
    initiationFeeCents: 120_750n,
    monthlyAdminFeeCents: 6_900n,
  });

  const monthlyKmBig = BigInt(Math.max(100, Math.round(input.monthlyKm)));
  let monthlyEnergyCents = 0n;
  if (vehicle.powertrainType === 'EV') {
    const kwhPer100 = trim?.energyConsumptionKwh100km ?? vehicle.energyConsumptionKwh100km ?? 17.5;
    const scaledKwhPer1000 = BigInt(Math.round(kwhPer100 * 10));
    monthlyEnergyCents = (monthlyKmBig * scaledKwhPer1000 * input.electricityCentsPerKwh) / 1000n;
  } else {
    const lPer100 = trim?.fuelEconomyL100km ?? vehicle.fuelEconomyL100km ?? 7.8;
    const scaledLPer1000 = BigInt(Math.round(lPer100 * 10));
    const fuelRate =
      vehicle.fuelType === 'Diesel' ? input.diesel50PpmCentsPerLitre : input.petrol95CentsPerLitre;
    monthlyEnergyCents = (monthlyKmBig * scaledLPer1000 * fuelRate) / 1000n;
  }

  // Monthly insurance in integer cents
  const monthlyInsuranceCents =
    (BigInt(Math.round(vehicle.ownershipCosts.annualInsuranceEstZar)) * 100n) / 12n;

  // Monthly maintenance/service reserve averaged across 5 years
  const inPlanYears = Math.min(5, Math.max(0, vehicle.ownershipCosts.servicePlanYears));
  const outPlanYears = Math.max(0, 5 - inPlanYears);
  const fiveYearMaintZar =
    inPlanYears * vehicle.ownershipCosts.inPlanAnnualServiceCostZar +
    outPlanYears *
      (vehicle.ownershipCosts.postPlanAnnualServiceAvgZar +
        vehicle.ownershipCosts.postWarrantyAnnualRepairReserveZar);
  const monthlyMaintenanceReserveCents = (BigInt(Math.round(fiveYearMaintZar)) * 100n) / 60n;

  const totalMonthlyTcoCents =
    baseScenario.monthlyInstalmentInclAdminCents +
    monthlyEnergyCents +
    monthlyInsuranceCents +
    monthlyMaintenanceReserveCents;

  const retention3YrBps = BigInt(Math.round(vehicle.resaleRetention3YrPct * 100));
  const residual3YrCents = (listPriceCents * retention3YrBps) / 10000n;
  const retention5YrPct = Math.max(32, vehicle.resaleRetention3YrPct - 16);
  const residual5YrCents = (listPriceCents * BigInt(Math.round(retention5YrPct * 100))) / 10000n;

  const fiveYearTotalOutlayCents =
    depositCents + totalMonthlyTcoCents * 60n + baseScenario.balloonLumpSumCents;

  return {
    vehicleId: vehicle.id,
    trimId: trim?.id ?? vehicle.trims[0]?.id ?? vehicle.id,
    listPriceCents,
    netPriceCents: effectivePriceCents,
    depositCents,
    financedPrincipalCents: baseScenario.principalCents,
    monthlyInstallmentCents: baseScenario.monthlyInstalmentInclAdminCents,
    monthlyInstallmentShockCents: shockScenario.monthlyInstalmentInclAdminCents,
    balloonDueCents: baseScenario.balloonLumpSumCents,
    monthlyEnergyCents,
    monthlyInsuranceCents,
    monthlyMaintenanceReserveCents,
    totalMonthlyTcoCents,
    residual3YrCents,
    residual5YrCents,
    fiveYearTotalOutlayCents,
  };
}

export type VehicleCondition = 'concours' | 'excellent' | 'good' | 'fair';
export type ServiceHistoryGrade = 'full-agent' | 'specialist' | 'partial';

export interface TradeInValuationInput {
  modelYear: number;
  mileageKm: number;
  condition: VehicleCondition;
  serviceHistory: ServiceHistoryGrade;
  province: SaProvince;
  referenceYear?: number;
}

export interface TradeInValuationResult {
  newListPriceCents: bigint;
  tradeInLowCents: bigint;
  tradeInMidCents: bigint;
  tradeInHighCents: bigint;
  privateRetailCents: bigint;
  dealerRetailCents: bigint;
  retentionPct: number;
  mileageDeltaPct: number;
  fiveYearProjection: Array<{ year: number; tradeInCents: bigint; retailCents: bigint }>;
}

const CONDITION_BPS: Record<VehicleCondition, bigint> = {
  concours: 10500n,
  excellent: 10000n,
  good: 9400n,
  fair: 8500n,
};

const SERVICE_HISTORY_BPS: Record<ServiceHistoryGrade, bigint> = {
  'full-agent': 10200n,
  specialist: 9700n,
  partial: 8900n,
};

const PROVINCE_BPS: Record<SaProvince, bigint> = {
  Gauteng: 10000n,
  'Western Cape': 10250n,
  'KwaZulu-Natal': 9850n,
  'Eastern Cape': 9800n,
  'Other SA': 9700n,
};

export function estimateTradeInValuationCents(
  vehicle: VehicleListing,
  input: TradeInValuationInput,
  trim?: VehicleTrim
): TradeInValuationResult {
  const refYear = input.referenceYear ?? 2026;
  const ageYears = Math.max(0, Math.min(12, refYear - input.modelYear));
  const listPriceCents = getTrimPriceCents(vehicle, trim);

  // Calibrate annual depreciation rate from the vehicle's verified 3-year SA resale retention
  const retention3Yr = Math.max(45, Math.min(86, vehicle.resaleRetention3YrPct));
  const annualRetainRatio = Math.pow(retention3Yr / 100, 1 / 3);
  const ageFactor = ageYears === 0 ? 0.92 : Math.pow(annualRetainRatio, ageYears);

  // Expected SA mileage is 18,000 km/yr
  const expectedKm = Math.max(5000, ageYears * 18000);
  const excessKm = input.mileageKm - expectedKm;
  // +/- 1.5% per 10,000 km variance, bounded [-18%, +6%]
  const rawMileageAdj = (-excessKm / 10000) * 1.5;
  const mileageDeltaPct = Math.max(-18, Math.min(6, Number(rawMileageAdj.toFixed(1))));
  const mileageBps = BigInt(Math.round((100 + mileageDeltaPct) * 100));

  const ageBps = BigInt(Math.round(ageFactor * 10000));
  const condBps = CONDITION_BPS[input.condition];
  const svcBps = SERVICE_HISTORY_BPS[input.serviceHistory];
  const provBps = PROVINCE_BPS[input.province];

  // Dealer retail value in integer cents
  let dealerRetailCents =
    (listPriceCents * ageBps * mileageBps * condBps * svcBps * provBps) /
    (10000n * 10000n * 10000n * 10000n * 10000n);
  const floorCents = (listPriceCents * 22n) / 100n;
  if (dealerRetailCents < floorCents) {
    dealerRetailCents = floorCents;
  }

  const privateRetailCents = (dealerRetailCents * 94n) / 100n;
  const tradeInMidCents = (dealerRetailCents * 84n) / 100n;
  const tradeInLowCents = (tradeInMidCents * 95n) / 100n;
  const tradeInHighCents = (tradeInMidCents * 105n) / 100n;
  const retentionPct = Number(((Number(dealerRetailCents) / Number(listPriceCents)) * 100).toFixed(1));

  const fiveYearProjection: Array<{ year: number; tradeInCents: bigint; retailCents: bigint }> = [];
  for (let offset = 0; offset < 5; offset += 1) {
    const stepFactor = Math.pow(annualRetainRatio, offset);
    const stepBps = BigInt(Math.round(stepFactor * 10000));
    const projRetail = (dealerRetailCents * stepBps) / 10000n;
    const projTrade = (tradeInMidCents * stepBps) / 10000n;
    fiveYearProjection.push({
      year: refYear + offset,
      tradeInCents: projTrade,
      retailCents: projRetail,
    });
  }

  return {
    newListPriceCents: listPriceCents,
    tradeInLowCents,
    tradeInMidCents,
    tradeInHighCents,
    privateRetailCents,
    dealerRetailCents,
    retentionPct,
    mileageDeltaPct,
    fiveYearProjection,
  };
}

export function buildSpecSheetJson(
  vehicles: VehicleListing[],
  tenant: EnterpriseTenant,
  session: SessionProfile
): string {
  const payload = {
    schema: 'autospec-sa/spec-sheet/v2',
    exportedAt: new Date().toISOString(),
    tenant: {
      id: tenant.id,
      name: tenant.name,
      code: tenant.code,
      region: tenant.region,
    },
    sessionRole: session.role,
    currency: 'ZAR',
    pricingUnit: 'integer_cents',
    vehicleCount: vehicles.length,
    vehicles: vehicles.map((v) => ({
      id: v.id,
      brand: v.brand,
      model: v.model,
      year: v.year,
      bodyStyle: v.bodyStyle,
      powertrainType: v.powertrainType,
      fuelType: v.fuelType,
      basePriceCents: v.basePriceCents.toString(),
      basePriceFormatted: formatZarFromCents(v.basePriceCents),
      powerKw: v.powerKw,
      torqueNm: v.torqueNm,
      drivetrain: v.drivetrain,
      gearbox: v.gearbox,
      fuelEconomyL100km: v.fuelEconomyL100km,
      energyConsumptionKwh100km: v.energyConsumptionKwh100km ?? null,
      resaleRetention3YrPct: v.resaleRetention3YrPct,
      warranty: v.warranty,
      servicePlan: v.servicePlan,
      verifiedAt: v.verifiedAt,
      sourceUrl: v.sourceUrl,
      trims: v.trims.map((t) => ({
        id: t.id,
        name: t.name,
        priceCents: (t.priceCents ?? BigInt(t.priceZar) * 100n).toString(),
        powerKw: t.powerKw,
        torqueNm: t.torqueNm,
        gearbox: t.gearbox,
        drivetrain: t.drivetrain,
      })),
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export function buildSpecSheetMarkdown(
  vehicles: VehicleListing[],
  tenant: EnterpriseTenant,
  session: SessionProfile
): string {
  const lines: string[] = [
    `# AutoSpec SA - Verified Vehicle Specification Sheet`,
    ``,
    `- **Tenant:** ${tenant.name} (${tenant.code}, ${tenant.region})`,
    `- **Session Role:** ${session.label}`,
    `- **Exported:** ${new Date().toISOString().slice(0, 10)}`,
    `- **Currency:** South African Rand (ZAR, integer-cent verified)`,
    ``,
    `| Vehicle | Body | Powertrain | Entry Price (ZAR) | Output | Gearbox | 3-Yr Resale | Verified |`,
    `| --- | --- | --- | ---: | ---: | --- | ---: | --- |`,
  ];

  for (const v of vehicles) {
    lines.push(
      `| ${v.year} ${v.brand} ${v.model} | ${v.bodyStyle} | ${v.powertrainType} | ${formatZarFromCents(v.basePriceCents)} | ${v.powerKw} kW / ${v.torqueNm} Nm | ${v.gearbox} | ${v.resaleRetention3YrPct}% | ${v.verifiedAt} |`
    );
  }

  lines.push(``, `## Provenance & Warranty Notes`, ``);
  for (const v of vehicles) {
    lines.push(
      `- **${v.brand} ${v.model}**: Warranty ${v.warranty}; Service Plan ${v.servicePlan}; Source: ${v.sourceUrl}`
    );
  }
  lines.push(``);
  return lines.join('\n');
}
