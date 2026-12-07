// Side-by-Side 3-Way SA Car Comparison Matrix.
// Strictly preserves ZERO ASSUMPTIONS: unstated fields remain null / "Not published by OEM".

import type { VehicleListing } from '../types/vehicle';
import { evaluateBalloonStress, formatZarCents } from './balloonStressTester';

export interface ThreeWayCompareEntry {
  id: string;
  label: string;
  brand: string;
  model: string;
  bodyStyle: string;
  priceCents: bigint;
  priceFormatted: string;
  powerKw: number | null;
  torqueNm: number | null;
  fuelSummary: string;
  fuelEconomyL100km: number | null;
  warrantySummary: string;
  servicePlanSummary: string;
  estimatedMonthlyCents: bigint;
  estimatedMonthlyFormatted: string;
  sourceUrl: string | null;
  verifiedAt: string | null;
}

export interface ThreeWayMatrixResult {
  entries: ThreeWayCompareEntry[];
  lowestPriceId: string | null;
  highestPowerId: string | null;
  highestTorqueId: string | null;
  bestFuelId: string | null;
  lowestMonthlyId: string | null;
}

export function resolveVehiclePriceCents(vehicle: VehicleListing): bigint {
  if (typeof vehicle.basePriceCents === 'bigint' && vehicle.basePriceCents > 0n) {
    return vehicle.basePriceCents;
  }
  return BigInt(Math.round(vehicle.basePriceZar * 100));
}

export function buildThreeWayComparisonMatrix(
  vehicles: VehicleListing[],
  financeDefaults?: {
    depositPct?: number;
    balloonPct?: number;
    termMonths?: 48 | 60 | 72;
    primeRatePct?: number;
  }
): ThreeWayMatrixResult {
  const capped = vehicles.slice(0, 3);
  const depositPct = financeDefaults?.depositPct ?? 10;
  const balloonPct = financeDefaults?.balloonPct ?? 0;
  const termMonths = financeDefaults?.termMonths ?? 60;
  const primeRatePct = financeDefaults?.primeRatePct ?? 11.75;

  const entries: ThreeWayCompareEntry[] = capped.map((v) => {
    const priceCents = resolveVehiclePriceCents(v);
    const fin = evaluateBalloonStress({
      vehiclePriceCents: priceCents,
      depositPct,
      balloonPct,
      termMonths,
      basePrimeRatePct: primeRatePct,
      primeDeltaPct: 0,
    });

    const fuelSummary =
      v.fuelEconomyL100km !== null && v.fuelEconomyL100km !== undefined
        ? `${v.fuelEconomyL100km.toFixed(1)} L/100km (${v.fuelType})`
        : v.energyConsumptionKwh100km !== null && v.energyConsumptionKwh100km !== undefined
          ? `${v.energyConsumptionKwh100km.toFixed(1)} kWh/100km (${v.fuelType})`
          : `Not published by OEM (${v.fuelType})`;

    const warrantySummary =
      v.warranty && v.warranty.trim().length > 0
        ? v.warranty
        : 'Not published by OEM';

    const servicePlanSummary =
      v.servicePlan && v.servicePlan.trim().length > 0
        ? v.servicePlan
        : v.maintenancePlan && v.maintenancePlan.trim().length > 0
          ? v.maintenancePlan
          : 'Not published by OEM';

    return {
      id: v.id,
      label: `${v.brand} ${v.model}`,
      brand: v.brand,
      model: v.model,
      bodyStyle: v.bodyStyle,
      priceCents,
      priceFormatted: formatZarCents(priceCents),
      powerKw: typeof v.powerKw === 'number' && v.powerKw > 0 ? v.powerKw : null,
      torqueNm: typeof v.torqueNm === 'number' && v.torqueNm > 0 ? v.torqueNm : null,
      fuelSummary,
      fuelEconomyL100km:
        typeof v.fuelEconomyL100km === 'number' ? v.fuelEconomyL100km : null,
      warrantySummary,
      servicePlanSummary,
      estimatedMonthlyCents: fin.withBalloon.monthlyInstalmentInclAdminCents,
      estimatedMonthlyFormatted: formatZarCents(fin.withBalloon.monthlyInstalmentInclAdminCents),
      sourceUrl: v.sourceUrl ?? null,
      verifiedAt: v.verifiedAt ?? null,
    };
  });

  const lowestPriceId =
    entries.length > 0
      ? entries.reduce((best, cur) => (cur.priceCents < best.priceCents ? cur : best)).id
      : null;

  const powerEntries = entries.filter((e) => e.powerKw !== null);
  const highestPowerId =
    powerEntries.length > 0
      ? powerEntries.reduce((best, cur) =>
          (cur.powerKw ?? 0) > (best.powerKw ?? 0) ? cur : best
        ).id
      : null;

  const torqueEntries = entries.filter((e) => e.torqueNm !== null);
  const highestTorqueId =
    torqueEntries.length > 0
      ? torqueEntries.reduce((best, cur) =>
          (cur.torqueNm ?? 0) > (best.torqueNm ?? 0) ? cur : best
        ).id
      : null;

  const fuelEntries = entries.filter((e) => e.fuelEconomyL100km !== null);
  const bestFuelId =
    fuelEntries.length > 0
      ? fuelEntries.reduce((best, cur) =>
          (cur.fuelEconomyL100km ?? Infinity) < (best.fuelEconomyL100km ?? Infinity) ? cur : best
        ).id
      : null;

  const lowestMonthlyId =
    entries.length > 0
      ? entries.reduce((best, cur) =>
          cur.estimatedMonthlyCents < best.estimatedMonthlyCents ? cur : best
        ).id
      : null;

  return {
    entries,
    lowestPriceId,
    highestPowerId,
    highestTorqueId,
    bestFuelId,
    lowestMonthlyId,
  };
}
