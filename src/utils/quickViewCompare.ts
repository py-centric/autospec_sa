import { VehicleListing, VehicleTrim } from '../types/vehicle';
import { formatZar, getEffectivePrice } from './calculations';
import {
  formatEfficiencyWithUnits,
  formatPowerUnit,
  formatTorqueUnit,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';

export type QuickCompareWinner = 'primary' | 'rival' | 'tie';

export interface QuickCompareRow {
  id: string;
  label: string;
  primaryDisplay: string;
  rivalDisplay: string;
  winner: QuickCompareWinner;
  deltaLabel: string;
}

/**
 * Picks the most relevant comparison rival for a vehicle inside Quick View.
 * Prefers another vehicle already in the user's active Compare list; otherwise
 * selects the closest South African peer by category, body style, and price.
 */
export function pickDefaultComparisonRival(
  vehicle: VehicleListing,
  allVehicles: VehicleListing[],
  compareIds: string[]
): VehicleListing | null {
  const candidates = allVehicles.filter((item) => item.id !== vehicle.id);
  if (candidates.length === 0) return null;

  for (const comparedId of compareIds) {
    if (comparedId === vehicle.id) continue;
    const match = candidates.find((item) => item.id === comparedId);
    if (match) return match;
  }

  const targetPrice = getEffectivePrice(vehicle);
  const scored = candidates.map((candidate) => {
    const sameCategory = candidate.category === vehicle.category ? 0 : 1_000_000;
    const sameBodyStyle = candidate.bodyStyle === vehicle.bodyStyle ? 0 : 250_000;
    const priceDiff = Math.abs(getEffectivePrice(candidate) - targetPrice);
    return {
      candidate,
      distance: sameCategory + sameBodyStyle + priceDiff,
    };
  });

  scored.sort((a, b) => a.distance - b.distance);
  return scored[0]?.candidate ?? null;
}

/**
 * Ensures both the primary vehicle and chosen rival appear in compareIds
 * without duplicates, staying within the max compare limit (default 4).
 */
export function ensureComparePair(
  compareIds: string[],
  primaryId: string,
  rivalId?: string | null,
  maxCount = 4
): string[] {
  const required = [primaryId, ...(rivalId && rivalId !== primaryId ? [rivalId] : [])];
  const remaining = compareIds.filter((id) => !required.includes(id));
  return [...required, ...remaining].slice(0, Math.max(required.length, maxCount));
}

/**
 * Builds concise head-to-head spec rows with winner flags and delta labels
 * for the Quick View modal's inline comparison preview.
 */
export function buildQuickCompareRows(
  primary: VehicleListing,
  rival: VehicleListing,
  primaryTrim: VehicleTrim | undefined,
  unitSystem: UnitSystemConfig
): QuickCompareRow[] {
  const primaryPrice =
    primaryTrim?.specialPriceZar ?? primaryTrim?.priceZar ?? getEffectivePrice(primary);
  const rivalPrice = getEffectivePrice(rival);
  const priceDiff = primaryPrice - rivalPrice;

  const primaryKw = primaryTrim?.powerKw ?? primary.powerKw;
  const primaryHp = Math.round(primaryKw * 1.341);
  const rivalKw = rival.powerKw;
  const rivalHp = rival.powerHp;
  const kwDiff = primaryKw - rivalKw;

  const primaryNm = primaryTrim?.torqueNm ?? primary.torqueNm;
  const rivalNm = rival.torqueNm;
  const nmDiff = primaryNm - rivalNm;

  const primarySprint = primary.performance.zeroTo100Sec;
  const rivalSprint = rival.performance.zeroTo100Sec;
  const sprintDiff =
    primarySprint !== null && rivalSprint !== null
      ? Number((primarySprint - rivalSprint).toFixed(1))
      : null;

  const primaryWeight = primary.performance.kerbWeightKg;
  const rivalWeight = rival.performance.kerbWeightKg;
  const weightDiff =
    primaryWeight !== null && rivalWeight !== null ? primaryWeight - rivalWeight : null;

  const primaryRange = primary.claimedRangeKm;
  const rivalRange = rival.claimedRangeKm;
  const rangeDiff =
    primaryRange !== null && rivalRange !== null ? primaryRange - rivalRange : null;

  return [
    {
      id: 'price',
      label: 'SA Retail Price',
      primaryDisplay: formatZar(primaryPrice),
      rivalDisplay: formatZar(rivalPrice),
      winner: priceDiff < 0 ? 'primary' : priceDiff > 0 ? 'rival' : 'tie',
      deltaLabel:
        priceDiff === 0
          ? 'Identical price'
          : priceDiff < 0
          ? `${formatZar(Math.abs(priceDiff))} less`
          : `${formatZar(priceDiff)} more`,
    },
    {
      id: 'power',
      label: 'Peak Output',
      primaryDisplay: formatPowerUnit(primaryKw, primaryHp, unitSystem),
      rivalDisplay: formatPowerUnit(rivalKw, rivalHp, unitSystem),
      winner: kwDiff > 0 ? 'primary' : kwDiff < 0 ? 'rival' : 'tie',
      deltaLabel:
        kwDiff === 0
          ? 'Matched output'
          : kwDiff > 0
          ? `+${kwDiff} kW stronger`
          : `${kwDiff} kW vs rival`,
    },
    {
      id: 'torque',
      label: 'Peak Torque',
      primaryDisplay: formatTorqueUnit(primaryNm, unitSystem),
      rivalDisplay: formatTorqueUnit(rivalNm, unitSystem),
      winner: nmDiff > 0 ? 'primary' : nmDiff < 0 ? 'rival' : 'tie',
      deltaLabel:
        nmDiff === 0
          ? 'Matched torque'
          : nmDiff > 0
          ? `+${nmDiff} Nm`
          : `${nmDiff} Nm vs rival`,
    },
    {
      id: 'sprint',
      label: '0-100 km/h',
      primaryDisplay: primarySprint !== null ? `${primarySprint.toFixed(1)}s` : 'Not stated by OEM',
      rivalDisplay: rivalSprint !== null ? `${rivalSprint.toFixed(1)}s` : 'Not stated by OEM',
      winner:
        sprintDiff === null ? 'tie' : sprintDiff < 0 ? 'primary' : sprintDiff > 0 ? 'rival' : 'tie',
      deltaLabel:
        sprintDiff === null
          ? 'N/A'
          : sprintDiff === 0
          ? 'Dead heat'
          : sprintDiff < 0
          ? `${Math.abs(sprintDiff).toFixed(1)}s quicker`
          : `+${sprintDiff.toFixed(1)}s slower`,
    },
    {
      id: 'efficiency',
      label: 'Efficiency & Range',
      primaryDisplay:
        primaryRange !== null
          ? `${formatEfficiencyWithUnits(primary, unitSystem)} · ${primaryRange} km`
          : formatEfficiencyWithUnits(primary, unitSystem),
      rivalDisplay:
        rivalRange !== null
          ? `${formatEfficiencyWithUnits(rival, unitSystem)} · ${rivalRange} km`
          : formatEfficiencyWithUnits(rival, unitSystem),
      winner:
        rangeDiff === null ? 'tie' : rangeDiff > 0 ? 'primary' : rangeDiff < 0 ? 'rival' : 'tie',
      deltaLabel:
        rangeDiff === null
          ? 'Range N/A'
          : rangeDiff === 0
          ? 'Same range'
          : rangeDiff > 0
          ? `+${rangeDiff} km range`
          : `${rangeDiff} km range`,
    },
    {
      id: 'weight',
      label: 'Kerb Weight',
      primaryDisplay:
        primaryWeight !== null ? `${primaryWeight.toLocaleString('en-ZA')} kg` : 'Not stated by OEM',
      rivalDisplay:
        rivalWeight !== null ? `${rivalWeight.toLocaleString('en-ZA')} kg` : 'Not stated by OEM',
      winner:
        weightDiff === null ? 'tie' : weightDiff < 0 ? 'primary' : weightDiff > 0 ? 'rival' : 'tie',
      deltaLabel:
        weightDiff === null
          ? 'N/A'
          : weightDiff === 0
          ? 'Equal mass'
          : weightDiff < 0
          ? `${Math.abs(weightDiff)} kg lighter`
          : `+${weightDiff} kg heavier`,
    },
  ];
}
