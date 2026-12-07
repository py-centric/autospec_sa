import {
  DreamGarageMilestone,
  DreamGarageRoadmap,
  DriverAgeBand,
  DriverOnboardingProfile,
  FriendArchetype,
  HistoricalModel,
  InsuranceExcessTier,
  ListingType,
  NurburgringData,
  NurburgringSector,
  NurburgringWeatherScenario,
  OwnedGarageCar,
  ParkingSecurityTier,
  PowertrainType,
  RecallNotice,
  SaProvince,
  ServiceReminderItem,
  ServiceReminderSchedule,
  SharedPlatformRecall,
  TorquePowerPoint,
  TrimTyreComparisonProfile,
  TrimTyreOption,
  TyreSetupConfiguration,
  VehicleCategory,
  VehicleListing,
  VehicleTrim,
  ViewPersona,
  WillingnessToSellStatus,
} from '../types/vehicle';
import { getCombinedVehicleAddons } from '../data/saInteriorUtilityAndComfortSpecs';
import { decodeVin, isPotentialVinQuery } from './vinDecoder';

export type DrivetrainFilter = 'all' | 'fwd' | 'rwd' | 'awd' | 'moto';
export type GearboxFilter = 'all' | 'dct' | 'auto' | 'manual' | 'sequential';
export type CapacityBandFilter = 'all' | 'under-1500' | '1501-2000' | '2001-3000' | 'over-3000';
export type PowertrainFilter = 'all' | 'EV' | 'PHEV' | 'HEV' | 'ICE-Petrol' | 'ICE-Diesel';

export const YEAR_RANGE_BOUNDS = { min: 2016, max: 2026 } as const;

export interface DirectoryFilters {
  query: string;
  category: 'all' | VehicleCategory;
  listingType: 'all' | ListingType;
  bodyStyle: string;
  brand: string;
  fuelType: string;
  powertrainFilter: PowertrainFilter;
  nurburgringOnly: boolean;
  modifiedOnly: boolean;
  yearMin: number;
  yearMax: number;
  yearFilterMode: 'listing-year' | 'generation-span';
  generationFilter: string;
  parentCompanyFilter: string;
  // Advanced specification filters
  maxPriceZar: number | null;
  minPowerKw: number | null;
  maxZeroTo100Sec: number | null;
  drivetrainFilter: DrivetrainFilter;
  gearboxFilter: GearboxFilter;
  brakeSupplier: string;
  minReliability: number | null;
  capacityBand: CapacityBandFilter;
  sortBy:
    | 'featured'
    | 'compatibility-desc'
    | 'sales-desc'
    | 'price-asc'
    | 'price-desc'
    | 'power-desc'
    | 'reliability-desc'
    | 'zero-to-100-asc'
    | 'nurburgring-asc';
}

export const DEFAULT_FILTERS: DirectoryFilters = {
  query: '',
  category: 'all',
  listingType: 'all',
  bodyStyle: 'all',
  brand: 'all',
  fuelType: 'all',
  powertrainFilter: 'all',
  nurburgringOnly: false,
  modifiedOnly: false,
  yearMin: YEAR_RANGE_BOUNDS.min,
  yearMax: YEAR_RANGE_BOUNDS.max,
  yearFilterMode: 'listing-year',
  generationFilter: 'all',
  parentCompanyFilter: 'all',
  maxPriceZar: null,
  minPowerKw: null,
  maxZeroTo100Sec: null,
  drivetrainFilter: 'all',
  gearboxFilter: 'all',
  brakeSupplier: 'all',
  minReliability: null,
  capacityBand: 'all',
  sortBy: 'featured',
};

export const DEFAULT_ONBOARDING_PROFILE: DriverOnboardingProfile = {
  completed: false,
  maxBudgetZar: 1000000,
  primaryUse: 'urban-commute',
  preferredPowertrain: 'any',
  monthlyKm: 1500,
  priority: 'running-cost',
  includeMotorbikes: true,
  driverAgeBand: '35-54',
  province: 'Gauteng',
  noClaimBonusYears: 3,
  parkingSecurity: 'locked-garage-tracker',
  excessTier: 'standard',
};

export function hasCustomYearRange(filters: DirectoryFilters): boolean {
  return (
    filters.yearMin !== YEAR_RANGE_BOUNDS.min ||
    filters.yearMax !== YEAR_RANGE_BOUNDS.max ||
    filters.yearFilterMode !== 'listing-year'
  );
}

export function countActiveAdvancedFilters(filters: DirectoryFilters): number {
  let count = 0;
  if (filters.maxPriceZar !== null) count++;
  if (filters.minPowerKw !== null) count++;
  if (filters.maxZeroTo100Sec !== null) count++;
  if (filters.drivetrainFilter !== 'all') count++;
  if (filters.gearboxFilter !== 'all') count++;
  if (filters.brakeSupplier !== 'all') count++;
  if (filters.minReliability !== null) count++;
  if (filters.capacityBand !== 'all') count++;
  if (filters.generationFilter !== 'all') count++;
  if (filters.parentCompanyFilter !== 'all') count++;
  if (hasCustomYearRange(filters)) count++;
  return count;
}

export function formatZar(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `R ${formatted}`;
}

export function getEffectivePrice(vehicle: VehicleListing): number {
  return vehicle.specialPriceZar ?? vehicle.basePriceZar;
}

export function getDiscountAmount(vehicle: VehicleListing): number {
  if (
    vehicle.specialPriceZar !== undefined &&
    vehicle.specialPriceZar < vehicle.basePriceZar
  ) {
    return vehicle.basePriceZar - vehicle.specialPriceZar;
  }
  return 0;
}

export function getActiveRecalls(vehicle: VehicleListing): RecallNotice[] {
  return vehicle.recalls.filter((r) => r.status === 'Active');
}

export function hasActiveRecall(vehicle: VehicleListing): boolean {
  return getActiveRecalls(vehicle).length > 0;
}

export function formatPowertrainLabel(vehicle: VehicleListing): string {
  if (vehicle.powertrainType === 'EV') return 'EV';
  if (vehicle.powertrainType === 'PHEV') return 'PHEV';
  if (vehicle.powertrainType === 'HEV') return 'HEV';
  return `ICE · ${vehicle.fuelType}`;
}

export function formatEfficiency(vehicle: VehicleListing): string {
  if (vehicle.powertrainType === 'EV') {
    return vehicle.energyConsumptionKwh100km != null
      ? `${vehicle.energyConsumptionKwh100km.toFixed(1)} kWh/100km`
      : 'Not stated by OEM';
  }
  if (vehicle.fuelEconomyL100km === null) {
    return 'Not stated by OEM';
  }
  if (vehicle.powertrainType === 'PHEV') {
    return `${vehicle.fuelEconomyL100km.toFixed(1)} L/100km + EV`;
  }
  return `${vehicle.fuelEconomyL100km.toFixed(1)} L/100km`;
}

export function formatZarFromCents(amountCents: bigint): string {
  return formatZar(Number(amountCents / 100n));
}

export interface CompatibilityResult {
  scorePct: number;
  tierLabel: 'Top Match' | 'Strong Fit' | 'Moderate Fit' | 'Low Fit';
  reasons: string[];
}

export function calculateCompatibilityScore(
  vehicle: VehicleListing,
  profile: DriverOnboardingProfile
): CompatibilityResult {
  let score = 40;
  const reasons: string[] = [];
  const price = getEffectivePrice(vehicle);

  // 1. Motorbike preference check
  if (!profile.includeMotorbikes && vehicle.category === 'motorbike') {
    return {
      scorePct: 18,
      tierLabel: 'Low Fit',
      reasons: ['Excluded by car-only profile preference'],
    };
  }

  // 2. Budget fit
  const budgetRatio = price / Math.max(150000, profile.maxBudgetZar);
  if (budgetRatio <= 0.85) {
    score += 20;
    reasons.push('Comfortably within ZAR budget');
  } else if (budgetRatio <= 1.02) {
    score += 15;
    reasons.push('Aligned with target ZAR budget');
  } else if (budgetRatio <= 1.25) {
    score -= 10;
  } else {
    score -= 26;
  }

  // 3. Powertrain alignment
  if (profile.preferredPowertrain === 'any') {
    score += 6;
  } else if (vehicle.powertrainType === profile.preferredPowertrain) {
    score += 19;
    reasons.push(`Matches ${formatPowertrainLabel(vehicle)} preference`);
  } else if (
    (profile.preferredPowertrain === 'EV' || profile.preferredPowertrain === 'PHEV') &&
    (vehicle.powertrainType === 'EV' || vehicle.powertrainType === 'PHEV' || vehicle.powertrainType === 'HEV')
  ) {
    score += 4;
  } else {
    score -= 10;
  }

  // 4. Primary use case
  if (profile.primaryUse === 'urban-commute') {
    if (
      vehicle.powertrainType === 'EV' ||
      vehicle.powertrainType === 'PHEV' ||
      vehicle.powertrainType === 'HEV' ||
      (vehicle.fuelEconomyL100km !== null && vehicle.fuelEconomyL100km <= 6.5)
    ) {
      score += 12;
      reasons.push('High urban stop-start efficiency');
    } else if (vehicle.bodyStyle === 'Bakkie 4x4') {
      score -= 4;
    }
  } else if (profile.primaryUse === 'highway-touring') {
    if (
      (vehicle.claimedRangeKm !== null && vehicle.claimedRangeKm >= 700) ||
      vehicle.fuelType === 'Diesel' ||
      vehicle.bodyStyle === 'Adventure Bike'
    ) {
      score += 12;
      reasons.push(
        vehicle.claimedRangeKm !== null
          ? `${vehicle.claimedRangeKm} km claimed highway range`
          : 'Long-distance diesel / touring suitability'
      );
    }
  } else if (profile.primaryUse === 'bakkie-overland') {
    if (vehicle.bodyStyle === 'Bakkie 4x4' || vehicle.bodyStyle === 'Adventure Bike') {
      score += 16;
      reasons.push('Built for SA gravel, 4x4 & towing');
    } else if (vehicle.bodyStyle === 'SUV / Crossover') {
      score += 4;
    } else {
      score -= 12;
    }
  } else if (profile.primaryUse === 'track-weekend') {
    if (
      (vehicle.performance.zeroTo100Sec !== null && vehicle.performance.zeroTo100Sec <= 5.5) ||
      vehicle.nurburgring !== null
    ) {
      score += 14;
      reasons.push(
        vehicle.performance.zeroTo100Sec !== null
          ? `0-100 km/h in ${vehicle.performance.zeroTo100Sec}s`
          : 'Track-focused performance specification'
      );
    } else {
      score -= 10;
    }
  } else if (profile.primaryUse === 'two-wheel-sport') {
    if (vehicle.category === 'motorbike') {
      score += 18;
      reasons.push('Matches two-wheel riding profile');
    } else {
      score -= 14;
    }
  }

  // 5. Priority + monthly distance weighting
  if (profile.priority === 'running-cost') {
    if (
      vehicle.powertrainType === 'EV' ||
      vehicle.powertrainType === 'HEV' ||
      (vehicle.fuelEconomyL100km !== null && vehicle.fuelEconomyL100km <= 5.5) ||
      (profile.monthlyKm >= 1800 && vehicle.fuelType === 'Diesel')
    ) {
      score += 8;
      reasons.push('Low per-km running & tyre costs');
    }
  } else if (profile.priority === 'reliability-resale') {
    if (vehicle.reliabilityRating >= 4.5 || vehicle.resaleRetention3YrPct >= 78) {
      score += 8;
      reasons.push(`${vehicle.reliabilityRating.toFixed(1)}/5 reliability · ${vehicle.resaleRetention3YrPct}% resale`);
    }
  } else if (profile.priority === 'performance') {
    if (
      vehicle.powerKw >= 180 ||
      (vehicle.performance.zeroTo100Sec !== null && vehicle.performance.zeroTo100Sec <= 5.0)
    ) {
      score += 8;
      reasons.push(`${vehicle.powerKw} kW / ${vehicle.torqueNm} Nm output`);
    }
  } else if (profile.priority === 'safety-family') {
    if (vehicle.safetySA.stars >= 5 && vehicle.category === 'car') {
      score += 8;
      reasons.push(`5-Star SA safety (${vehicle.safetySA.airbags} airbags)`);
    }
  }

  const clamped = Math.max(12, Math.min(99, Math.round(score)));
  const tierLabel: CompatibilityResult['tierLabel'] =
    clamped >= 82
      ? 'Top Match'
      : clamped >= 66
      ? 'Strong Fit'
      : clamped >= 48
      ? 'Moderate Fit'
      : 'Low Fit';

  return {
    scorePct: clamped,
    tierLabel,
    reasons: reasons.slice(0, 3),
  };
}

export interface OwnershipBreakdownInput {
  annualKm: number;
  ownershipYears: number;
  selectedAddonIds: string[];
  petrolPriceZar?: number;
  dieselPriceZar?: number;
  electricityRateZar?: number;
  tyreOverride?: {
    replacementSetZar: number;
    expectedLifeKm: number;
  };
}

export interface OwnershipBreakdownResult {
  effectiveVehiclePriceZar: number;
  addonsTotalZar: number;
  totalAcquisitionZar: number;
  annualEnergyOrFuelZar: number;
  annualTyreReplacementZar: number;
  annualInsuranceAndTrackingZar: number;
  annualCostDuringPlanZar: number;
  monthlyCostDuringPlanZar: number;
  annualCostAfterPlanZar: number;
  monthlyCostAfterPlanZar: number;
  postPlanMonthlyIncreaseZar: number;
  totalRunningAndAddonsOverTermZar: number;
}

export function calculateOwnershipBreakdown(
  vehicle: VehicleListing,
  input: OwnershipBreakdownInput
): OwnershipBreakdownResult {
  const effectiveVehiclePriceZar = getEffectivePrice(vehicle);
  const combinedAddons = getCombinedVehicleAddons(vehicle);
  const addonsTotalZar = combinedAddons
    .filter((a) => input.selectedAddonIds.includes(a.id))
    .reduce((sum, a) => sum + a.costZar, 0);
  const totalAcquisitionZar = effectiveVehiclePriceZar + addonsTotalZar;

  const annualKm = Math.max(2000, input.annualKm);
  const petrolRate = input.petrolPriceZar ?? 22.8;
  const dieselRate = input.dieselPriceZar ?? 21.4;
  const kwhRate = input.electricityRateZar ?? 3.8;

  let annualEnergyOrFuelZar = 0;
  if (vehicle.powertrainType === 'EV') {
    const kwhPer100 = vehicle.energyConsumptionKwh100km ?? 16.0;
    annualEnergyOrFuelZar = Math.round((annualKm / 100) * kwhPer100 * kwhRate);
  } else if (vehicle.powertrainType === 'PHEV') {
    // Realistic 55% electric charging + 45% petrol hybrid operation
    const evShareKm = annualKm * 0.55;
    const iceShareKm = annualKm * 0.45;
    const evCost = (evShareKm / 100) * (vehicle.energyConsumptionKwh100km ?? 21.0) * kwhRate;
    const fuelCost = (iceShareKm / 100) * 6.8 * petrolRate;
    annualEnergyOrFuelZar = Math.round(evCost + fuelCost);
  } else {
    const rate = vehicle.fuelType === 'Diesel' ? dieselRate : petrolRate;
    const l100 = vehicle.fuelEconomyL100km ?? 7.5;
    annualEnergyOrFuelZar = Math.round((annualKm / 100) * l100 * rate);
  }

  const tyreSetPriceZar =
    input.tyreOverride?.replacementSetZar ?? vehicle.stockTyres.replacementSetZar;
  const tyreExpectedLifeKm =
    input.tyreOverride?.expectedLifeKm ?? vehicle.stockTyres.expectedLifeKm;

  const annualTyreReplacementZar = Math.round(
    (annualKm / Math.max(3000, tyreExpectedLifeKm)) * tyreSetPriceZar
  );

  const annualInsuranceAndTrackingZar =
    vehicle.ownershipCosts.annualInsuranceEstZar +
    vehicle.ownershipCosts.annualLicensingAndTrackingZar;

  const annualCostDuringPlanZar =
    annualEnergyOrFuelZar +
    annualTyreReplacementZar +
    annualInsuranceAndTrackingZar +
    vehicle.ownershipCosts.inPlanAnnualServiceCostZar;

  const annualCostAfterPlanZar =
    annualEnergyOrFuelZar +
    annualTyreReplacementZar +
    annualInsuranceAndTrackingZar +
    vehicle.ownershipCosts.postPlanAnnualServiceAvgZar +
    vehicle.ownershipCosts.postWarrantyAnnualRepairReserveZar;

  const monthlyCostDuringPlanZar = Math.round(annualCostDuringPlanZar / 12);
  const monthlyCostAfterPlanZar = Math.round(annualCostAfterPlanZar / 12);
  const postPlanMonthlyIncreaseZar = Math.max(
    0,
    monthlyCostAfterPlanZar - monthlyCostDuringPlanZar
  );

  // Sum year-by-year over ownershipYears depending on plan coverage length
  const coveredYears = Math.min(
    vehicle.ownershipCosts.servicePlanYears,
    vehicle.ownershipCosts.warrantyYears
  );
  let totalRunningOverYears = 0;
  const years = Math.max(1, Math.round(input.ownershipYears));
  for (let y = 1; y <= years; y++) {
    totalRunningOverYears +=
      y <= coveredYears ? annualCostDuringPlanZar : annualCostAfterPlanZar;
  }

  return {
    effectiveVehiclePriceZar,
    addonsTotalZar,
    totalAcquisitionZar,
    annualEnergyOrFuelZar,
    annualTyreReplacementZar,
    annualInsuranceAndTrackingZar,
    annualCostDuringPlanZar,
    monthlyCostDuringPlanZar,
    annualCostAfterPlanZar,
    monthlyCostAfterPlanZar,
    postPlanMonthlyIncreaseZar,
    totalRunningAndAddonsOverTermZar: totalRunningOverYears + addonsTotalZar,
  };
}

function matchesDrivetrain(drivetrain: string, filter: DrivetrainFilter): boolean {
  if (filter === 'all') return true;
  const d = drivetrain.toLowerCase();
  if (filter === 'fwd') return d.includes('fwd');
  if (filter === 'rwd') return d.includes('rwd');
  if (filter === 'awd')
    return (
      d.includes('awd') ||
      d.includes('4x4') ||
      d.includes('4motion') ||
      d.includes('xdrive') ||
      d.includes('quattro')
    );
  if (filter === 'moto') return d.includes('chain') || d.includes('shaft');
  return true;
}

function matchesGearbox(gearbox: string, filter: GearboxFilter): boolean {
  if (filter === 'all') return true;
  const g = gearbox.toLowerCase();
  if (filter === 'dct')
    return g.includes('dsg') || g.includes('pdk') || g.includes('dual-clutch');
  if (filter === 'auto')
    return (
      g.includes('automatic') ||
      g.includes('steptronic') ||
      g.includes('tiptronic') ||
      g.includes('cvt') ||
      g.includes('auto') ||
      g.includes('direct reduction')
    );
  if (filter === 'manual') return g.includes('manual');
  if (filter === 'sequential')
    return g.includes('sequential') && !g.includes('6-speed sequential automatic');
  return true;
}

function matchesCapacityBand(cc: number, band: CapacityBandFilter): boolean {
  switch (band) {
    case 'under-1500':
      return cc <= 1500;
    case '1501-2000':
      return cc > 1500 && cc <= 2000;
    case '2001-3000':
      return cc > 2000 && cc <= 3000;
    case 'over-3000':
      return cc > 3000;
    case 'all':
    default:
      return true;
  }
}

function matchesPowertrainFilter(v: VehicleListing, pf: PowertrainFilter): boolean {
  if (pf === 'all') return true;
  if (pf === 'EV') return v.powertrainType === 'EV';
  if (pf === 'PHEV') return v.powertrainType === 'PHEV';
  if (pf === 'HEV') return v.powertrainType === 'HEV';
  if (pf === 'ICE-Petrol') return v.powertrainType === 'ICE' && v.fuelType === 'Petrol';
  if (pf === 'ICE-Diesel') return v.powertrainType === 'ICE' && v.fuelType === 'Diesel';
  return true;
}

export function filterVehicles(
  vehicles: VehicleListing[],
  filters: DirectoryFilters,
  profile?: DriverOnboardingProfile
): VehicleListing[] {
  const q = filters.query.trim().toLowerCase();
  const vinLookupMatch =
    q.length > 0 && isPotentialVinQuery(filters.query)
      ? decodeVin(filters.query, vehicles)
      : null;

  const filtered = vehicles.filter((v) => {
    if (filters.category !== 'all' && v.category !== filters.category) return false;
    if (filters.listingType !== 'all' && v.listingType !== filters.listingType)
      return false;
    if (filters.bodyStyle !== 'all' && v.bodyStyle !== filters.bodyStyle) return false;
    if (filters.brand !== 'all' && v.brand !== filters.brand) return false;
    if (filters.fuelType !== 'all' && v.fuelType !== filters.fuelType) return false;
    if (!matchesPowertrainFilter(v, filters.powertrainFilter)) return false;
    if (filters.nurburgringOnly && v.nurburgring === null) return false;
    if (filters.modifiedOnly && !v.modifiedBuild) return false;

    // Year-range & generation filtering
    const minY = Math.min(filters.yearMin, filters.yearMax);
    const maxY = Math.max(filters.yearMin, filters.yearMax);
    if (filters.yearFilterMode === 'generation-span') {
      if (v.productionEndYear < minY || v.productionStartYear > maxY) {
        return false;
      }
    } else {
      if (v.year < minY || v.year > maxY) {
        return false;
      }
    }
    if (filters.generationFilter !== 'all' && v.generation !== filters.generationFilter) {
      return false;
    }
    if (
      filters.parentCompanyFilter !== 'all' &&
      v.platformInfo.parentCompany !== filters.parentCompanyFilter
    ) {
      return false;
    }

    // Advanced spec filters
    if (filters.maxPriceZar !== null && getEffectivePrice(v) > filters.maxPriceZar) {
      return false;
    }
    if (filters.minPowerKw !== null && v.powerKw < filters.minPowerKw) {
      return false;
    }
    if (
      filters.maxZeroTo100Sec !== null &&
      (v.performance.zeroTo100Sec === null || v.performance.zeroTo100Sec > filters.maxZeroTo100Sec)
    ) {
      return false;
    }
    if (!matchesDrivetrain(v.drivetrain, filters.drivetrainFilter)) return false;
    if (!matchesGearbox(v.gearbox, filters.gearboxFilter)) return false;
    if (
      filters.brakeSupplier !== 'all' &&
      !(v.brakes?.supplier ?? '').toLowerCase().includes(filters.brakeSupplier.toLowerCase())
    ) {
      return false;
    }
    if (filters.minReliability !== null && v.reliabilityRating < filters.minReliability) {
      return false;
    }
    if (!matchesCapacityBand(v.engineCapacityCc ?? 0, filters.capacityBand)) return false;

    if (q.length > 0) {
      if (vinLookupMatch) {
        if (!vinLookupMatch.valid || !vinLookupMatch.matchedVehicle) {
          return false;
        }
        return v.id === vinLookupMatch.matchedVehicle.id;
      }
      const searchable = [
        v.brand,
        v.model,
        v.generation,
        v.platformInfo.platformCode,
        v.platformInfo.parentCompany,
        v.bodyStyle,
        v.powertrainType,
        v.fuelType,
        v.engineCode,
        v.dealerLocation,
        v.dealershipName ?? '',
        v.brakes?.supplier ?? '',
        v.stockTyres.brandAndModel,
        v.nurburgring?.lapTime ?? '',
        ...v.trims.map((t) => t.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'compatibility-desc':
      if (profile) {
        sorted.sort(
          (a, b) =>
            calculateCompatibilityScore(b, profile).scorePct -
            calculateCompatibilityScore(a, profile).scorePct
        );
      }
      break;
    case 'sales-desc':
      sorted.sort((a, b) => b.monthlySales.unitsSold - a.monthlySales.unitsSold);
      break;
    case 'price-asc':
      sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      break;
    case 'price-desc':
      sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      break;
    case 'power-desc':
      sorted.sort((a, b) => b.powerKw - a.powerKw);
      break;
    case 'reliability-desc':
      sorted.sort((a, b) => b.reliabilityRating - a.reliabilityRating);
      break;
    case 'zero-to-100-asc':
      sorted.sort(
        (a, b) => (a.performance.zeroTo100Sec ?? 99) - (b.performance.zeroTo100Sec ?? 99)
      );
      break;
    case 'nurburgring-asc':
      sorted.sort((a, b) => {
        if (a.nurburgring && b.nurburgring) {
          return a.nurburgring.lapTimeSec - b.nurburgring.lapTimeSec;
        }
        if (a.nurburgring) return -1;
        if (b.nurburgring) return 1;
        return (a.performance.zeroTo100Sec ?? 99) - (b.performance.zeroTo100Sec ?? 99);
      });
      break;
    case 'featured':
    default:
      break;
  }

  return sorted;
}

export function filterHistoricalModels(
  models: HistoricalModel[],
  query: string,
  category: 'all' | VehicleCategory
): HistoricalModel[] {
  const q = query.trim().toLowerCase();
  return models.filter((m) => {
    if (category !== 'all' && m.category !== category) return false;
    if (!q) return true;
    const text = [
      m.brand,
      m.model,
      m.generation,
      m.yearsSoldSA,
      m.engineCode,
      m.bodyStyle,
      m.collectibilityNote,
    ]
      .join(' ')
      .toLowerCase();
    return text.includes(q);
  });
}

export interface TrimDelta {
  priceDeltaZar: number;
  powerKwDelta: number;
  torqueNmDelta: number;
  zeroTo100DeltaSec: number;
  quarterMileDeltaSec: number;
  fuelEconomyDelta: number;
}

export function computeTrimDeltas(
  baseTrim: VehicleTrim,
  targetTrim: VehicleTrim
): TrimDelta {
  const basePrice = baseTrim.specialPriceZar ?? baseTrim.priceZar;
  const targetPrice = targetTrim.specialPriceZar ?? targetTrim.priceZar;
  return {
    priceDeltaZar: targetPrice - basePrice,
    powerKwDelta: Number((targetTrim.powerKw - baseTrim.powerKw).toFixed(1)),
    torqueNmDelta: Number((targetTrim.torqueNm - baseTrim.torqueNm).toFixed(1)),
    zeroTo100DeltaSec:
      targetTrim.zeroTo100Sec !== null && baseTrim.zeroTo100Sec !== null
        ? Number((targetTrim.zeroTo100Sec - baseTrim.zeroTo100Sec).toFixed(2))
        : 0,
    quarterMileDeltaSec:
      targetTrim.quarterMileSec !== null && baseTrim.quarterMileSec !== null
        ? Number((targetTrim.quarterMileSec - baseTrim.quarterMileSec).toFixed(2))
        : 0,
    fuelEconomyDelta:
      targetTrim.fuelEconomyL100km !== null && baseTrim.fuelEconomyL100km !== null
        ? Number((targetTrim.fuelEconomyL100km - baseTrim.fuelEconomyL100km).toFixed(1))
        : 0,
  };
}

export type VehicleCondition = 'concours' | 'excellent' | 'good' | 'fair';
export type ServiceHistoryType = 'full-agent' | 'specialist' | 'partial';

export interface ResaleInput {
  purchasePriceZar: number;
  baseRetention3YrPct: number;
  ownershipYears: number; // 1 to 7
  annualKm: number; // e.g., 15000
  condition: VehicleCondition;
  serviceHistory: ServiceHistoryType;
  fuelEconomyL100km: number;
  fuelPricePerLitreZar?: number;
  depositPct?: number;
  interestRatePct?: number;
}

export interface YearlyProjectionPoint {
  year: number;
  estimatedValueZar: number;
  retentionPct: number;
  totalMileageKm: number;
}

export interface ResaleProjection {
  projectedFinalValueZar: number;
  projectedRetentionPct: number;
  totalDepreciationZar: number;
  monthlyDepreciationZar: number;
  monthlyFuelEstimateZar: number;
  monthlyFinanceEstimateZar: number;
  yearlyCurve: YearlyProjectionPoint[];
}

export function calculateResaleProjection(input: ResaleInput): ResaleProjection {
  const years = Math.max(1, Math.min(7, Math.round(input.ownershipYears)));
  const price = Math.max(50000, input.purchasePriceZar);
  const base3Yr = Math.max(40, Math.min(98, input.baseRetention3YrPct)) / 100;

  const threeYearLoss = 1 - base3Yr;
  const conditionMult: Record<VehicleCondition, number> = {
    concours: 1.05,
    excellent: 1.02,
    good: 1.0,
    fair: 0.9,
  };
  const serviceMult: Record<ServiceHistoryType, number> = {
    'full-agent': 1.03,
    specialist: 1.0,
    partial: 0.89,
  };

  const kmDeltaPerYear = input.annualKm - 18000;
  const annualKmAdjustment = Math.max(
    -0.14,
    Math.min(0.08, -(kmDeltaPerYear / 10000) * 0.022)
  );

  const yearlyCurve: YearlyProjectionPoint[] = [
    {
      year: 0,
      estimatedValueZar: Math.round(price),
      retentionPct: 100,
      totalMileageKm: 0,
    },
  ];

  for (let y = 1; y <= years; y++) {
    const shapeExponent = Math.pow(y / 3, 0.85);
    const rawLoss = threeYearLoss * shapeExponent;
    const rawRetention = Math.max(0.22, 1 - rawLoss);
    const adjustedRetention = Math.min(
      1.05,
      Math.max(
        0.2,
        rawRetention *
          conditionMult[input.condition] *
          serviceMult[input.serviceHistory] +
          annualKmAdjustment * (y / 3)
      )
    );
    const estValue = Math.round(price * adjustedRetention);
    yearlyCurve.push({
      year: y,
      estimatedValueZar: estValue,
      retentionPct: Number((adjustedRetention * 100).toFixed(1)),
      totalMileageKm: Math.round(input.annualKm * y),
    });
  }

  const finalPoint = yearlyCurve[yearlyCurve.length - 1];
  const totalDepreciationZar = Math.max(
    0,
    Math.round(price - finalPoint.estimatedValueZar)
  );
  const monthlyDepreciationZar = Math.round(totalDepreciationZar / (years * 12));

  const fuelPrice = input.fuelPricePerLitreZar ?? 22.8;
  const monthlyKm = input.annualKm / 12;
  const monthlyFuelEstimateZar = Math.round(
    (monthlyKm / 100) * input.fuelEconomyL100km * fuelPrice
  );

  const depositPct = input.depositPct ?? 10;
  const principal = price * (1 - depositPct / 100);
  const monthlyRate = (input.interestRatePct ?? 11.75) / 100 / 12;
  const months = Math.min(72, years * 12);
  const monthlyFinanceEstimateZar =
    monthlyRate > 0
      ? Math.round(
          (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
            (Math.pow(1 + monthlyRate, months) - 1)
        )
      : Math.round(principal / months);

  return {
    projectedFinalValueZar: finalPoint.estimatedValueZar,
    projectedRetentionPct: finalPoint.retentionPct,
    totalDepreciationZar,
    monthlyDepreciationZar,
    monthlyFuelEstimateZar,
    monthlyFinanceEstimateZar,
    yearlyCurve,
  };
}

export function sumNurburgringSectorsSec(sectors: NurburgringSector[]): number {
  const total = sectors.reduce((sum, s) => sum + s.splitTimeSec, 0);
  return Number(total.toFixed(2));
}

export function formatSectorSplit(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const rem = seconds - mins * 60;
  if (mins === 0) {
    return `${rem.toFixed(2)}s`;
  }
  const padded = rem < 10 ? `0${rem.toFixed(2)}` : rem.toFixed(2);
  return `${mins}:${padded}`;
}

export interface EngineVariantOption {
  id: string;
  name: string;
  engineLabel: string;
  powerKw: number;
  torqueNm: number;
  curve: TorquePowerPoint[];
}

export function getEngineVariantOptions(vehicle: VehicleListing): {
  variants: EngineVariantOption[];
  hasDistinctTunes: boolean;
} {
  const variants: EngineVariantOption[] = vehicle.trims.map((trim) => ({
    id: trim.id,
    name: trim.name,
    engineLabel: trim.engineLabel ?? `${trim.name} (${trim.powerKw} kW)`,
    powerKw: trim.powerKw,
    torqueNm: trim.torqueNm,
    curve:
      trim.torquePowerCurve && trim.torquePowerCurve.length > 0
        ? trim.torquePowerCurve
        : vehicle.torquePowerCurve,
  }));

  const signatures = new Set(
    variants.map((v) => `${v.powerKw}-${v.torqueNm}-${v.curve.map((p) => `${p.rpm}:${p.powerKw}`).join(',')}`)
  );

  return {
    variants,
    hasDistinctTunes: signatures.size > 1,
  };
}

export function getSentimentTone(scorePct: number): 'positive' | 'mixed' | 'caution' {
  if (scorePct >= 85) return 'positive';
  if (scorePct >= 70) return 'mixed';
  return 'caution';
}

export interface VehicleFinanceInput {
  vehiclePriceZar: number;
  addonsTotalZar?: number;
  depositZar: number;
  tradeInZar: number;
  balloonPct: number;
  termMonths: number;
  interestRatePct: number;
  initiationFeeZar?: number;
  monthlyAdminFeeZar?: number;
}

export interface VehicleFinanceResult {
  grossPriceZar: number;
  upfrontEquityZar: number;
  initiationFeeZar: number;
  financedPrincipalZar: number;
  balloonAmountZar: number;
  monthlyAdminFeeZar: number;
  baseMonthlyInstalmentZar: number;
  monthlyInstalmentInclAdminZar: number;
  totalInterestZar: number;
  totalAdminFeesZar: number;
  totalCostOfCreditZar: number;
}

export function calculateVehicleFinance(
  input: VehicleFinanceInput
): VehicleFinanceResult {
  const grossPriceZar = Math.max(
    0,
    Math.round(input.vehiclePriceZar + (input.addonsTotalZar ?? 0))
  );
  const upfrontEquityZar = Math.max(
    0,
    Math.round(input.depositZar + input.tradeInZar)
  );
  const initiationFeeZar = Math.max(0, Math.round(input.initiationFeeZar ?? 1208));
  const monthlyAdminFeeZar = Math.max(0, Math.round(input.monthlyAdminFeeZar ?? 69));
  const termMonths = Math.max(12, Math.min(72, Math.round(input.termMonths)));
  const clampedBalloonPct = Math.max(0, Math.min(45, input.balloonPct));
  const rawBalloonZar = Math.round(grossPriceZar * (clampedBalloonPct / 100));

  const rawPrincipal = grossPriceZar - upfrontEquityZar;
  if (rawPrincipal <= 0) {
    return {
      grossPriceZar,
      upfrontEquityZar,
      initiationFeeZar: 0,
      financedPrincipalZar: 0,
      balloonAmountZar: 0,
      monthlyAdminFeeZar: 0,
      baseMonthlyInstalmentZar: 0,
      monthlyInstalmentInclAdminZar: 0,
      totalInterestZar: 0,
      totalAdminFeesZar: 0,
      totalCostOfCreditZar: grossPriceZar,
    };
  }

  const financedPrincipalZar = rawPrincipal + initiationFeeZar;
  const balloonAmountZar = Math.min(rawBalloonZar, financedPrincipalZar);
  const monthlyRate = Math.max(0, input.interestRatePct) / 100 / 12;

  let baseMonthlyInstalmentZar = 0;
  if (monthlyRate === 0) {
    baseMonthlyInstalmentZar = Math.round(
      (financedPrincipalZar - balloonAmountZar) / termMonths
    );
  } else {
    const pvBalloon = balloonAmountZar / Math.pow(1 + monthlyRate, termMonths);
    const pmt =
      ((financedPrincipalZar - pvBalloon) * monthlyRate) /
      (1 - Math.pow(1 + monthlyRate, -termMonths));
    baseMonthlyInstalmentZar = Math.max(0, Math.round(pmt));
  }

  const monthlyInstalmentInclAdminZar =
    baseMonthlyInstalmentZar + monthlyAdminFeeZar;
  const totalBasePayments = baseMonthlyInstalmentZar * termMonths;
  const totalInterestZar = Math.max(
    0,
    Math.round(totalBasePayments + balloonAmountZar - financedPrincipalZar)
  );
  const totalAdminFeesZar = monthlyAdminFeeZar * termMonths;
  const totalCostOfCreditZar = Math.round(
    upfrontEquityZar + monthlyInstalmentInclAdminZar * termMonths + balloonAmountZar
  );

  return {
    grossPriceZar,
    upfrontEquityZar,
    initiationFeeZar,
    financedPrincipalZar,
    balloonAmountZar,
    monthlyAdminFeeZar,
    baseMonthlyInstalmentZar,
    monthlyInstalmentInclAdminZar,
    totalInterestZar,
    totalAdminFeesZar,
    totalCostOfCreditZar,
  };
}

export const MAX_RECENT_SEARCHES = 5;

export interface RecentSearchEntry {
  id: string;
  label: string;
  filters: DirectoryFilters;
  savedAtIso: string;
}

export function hasMeaningfulFilter(filters: DirectoryFilters): boolean {
  if (filters.query.trim().length > 0) return true;
  if (filters.category !== 'all') return true;
  if (filters.listingType !== 'all') return true;
  if (filters.bodyStyle !== 'all') return true;
  if (filters.brand !== 'all') return true;
  if (filters.fuelType !== 'all') return true;
  if (filters.powertrainFilter !== 'all') return true;
  if (filters.nurburgringOnly) return true;
  if (filters.modifiedOnly) return true;
  if (countActiveAdvancedFilters(filters) > 0) return true;
  if (filters.sortBy !== 'featured' && filters.sortBy !== 'compatibility-desc') {
    return true;
  }
  return false;
}

export function serializeFilterSignature(filters: DirectoryFilters): string {
  return JSON.stringify({
    ...filters,
    query: filters.query.trim().toLowerCase(),
  });
}

export function buildFilterSummaryLabel(filters: DirectoryFilters): string {
  const parts: string[] = [];
  if (filters.query.trim()) parts.push(`"${filters.query.trim()}"`);
  if (filters.brand !== 'all') parts.push(filters.brand);
  if (filters.category !== 'all') {
    parts.push(filters.category === 'car' ? 'Cars & Bakkies' : 'Motorbikes');
  }
  if (filters.listingType !== 'all') {
    parts.push(
      filters.listingType === 'new'
        ? 'New'
        : filters.listingType === 'demo'
        ? 'Demos'
        : 'Pre-Owned'
    );
  }
  if (filters.bodyStyle !== 'all') parts.push(filters.bodyStyle);
  if (filters.powertrainFilter !== 'all') parts.push(filters.powertrainFilter);
  if (filters.nurburgringOnly) parts.push('Nürburgring');
  if (filters.modifiedOnly) parts.push('Modified');
  if (hasCustomYearRange(filters)) {
    const lo = Math.min(filters.yearMin, filters.yearMax);
    const hi = Math.max(filters.yearMin, filters.yearMax);
    parts.push(
      filters.yearFilterMode === 'generation-span'
        ? `Gen ${lo}-${hi}`
        : `${lo}-${hi}`
    );
  }
  if (filters.generationFilter !== 'all') parts.push(`Gen ${filters.generationFilter}`);
  if (filters.parentCompanyFilter !== 'all') parts.push(filters.parentCompanyFilter);
  if (filters.maxPriceZar !== null) parts.push(`≤ ${formatZar(filters.maxPriceZar)}`);
  if (filters.minPowerKw !== null) parts.push(`${filters.minPowerKw}+ kW`);
  if (filters.maxZeroTo100Sec !== null) parts.push(`≤ ${filters.maxZeroTo100Sec}s`);
  if (filters.drivetrainFilter !== 'all') parts.push(filters.drivetrainFilter.toUpperCase());
  if (filters.gearboxFilter !== 'all') parts.push(filters.gearboxFilter.toUpperCase());
  if (filters.brakeSupplier !== 'all') parts.push(filters.brakeSupplier);
  if (filters.minReliability !== null) parts.push(`${filters.minReliability}+ Rel`);
  if (filters.capacityBand !== 'all') parts.push(filters.capacityBand);
  if (
    parts.length === 0 &&
    filters.sortBy !== 'featured' &&
    filters.sortBy !== 'compatibility-desc'
  ) {
    parts.push(`Sort: ${filters.sortBy}`);
  }
  if (parts.length === 0) return 'Custom SA Filter';
  if (parts.length > 4) {
    return `${parts.slice(0, 4).join(' · ')} +${parts.length - 4}`;
  }
  return parts.join(' · ');
}

export function recordRecentSearch(
  history: RecentSearchEntry[],
  nextFilters: DirectoryFilters,
  savedAtIso: string = new Date().toISOString()
): RecentSearchEntry[] {
  if (!hasMeaningfulFilter(nextFilters)) {
    return history;
  }
  const normalizedFilters: DirectoryFilters = {
    ...nextFilters,
    query: nextFilters.query.trim(),
  };
  const signature = serializeFilterSignature(normalizedFilters);
  const filteredExisting = history.filter(
    (entry) => serializeFilterSignature(entry.filters) !== signature
  );
  const entry: RecentSearchEntry = {
    id: `rs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: buildFilterSummaryLabel(normalizedFilters),
    filters: normalizedFilters,
    savedAtIso,
  };
  return [entry, ...filteredExisting].slice(0, MAX_RECENT_SEARCHES);
}

export function toggleSavedVehicleId(savedIds: string[], vehicleId: string): string[] {
  if (savedIds.includes(vehicleId)) {
    return savedIds.filter((id) => id !== vehicleId);
  }
  return [vehicleId, ...savedIds];
}

export function getTrendingVehicles(vehicles: VehicleListing[]): VehicleListing[] {
  return vehicles
    .filter((v) => typeof v.trendingRank === 'number')
    .sort((a, b) => (a.trendingRank ?? 99) - (b.trendingRank ?? 99));
}

export function getNewShowroomVehicles(vehicles: VehicleListing[]): VehicleListing[] {
  return vehicles.filter((v) => v.listingType === 'new');
}

export interface MonthlySalesSummary {
  monthLabel: string;
  totalUnitsSold: number;
  carUnitsSold: number;
  bikeUnitsSold: number;
  electrifiedUnitsSold: number;
  avgMomChangePct: number;
  topSellers: VehicleListing[];
}

export function getMonthlySalesSummary(
  vehicles: VehicleListing[]
): MonthlySalesSummary {
  const monthLabel = vehicles[0]?.monthlySales.monthLabel ?? 'Nov 2026';
  let totalUnitsSold = 0;
  let carUnitsSold = 0;
  let bikeUnitsSold = 0;
  let electrifiedUnitsSold = 0;
  let weightedMomSum = 0;

  for (const v of vehicles) {
    const units = v.monthlySales.unitsSold;
    totalUnitsSold += units;
    weightedMomSum += units * v.monthlySales.momChangePct;
    if (v.category === 'motorbike') {
      bikeUnitsSold += units;
    } else {
      carUnitsSold += units;
    }
    if (v.powertrainType === 'EV' || v.powertrainType === 'PHEV' || v.powertrainType === 'HEV') {
      electrifiedUnitsSold += units;
    }
  }

  const topSellers = [...vehicles].sort(
    (a, b) => b.monthlySales.unitsSold - a.monthlySales.unitsSold
  );
  const avgMomChangePct =
    totalUnitsSold > 0 ? Number((weightedMomSum / totalUnitsSold).toFixed(1)) : 0;

  return {
    monthLabel,
    totalUnitsSold,
    carUnitsSold,
    bikeUnitsSold,
    electrifiedUnitsSold,
    avgMomChangePct,
    topSellers,
  };
}

export function getSameParentCompanyVehicles(
  vehicle: VehicleListing,
  allVehicles: VehicleListing[]
): VehicleListing[] {
  return allVehicles.filter(
    (v) =>
      v.id !== vehicle.id &&
      v.platformInfo.parentCompany === vehicle.platformInfo.parentCompany
  );
}

export function getSharedPlatformDirectoryMatches(
  vehicle: VehicleListing,
  allVehicles: VehicleListing[]
): VehicleListing[] {
  const sameCodePrefix = vehicle.platformInfo.platformCode.split(' ')[0].toLowerCase();
  return allVehicles.filter((v) => {
    if (v.id === vehicle.id) return false;
    if (v.platformInfo.platformCode === vehicle.platformInfo.platformCode) return true;
    // Also detect related modular architecture families (e.g. MQB Evo & MQB A0)
    if (
      sameCodePrefix.length >= 3 &&
      v.platformInfo.platformCode.toLowerCase().startsWith(sameCodePrefix)
    ) {
      return true;
    }
    return false;
  });
}

export interface WebSharePayload {
  title: string;
  text: string;
  url: string;
}

export function buildVehicleSpecShareUrl(
  vehicleId: string,
  persona: ViewPersona = 'everyday',
  origin: string = 'https://autospec.co.za'
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/?vehicle=${encodeURIComponent(vehicleId)}&persona=${persona}`;
}

export function buildWebSharePayload(
  vehicle: VehicleListing,
  persona: ViewPersona,
  origin: string = 'https://autospec.co.za',
  customNote?: string
): WebSharePayload {
  const priceStr = formatZar(getEffectivePrice(vehicle));
  const url = buildVehicleSpecShareUrl(vehicle.id, persona, origin);
  const perfHighlight =
    persona === 'enthusiast'
      ? `0-100 km/h ${vehicle.performance.zeroTo100Sec !== null ? `${vehicle.performance.zeroTo100Sec}s` : 'N/A'} · Quarter Mile ${vehicle.performance.quarterMileSec !== null ? `${vehicle.performance.quarterMileSec}s` : 'N/A'} · ${vehicle.brakes ? vehicle.brakes.supplier.split('(')[0].trim() : 'OEM'} brakes`
      : `${formatEfficiency(vehicle)} · ${vehicle.claimedRangeKm !== null ? `${vehicle.claimedRangeKm} km range` : 'Range N/A'} · ${vehicle.servicePlan}`;
  const ringSnippet = vehicle.nurburgring
    ? ` · Nürburgring ${vehicle.nurburgring.lapTime}`
    : '';
  const noteLine =
    customNote && customNote.trim().length > 0
      ? `\n\nNote: "${customNote.trim()}"`
      : '';

  return {
    title: `${vehicle.year} ${vehicle.brand} ${vehicle.model} - AutoSpec SA`,
    text: `Check out the ${vehicle.year} ${vehicle.brand} ${vehicle.model} (${vehicle.generation}) on AutoSpec SA: ${priceStr} · ${vehicle.powerKw} kW / ${vehicle.torqueNm} Nm · ${perfHighlight}${ringSnippet}.${noteLine}\n\nFull SA specs, service intervals & running costs:`,
    url,
  };
}

export function buildWhatsAppShareUrl(payload: {
  text: string;
  url: string;
}): string {
  const fullMessage = `${payload.text} ${payload.url}`.trim();
  return `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
}

export interface FriendRecommendationInput {
  friendName: string;
  archetype: FriendArchetype;
  maxBudgetZar: number;
  preferredPowertrain: 'any' | PowertrainType;
  includeMotorbikes: boolean;
}

export interface FriendRecommendationMatch {
  vehicle: VehicleListing;
  matchScorePct: number;
  matchReasons: string[];
  estimatedMonthlyFinanceZar: number;
  estimatedMonthlyRunningZar: number;
}

export const FRIEND_ARCHETYPE_META: Record<
  FriendArchetype,
  { label: string; description: string }
> = {
  'first-time-buyer': {
    label: 'First-Time SA Buyer',
    description: 'Low running costs, high reliability, easy parking, strong warranty.',
  },
  'daily-commuter': {
    label: 'Daily City Commuter',
    description: 'Stop-start efficiency (EV / HEV / low L/100km) & smooth auto/DSG.',
  },
  'family-tourer': {
    label: 'Family & Long-Distance Tourer',
    description: '5-star safety, long highway range, and practical luggage space.',
  },
  'bakkie-overland': {
    label: 'Bakkie & SA Overland',
    description: '4x4 low-range, gravel durability, 3.5t towing, nationwide dealers.',
  },
  'track-enthusiast': {
    label: 'Weekend Pass & Track Driver',
    description: 'Sharp 0-100 km/h sprint, big brakes, dyno potential & telemetry.',
  },
  'two-wheel-rider': {
    label: 'Superbike & Adventure Rider',
    description: 'Cornering IMU electronics, thrilling power-to-weight & SA rider support.',
  },
};

export function recommendVehiclesForFriend(
  vehicles: VehicleListing[],
  input: FriendRecommendationInput
): FriendRecommendationMatch[] {
  const results: FriendRecommendationMatch[] = [];

  for (const v of vehicles) {
    if (!input.includeMotorbikes && v.category === 'motorbike') {
      continue;
    }

    let score = 45;
    const reasons: string[] = [];
    const price = getEffectivePrice(v);
    const ratio = price / Math.max(150000, input.maxBudgetZar);

    if (ratio <= 0.85) {
      score += 22;
      reasons.push(`Under budget at ${formatZar(price)}`);
    } else if (ratio <= 1.03) {
      score += 15;
      reasons.push(`Fits target budget (${formatZar(price)})`);
    } else if (ratio <= 1.2) {
      score -= 10;
    } else {
      score -= 28;
    }

    if (input.preferredPowertrain !== 'any') {
      if (v.powertrainType === input.preferredPowertrain) {
        score += 16;
        reasons.push(`Matches ${formatPowertrainLabel(v)} powertrain`);
      } else {
        score -= 10;
      }
    }

    switch (input.archetype) {
      case 'first-time-buyer':
        if (price <= 450000 && v.reliabilityRating >= 4.5 && v.category === 'car') {
          score += 20;
          reasons.push(`${v.reliabilityRating.toFixed(1)}/5.0 reliability & affordable upkeep`);
        }
        if (v.fuelEconomyL100km !== null && v.fuelEconomyL100km <= 5.5) score += 8;
        break;
      case 'daily-commuter':
        if (
          v.powertrainType === 'EV' ||
          v.powertrainType === 'HEV' ||
          (v.fuelEconomyL100km !== null && v.fuelEconomyL100km <= 6.2)
        ) {
          score += 18;
          reasons.push(`Efficient commuter (${formatEfficiency(v)})`);
        }
        break;
      case 'family-tourer':
        if (
          v.category === 'car' &&
          (v.bodyStyle === 'SUV / Crossover' || v.bodyStyle === 'Bakkie 4x4') &&
          v.safetySA.stars >= 5
        ) {
          score += 18;
          reasons.push(`5-star safety (${v.safetySA.airbags} airbags)${v.claimedRangeKm !== null ? ` · ${v.claimedRangeKm} km range` : ''}`);
        } else if (v.category === 'motorbike') {
          score -= 25;
        }
        break;
      case 'bakkie-overland':
        if (v.bodyStyle === 'Bakkie 4x4' || v.bodyStyle === 'Adventure Bike') {
          score += 24;
          reasons.push('Gravel-ready chassis & strong national SA dealer network');
        } else {
          score -= 14;
        }
        break;
      case 'track-enthusiast':
        if (
          (v.performance.zeroTo100Sec !== null && v.performance.zeroTo100Sec <= 5.2) ||
          v.nurburgring !== null
        ) {
          score += 22;
          reasons.push(`${v.powerKw} kW${v.performance.zeroTo100Sec !== null ? ` · 0-100 in ${v.performance.zeroTo100Sec}s` : ''}`);
        }
        break;
      case 'two-wheel-rider':
        if (v.category === 'motorbike') {
          score += 28;
          reasons.push(`${v.powerKw} kW / ${v.performance.kerbWeightKg} kg rider telemetry`);
        } else {
          score -= 22;
        }
        break;
    }

    const finance = calculateVehicleFinance({
      vehiclePriceZar: price,
      depositZar: Math.round(price * 0.1),
      tradeInZar: 0,
      balloonPct: 20,
      termMonths: 60,
      interestRatePct: 11.75,
    });
    const own = calculateOwnershipBreakdown(v, {
      annualKm: 18000,
      ownershipYears: 5,
      selectedAddonIds: [],
    });

    const clamped = Math.max(15, Math.min(99, Math.round(score)));
    if (reasons.length === 0) {
      reasons.push(`${v.powerKw} kW · ${v.reliabilityRating.toFixed(1)}/5.0 SA reliability`);
    }

    results.push({
      vehicle: v,
      matchScorePct: clamped,
      matchReasons: reasons.slice(0, 3),
      estimatedMonthlyFinanceZar: finance.monthlyInstalmentInclAdminZar,
      estimatedMonthlyRunningZar: own.monthlyCostDuringPlanZar,
    });
  }

  return results.sort((a, b) => b.matchScorePct - a.matchScorePct);
}

export function buildFriendRecommendationMessage(
  vehicle: VehicleListing,
  friendName: string,
  archetype: FriendArchetype,
  personalNote: string,
  origin: string = 'https://autospec.co.za'
): WebSharePayload {
  const safeFriend = friendName.trim() || 'mate';
  const archetypeLabel = FRIEND_ARCHETYPE_META[archetype].label;
  const priceStr = formatZar(getEffectivePrice(vehicle));
  const own = calculateOwnershipBreakdown(vehicle, {
    annualKm: 18000,
    ownershipYears: 5,
    selectedAddonIds: [],
  });
  const url = buildVehicleSpecShareUrl(vehicle.id, 'everyday', origin);
  const noteBlock =
    personalNote.trim().length > 0 ? `\n\n"${personalNote.trim()}"` : '';

  return {
    title: `Recommendation for ${safeFriend}: ${vehicle.year} ${vehicle.brand} ${vehicle.model}`,
    text: `Hey ${safeFriend} - for your ${archetypeLabel} search, look at the ${vehicle.year} ${vehicle.brand} ${vehicle.model} (${priceStr}). It makes ${vehicle.powerKw} kW, averages ${formatEfficiency(vehicle)}, scores ${vehicle.reliabilityRating.toFixed(1)}/5 reliability, and runs roughly ${formatZar(own.monthlyCostDuringPlanZar)}/mo in-plan.${noteBlock}\n\nInspect the full SA specs & running costs:`,
    url,
  };
}

export const DREAM_GARAGE_PRESETS: Array<{
  id: string;
  label: string;
  roadmap: DreamGarageRoadmap;
}> = [
  {
    id: 'sa-trifecta',
    label: 'SA Enthusiast Trifecta',
    roadmap: {
      northStarTitle: 'Three-Car South African North Star Garage',
      northStarStatement:
        'A balanced 3-vehicle SA collection: an everyday hot hatch, a 4x4 Karoo overland bakkie, and a naturally aspirated weekend track grail.',
      targetCompletionYear: 2030,
      monthlyContributionZar: 24000,
      milestones: [
        {
          id: 'ms-golf8',
          vehicleId: 'vw-golf-8-gti-r',
          phase: 'phase-1-foundation',
          targetYear: 2026,
          status: 'owned',
          allocatedSavedZar: 824500,
          roleInGarage: 'Daily Commuter & Pass Sprinter',
          notes: 'Maintained on Automotion Plan; Michelin Pilot Sport 5 rubber.',
        },
        {
          id: 'ms-hilux',
          vehicleId: 'toyota-hilux-gd6',
          phase: 'phase-2-expansion',
          targetYear: 2027,
          status: 'saving',
          allocatedSavedZar: 310000,
          roleInGarage: 'Overland, Gravel & Towing Workhorse',
          notes: 'Targeting Legend RS / GR-S III allocation for Namibia & Kruger trips.',
        },
        {
          id: 'ms-gt3',
          vehicleId: 'porsche-911-gt3-992',
          phase: 'phase-3-north-star',
          targetYear: 2030,
          status: 'planned',
          allocatedSavedZar: 450000,
          roleInGarage: 'North Star Track & Franschhoek Collector Grail',
          notes: '9,000 rpm flat-six centrepiece with front-axle lift for SA driveways.',
        },
      ],
    },
  },
  {
    id: 'electrified-overland',
    label: 'Electrified + Adventure Garage',
    roadmap: {
      northStarTitle: 'Solar EV Daily + Trans-Kalahari Touring',
      northStarStatement:
        'Pair silent solar-charged urban driving with long-range PHEV luxury and a boxer adventure bike.',
      targetCompletionYear: 2029,
      monthlyContributionZar: 20000,
      milestones: [
        {
          id: 'ms-ex30',
          vehicleId: 'volvo-ex30-ev',
          phase: 'phase-1-foundation',
          targetYear: 2027,
          status: 'saving',
          allocatedSavedZar: 520000,
          roleInGarage: 'Home-Solar Urban EV',
          notes: 'Charged off 8 kW home solar inverter for ~R 1.40/kWh.',
        },
        {
          id: 'ms-r1300gs',
          vehicleId: 'bmw-r1300gs-demo',
          phase: 'phase-2-expansion',
          targetYear: 2027,
          status: 'test-driving',
          allocatedSavedZar: 165000,
          roleInGarage: 'Cederberg & Lesotho Dual-Sport',
          notes: 'BMW Motorrad Sandton demo saving R 40k off list.',
        },
        {
          id: 'ms-q8phev',
          vehicleId: 'audi-q8-phev',
          phase: 'phase-3-north-star',
          targetYear: 2029,
          status: 'planned',
          allocatedSavedZar: 200000,
          roleInGarage: 'North Star Long-Distance Family Cruiser',
          notes: '84 km electric commute + 820 km V6 range across SA.',
        },
      ],
    },
  },
];

export interface DreamGarageMilestoneProjection {
  milestone: DreamGarageMilestone;
  vehicle: VehicleListing;
  targetCostZar: number;
  remainingZar: number;
  progressPct: number;
  monthlyRunningInPlanZar: number;
}

export interface DreamGarageSummaryMetrics {
  totalGarageValueZar: number;
  totalAllocatedOrOwnedZar: number;
  remainingCapitalNeededZar: number;
  overallCompletionPct: number;
  estimatedMonthsToNorthStar: number;
  estimatedCompletionYear: number;
  combinedMonthlyRunningZar: number;
  ownedCount: number;
  milestoneProjections: DreamGarageMilestoneProjection[];
}

export function calculateDreamGarageMetrics(
  roadmap: DreamGarageRoadmap,
  vehicles: VehicleListing[],
  currentYear: number = 2026
): DreamGarageSummaryMetrics {
  let totalGarageValueZar = 0;
  let totalAllocatedOrOwnedZar = 0;
  let combinedMonthlyRunningZar = 0;
  let ownedCount = 0;
  const milestoneProjections: DreamGarageMilestoneProjection[] = [];

  for (const ms of roadmap.milestones) {
    const vehicle = vehicles.find((v) => v.id === ms.vehicleId);
    if (!vehicle) continue;
    const targetCostZar = getEffectivePrice(vehicle);
    const effectiveSaved =
      ms.status === 'owned'
        ? targetCostZar
        : Math.max(0, Math.min(targetCostZar, ms.allocatedSavedZar));
    const remainingZar = Math.max(0, targetCostZar - effectiveSaved);
    const progressPct =
      targetCostZar > 0
        ? Math.round((effectiveSaved / targetCostZar) * 100)
        : 100;

    if (ms.status === 'owned') {
      ownedCount++;
    }

    const own = calculateOwnershipBreakdown(vehicle, {
      annualKm: 12000,
      ownershipYears: 5,
      selectedAddonIds: [],
    });

    totalGarageValueZar += targetCostZar;
    totalAllocatedOrOwnedZar += effectiveSaved;
    combinedMonthlyRunningZar += own.monthlyCostDuringPlanZar;

    milestoneProjections.push({
      milestone: ms,
      vehicle,
      targetCostZar,
      remainingZar,
      progressPct,
      monthlyRunningInPlanZar: own.monthlyCostDuringPlanZar,
    });
  }

  const remainingCapitalNeededZar = Math.max(
    0,
    totalGarageValueZar - totalAllocatedOrOwnedZar
  );
  const overallCompletionPct =
    totalGarageValueZar > 0
      ? Math.round((totalAllocatedOrOwnedZar / totalGarageValueZar) * 100)
      : 0;
  const monthlyRate = Math.max(1000, roadmap.monthlyContributionZar);
  const estimatedMonthsToNorthStar =
    remainingCapitalNeededZar === 0
      ? 0
      : Math.ceil(remainingCapitalNeededZar / monthlyRate);
  const estimatedCompletionYear =
    currentYear + Math.ceil(estimatedMonthsToNorthStar / 12);

  return {
    totalGarageValueZar,
    totalAllocatedOrOwnedZar,
    remainingCapitalNeededZar,
    overallCompletionPct,
    estimatedMonthsToNorthStar,
    estimatedCompletionYear,
    combinedMonthlyRunningZar,
    ownedCount,
    milestoneProjections,
  };
}

export function getVehicleUserRating(vehicle: VehicleListing): {
  rating: number;
  reviewCount: number;
} {
  if (
    typeof vehicle.userRating === 'number' &&
    typeof vehicle.userReviewCount === 'number'
  ) {
    return {
      rating: Number(Math.min(5, Math.max(1, vehicle.userRating)).toFixed(1)),
      reviewCount: Math.max(1, Math.round(vehicle.userReviewCount)),
    };
  }

  const sentimentScore5 = (vehicle.marketSentiment.overallScorePct / 100) * 5;
  const blended = vehicle.reliabilityRating * 0.55 + sentimentScore5 * 0.45;
  const rating = Number(Math.min(5.0, Math.max(3.6, blended)).toFixed(1));

  let idHash = 0;
  for (let i = 0; i < vehicle.id.length; i++) {
    idHash = (idHash * 31 + vehicle.id.charCodeAt(i)) % 97;
  }
  const salesFactor = Math.min(240, Math.round(vehicle.monthlySales.unitsSold * 0.14));
  const reviewCount = Math.max(38, 44 + salesFactor + (idHash % 55));

  return { rating, reviewCount };
}

function parseServicePlanMaxKm(servicePlanText: string): number {
  const match = servicePlanText.match(/(\d[\d\s,]{3,})\s*km/i);
  if (match) {
    const parsed = Number(match[1].replace(/[\s,]/g, ''));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  if (/none|no service plan/i.test(servicePlanText)) return 0;
  return 90000;
}

function parseIsoDateUtc(dateIso: string, fallbackIso: string): Date {
  const raw = /^\d{4}-\d{2}-\d{2}$/.test(dateIso) ? dateIso : fallbackIso;
  const parsed = new Date(`${raw}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return new Date(`${fallbackIso}T00:00:00Z`);
  }
  return parsed;
}

function formatUtcDateShort(d: Date): string {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = months[d.getUTCMonth()] ?? 'Jan';
  const yr = d.getUTCFullYear();
  return `${day} ${mon} ${yr}`;
}

function toIsoDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export interface CalculateServiceReminderOptions {
  annualKm: number;
  currentOdometerKm: number;
  lastServiceDateIso: string;
  lastServiceOdometerKm?: number;
  referenceDateIso?: string;
}

export function calculateServiceReminders(
  vehicle: VehicleListing,
  options: CalculateServiceReminderOptions
): ServiceReminderSchedule {
  const referenceIso = options.referenceDateIso ?? '2026-12-06';
  const referenceDate = parseIsoDateUtc(referenceIso, '2026-12-06');
  const lastServiceDate = parseIsoDateUtc(options.lastServiceDateIso, referenceIso);

  const annualKmUsed = Math.max(3000, Math.min(80000, Math.round(options.annualKm)));
  const currentOdometerKm = Math.max(0, Math.round(options.currentOdometerKm));

  const intervalKm = Math.max(5000, vehicle.serviceSchedule.intervalKm);
  const intervalMonths = Math.max(6, vehicle.serviceSchedule.intervalMonths);
  const majorKm = Math.max(intervalKm, vehicle.serviceSchedule.majorServiceKm);

  const inferredLastOdo =
    typeof options.lastServiceOdometerKm === 'number'
      ? Math.max(0, Math.min(currentOdometerKm, Math.round(options.lastServiceOdometerKm)))
      : Math.floor(currentOdometerKm / intervalKm) * intervalKm;

  const planMaxKm = parseServicePlanMaxKm(vehicle.servicePlan);
  const planYears = vehicle.ownershipCosts.servicePlanYears;
  const kmPerDay = annualKmUsed / 365.25;
  const msPerDay = 86400000;

  const upcomingCycles: ServiceReminderItem[] = [];

  for (let cycle = 1; cycle <= 3; cycle++) {
    const dueOdometerKm = inferredLastOdo + intervalKm * cycle;
    const kmUntilDue = dueOdometerKm - currentOdometerKm;

    // Date when mileage threshold is reached from current odometer
    const daysToKmDue = Math.round(kmUntilDue / Math.max(1, kmPerDay));
    const kmDueDate = new Date(referenceDate.getTime() + daysToKmDue * msPerDay);

    // Date when time interval is reached from last service date
    const timeDueDate = new Date(lastServiceDate.getTime());
    timeDueDate.setUTCMonth(timeDueDate.getUTCMonth() + intervalMonths * cycle);

    const limitingFactor: 'mileage' | 'time' =
      kmDueDate.getTime() <= timeDueDate.getTime() ? 'mileage' : 'time';
    const effectiveDueDate =
      limitingFactor === 'mileage' ? kmDueDate : timeDueDate;

    const daysFromReference = Math.round(
      (effectiveDueDate.getTime() - referenceDate.getTime()) / msPerDay
    );

    const isMajor = dueOdometerKm > 0 && dueOdometerKm % majorKm === 0;
    const isStandard = !isMajor && dueOdometerKm > 0 && dueOdometerKm % (intervalKm * 2) === 0;
    const serviceType: ServiceReminderItem['serviceType'] = isMajor
      ? 'Major'
      : isStandard
      ? 'Standard'
      : 'Minor';

    const matchedMilestone =
      vehicle.serviceSchedule.milestones.find(
        (m) => m.serviceType === serviceType
      ) ?? vehicle.serviceSchedule.milestones[0];

    const vehicleAgeYearsAtDue = Math.max(
      0,
      effectiveDueDate.getUTCFullYear() - vehicle.year
    );
    const coveredByServicePlan =
      planYears > 0 &&
      planMaxKm > 0 &&
      dueOdometerKm <= planMaxKm &&
      vehicleAgeYearsAtDue < planYears;

    upcomingCycles.push({
      cycleNumber: cycle,
      serviceType,
      dueDateIso: toIsoDateString(effectiveDueDate),
      dueDateFormatted: formatUtcDateShort(effectiveDueDate),
      dueOdometerKm,
      daysFromReference,
      kmRemaining: kmUntilDue,
      limitingFactor,
      coveredByServicePlan,
      estimatedCostZar: coveredByServicePlan
        ? 0
        : matchedMilestone?.estimatedOutOfPlanZar ??
          vehicle.ownershipCosts.postPlanAnnualServiceAvgZar,
      tasksSummary:
        matchedMilestone?.tasksSummary ??
        vehicle.serviceSchedule.intervalSummary,
    });
  }

  const nextService = upcomingCycles[0];
  let urgency: ServiceReminderSchedule['urgency'] = 'scheduled';
  let urgencyLabel = 'Scheduled';
  if (nextService.daysFromReference <= 0 || nextService.kmRemaining <= 0) {
    urgency = 'overdue';
    urgencyLabel = 'Due Now / Overdue';
  } else if (nextService.daysFromReference <= 45 || nextService.kmRemaining <= 1500) {
    urgency = 'due-soon';
    urgencyLabel = 'Due Soon';
  } else if (nextService.daysFromReference <= 120 || nextService.kmRemaining <= 4000) {
    urgency = 'upcoming';
    urgencyLabel = 'Upcoming Window';
  }

  return {
    annualKmUsed,
    currentOdometerKm,
    lastServiceDateIso: toIsoDateString(lastServiceDate),
    lastServiceOdometerKm: inferredLastOdo,
    urgency,
    urgencyLabel,
    nextService,
    upcomingCycles,
  };
}

export function buildServiceReminderIcs(
  vehicle: VehicleListing,
  nextItem: ServiceReminderItem
): string {
  const dateCompact = nextItem.dueDateIso.replace(/-/g, '');
  const uid = `autospec-${vehicle.id}-${nextItem.dueOdometerKm}@autospec.co.za`;
  const summary = `${vehicle.brand} ${vehicle.model} ${nextItem.serviceType} Service (${nextItem.dueOdometerKm.toLocaleString()} km)`;
  const description = [
    `AutoSpec SA Service Reminder for ${vehicle.year} ${vehicle.brand} ${vehicle.model}.`,
    `Target Odometer: ${nextItem.dueOdometerKm.toLocaleString()} km`,
    `Trigger: ${nextItem.limitingFactor === 'mileage' ? 'Mileage limit reached first' : 'Time interval reached first'}`,
    `Tasks: ${nextItem.tasksSummary}`,
    `Coverage: ${nextItem.coveredByServicePlan ? 'Covered by Active SA Service Plan' : `Est. Out-of-Plan ${formatZar(nextItem.estimatedCostZar)}`}`,
  ]
    .join('\\n')
    .replace(/,/g, '\\,');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AutoSpec SA//Service Reminder//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dateCompact}T080000Z`,
    `DTSTART;VALUE=DATE:${dateCompact}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export const WILLINGNESS_TO_SELL_META: Record<
  WillingnessToSellStatus,
  { label: string; shortLabel: string; description: string }
> = {
  'not-for-sale': {
    label: 'Keeper - Not For Sale',
    shortLabel: 'Not For Sale',
    description: 'Holding long-term; tracking live SA trade/retail valuation only.',
  },
  'open-to-offers': {
    label: 'Open to Qualified Offers',
    shortLabel: 'Open to Offers',
    description: 'Not actively advertised, but willing to consider serious buyer offers.',
  },
  'actively-selling': {
    label: 'Actively Selling',
    shortLabel: 'For Sale',
    description: 'Ready to sell now with target asking price and inspection notes.',
  },
};

export interface OwnedCarValuationResult {
  referenceNewPriceZar: number;
  liveResaleValueZar: number;
  suggestedAskingZar: number;
  retentionVsNewPct: number;
  equityDeltaZar: number;
  equityDeltaPct: number;
  ageYears: number;
  avgAnnualKm: number;
  mileageAssessment: 'Low Mileage Premium' | 'Average SA Mileage' | 'High Mileage Deduction';
  activeRecallCount: number;
}

export function calculateOwnedCarValuation(
  owned: OwnedGarageCar,
  vehicle: VehicleListing,
  currentYear: number = 2026
): OwnedCarValuationResult {
  const trim = owned.trimId
    ? vehicle.trims.find((t) => t.id === owned.trimId)
    : undefined;
  const referenceNewPriceZar = trim
    ? trim.specialPriceZar ?? trim.priceZar
    : getEffectivePrice(vehicle);

  const rawAge = Math.max(0, currentYear - owned.modelYear);
  const effectiveAgeYears = rawAge === 0 ? 0.5 : Math.min(18, rawAge);
  const ageYears = rawAge;

  const base3Yr = Math.max(40, Math.min(98, vehicle.resaleRetention3YrPct)) / 100;
  const threeYearLoss = 1 - base3Yr;
  const shapeExponent = Math.pow(effectiveAgeYears / 3, 0.85);
  const rawRetention = Math.max(0.24, 1 - threeYearLoss * shapeExponent);

  const conditionMult: Record<OwnedGarageCar['condition'], number> = {
    concours: 1.05,
    excellent: 1.02,
    good: 1.0,
    fair: 0.88,
  };
  const serviceMult: Record<OwnedGarageCar['serviceHistory'], number> = {
    'full-agent': 1.03,
    specialist: 1.0,
    partial: 0.88,
  };

  const avgAnnualKm = Math.round(
    Math.max(0, owned.currentMileageKm) / Math.max(1, effectiveAgeYears)
  );
  const kmDeltaPerYear = avgAnnualKm - 18000;
  const kmFactor = Math.max(
    -0.22,
    Math.min(0.08, -(kmDeltaPerYear / 10000) * 0.025 * Math.min(2.5, Math.max(0.6, effectiveAgeYears / 3)))
  );

  const adjustedRetention = Math.min(
    1.04,
    Math.max(
      0.2,
      rawRetention * conditionMult[owned.condition] * serviceMult[owned.serviceHistory] +
        kmFactor
    )
  );

  const liveResaleValueZar =
    Math.round((referenceNewPriceZar * adjustedRetention) / 500) * 500;
  const suggestedAskingZar =
    Math.round((liveResaleValueZar * 1.035) / 1000) * 1000;
  const retentionVsNewPct = Number((adjustedRetention * 100).toFixed(1));
  const purchaseBase = Math.max(10000, owned.purchasePriceZar);
  const equityDeltaZar = liveResaleValueZar - owned.purchasePriceZar;
  const equityDeltaPct = Number(
    (((liveResaleValueZar - purchaseBase) / purchaseBase) * 100).toFixed(1)
  );

  let mileageAssessment: OwnedCarValuationResult['mileageAssessment'] =
    'Average SA Mileage';
  if (avgAnnualKm <= 13000) {
    mileageAssessment = 'Low Mileage Premium';
  } else if (avgAnnualKm >= 23000) {
    mileageAssessment = 'High Mileage Deduction';
  }

  return {
    referenceNewPriceZar,
    liveResaleValueZar,
    suggestedAskingZar,
    retentionVsNewPct,
    equityDeltaZar,
    equityDeltaPct,
    ageYears,
    avgAnnualKm,
    mileageAssessment,
    activeRecallCount: getActiveRecalls(vehicle).length,
  };
}

export interface MyGarageEntrySummary {
  owned: OwnedGarageCar;
  vehicle: VehicleListing;
  trimName: string;
  valuation: OwnedCarValuationResult;
}

export interface MyGarageSummary {
  totalVehicles: number;
  totalLiveResaleValueZar: number;
  totalPurchaseCostZar: number;
  totalEquityDeltaZar: number;
  openToOffersCount: number;
  activelySellingCount: number;
  totalListedAskingZar: number;
  entries: MyGarageEntrySummary[];
}

export function summarizeMyGarage(
  ownedCars: OwnedGarageCar[],
  vehicles: VehicleListing[],
  currentYear: number = 2026
): MyGarageSummary {
  let totalLiveResaleValueZar = 0;
  let totalPurchaseCostZar = 0;
  let openToOffersCount = 0;
  let activelySellingCount = 0;
  let totalListedAskingZar = 0;
  const entries: MyGarageEntrySummary[] = [];

  for (const owned of ownedCars) {
    const vehicle = vehicles.find((v) => v.id === owned.vehicleId);
    if (!vehicle) continue;
    const trim = owned.trimId
      ? vehicle.trims.find((t) => t.id === owned.trimId)
      : vehicle.trims[0];
    const valuation = calculateOwnedCarValuation(owned, vehicle, currentYear);

    totalLiveResaleValueZar += valuation.liveResaleValueZar;
    totalPurchaseCostZar += owned.purchasePriceZar;

    if (owned.willingnessToSell === 'open-to-offers') {
      openToOffersCount++;
      totalListedAskingZar += owned.askingPriceZar ?? valuation.suggestedAskingZar;
    } else if (owned.willingnessToSell === 'actively-selling') {
      activelySellingCount++;
      totalListedAskingZar += owned.askingPriceZar ?? valuation.suggestedAskingZar;
    }

    entries.push({
      owned,
      vehicle,
      trimName: trim?.name ?? vehicle.model,
      valuation,
    });
  }

  return {
    totalVehicles: entries.length,
    totalLiveResaleValueZar,
    totalPurchaseCostZar,
    totalEquityDeltaZar: totalLiveResaleValueZar - totalPurchaseCostZar,
    openToOffersCount,
    activelySellingCount,
    totalListedAskingZar,
    entries,
  };
}

export function buildOwnedCarSellSummary(
  owned: OwnedGarageCar,
  vehicle: VehicleListing,
  valuation: OwnedCarValuationResult
): string {
  const trim = owned.trimId
    ? vehicle.trims.find((t) => t.id === owned.trimId)
    : vehicle.trims[0];
  const sellLabel = WILLINGNESS_TO_SELL_META[owned.willingnessToSell].label;
  const asking = owned.askingPriceZar ?? valuation.suggestedAskingZar;
  const lines = [
    `${owned.modelYear} ${vehicle.brand} ${vehicle.model}${trim ? ` - ${trim.name}` : ''}`,
    `Status: ${sellLabel}${owned.willingnessToSell !== 'not-for-sale' ? ` · Target: ${formatZar(asking)}` : ''}`,
    `Odometer: ${owned.currentMileageKm.toLocaleString()} km (${owned.condition}, ${owned.serviceHistory} history)`,
    `Live SA Est. Resale Value: ${formatZar(valuation.liveResaleValueZar)} (${valuation.retentionVsNewPct}% of new)`,
    `Key Specs: ${vehicle.powerKw} kW / ${vehicle.torqueNm} Nm · ${formatPowertrainLabel(vehicle)} · ${formatEfficiency(vehicle)}`,
  ];
  if (owned.sellNotes && owned.sellNotes.trim()) {
    lines.push(`Seller Note: ${owned.sellNotes.trim()}`);
  }
  return lines.join('\n');
}

export interface SaLicenceFeeResult {
  annualFeeZar: number;
  baseWeightFeeZar: number;
  rtmcAdminFeeZar: number;
  tareBracketLabel: string;
  provinceApplied: SaProvince;
  note: string;
}

export function calculateSaLicenceFee(
  vehicle: VehicleListing,
  province: SaProvince = 'Gauteng'
): SaLicenceFeeResult {
  const tareKg = Math.max(150, Math.round(vehicle.performance.kerbWeightKg ?? 1450));
  const rtmcAdminFeeZar = 72;

  const provinceMult: Record<SaProvince, number> = {
    Gauteng: 1.0,
    'Western Cape': 1.09,
    'KwaZulu-Natal': 1.07,
    'Eastern Cape': 1.04,
    'Other SA': 0.95,
  };

  let baseWeightFeeZar = 336;
  let tareBracketLabel = 'Motorcycle (Flat Class)';

  if (vehicle.category !== 'motorbike') {
    if (tareKg <= 1000) {
      baseWeightFeeZar = 456;
      tareBracketLabel = '≤ 1 000 kg Tare';
    } else if (tareKg <= 1250) {
      baseWeightFeeZar = 564;
      tareBracketLabel = '1 001 - 1 250 kg Tare';
    } else if (tareKg <= 1500) {
      baseWeightFeeZar = 672;
      tareBracketLabel = '1 251 - 1 500 kg Tare';
    } else if (tareKg <= 1750) {
      baseWeightFeeZar = 828;
      tareBracketLabel = '1 501 - 1 750 kg Tare';
    } else if (tareKg <= 2000) {
      baseWeightFeeZar = 996;
      tareBracketLabel = '1 751 - 2 000 kg Tare';
    } else if (tareKg <= 2250) {
      baseWeightFeeZar = 1188;
      tareBracketLabel = '2 001 - 2 250 kg Tare';
    } else if (tareKg <= 2500) {
      baseWeightFeeZar = 1380;
      tareBracketLabel = '2 251 - 2 500 kg Tare';
    } else {
      baseWeightFeeZar = 1596;
      tareBracketLabel = '> 2 500 kg Tare';
    }
  }

  const adjustedBase = Math.round(baseWeightFeeZar * provinceMult[province]);
  const annualFeeZar = adjustedBase + rtmcAdminFeeZar;

  return {
    annualFeeZar,
    baseWeightFeeZar: adjustedBase,
    rtmcAdminFeeZar,
    tareBracketLabel,
    provinceApplied: province,
    note: `Annual NaTIS ${province} motor vehicle licence disk fee based on ${tareKg.toLocaleString()} kg tare mass incl. R${rtmcAdminFeeZar} RTMC transaction fee.`,
  };
}

export interface EhailingViabilityResult {
  eligible: boolean;
  viabilityTier: 'Highly Viable' | 'Marginal (Luxury / High Capex)' | 'Ineligible';
  eligiblePlatforms: string[];
  disqualificationReason?: string;
  runningCostPerKmZar: number;
  estimatedWeeklyFuelAndTyreZar: number;
  estimatedWeeklyFinanceZar: number;
  estimatedWeeklyNetBeforeTaxZar: number;
  verdictSummary: string;
}

export function evaluateEhailingViability(vehicle: VehicleListing): EhailingViabilityResult {
  const price = getEffectivePrice(vehicle);
  const doors = vehicle.saComplianceMeta?.doors ?? (vehicle.category === 'motorbike' ? 0 : 5);
  const seats = vehicle.saComplianceMeta?.seats ?? (vehicle.category === 'motorbike' ? 2 : 5);

  // Compute running energy/fuel + tyres per km in SA
  let energyCostPerKm = 0;
  if (vehicle.powertrainType === 'EV') {
    energyCostPerKm = ((vehicle.energyConsumptionKwh100km ?? 16.0) / 100) * 3.8;
  } else if (vehicle.powertrainType === 'PHEV') {
    energyCostPerKm = (((vehicle.energyConsumptionKwh100km ?? 21.0) * 0.55) / 100) * 3.8 + ((6.8 * 0.45) / 100) * 22.8;
  } else {
    const fuelRate = vehicle.fuelType === 'Diesel' ? 21.4 : 22.8;
    energyCostPerKm = ((vehicle.fuelEconomyL100km ?? 7.5) / 100) * fuelRate;
  }
  const tyrePerKm = vehicle.stockTyres.replacementSetZar / Math.max(8000, vehicle.stockTyres.expectedLifeKm);
  const servicePerKm = vehicle.ownershipCosts.postPlanAnnualServiceAvgZar / 18000;
  const runningCostPerKmZar = Number((energyCostPerKm + tyrePerKm + servicePerKm).toFixed(2));

  const weeklyKm = 1150;
  const estimatedWeeklyFuelAndTyreZar = Math.round(runningCostPerKmZar * weeklyKm);
  const finance = calculateVehicleFinance({
    vehiclePriceZar: price,
    depositZar: Math.round(price * 0.1),
    tradeInZar: 0,
    balloonPct: 0,
    termMonths: 60,
    interestRatePct: 12.25,
  });
  const estimatedWeeklyFinanceZar = Math.round((finance.monthlyInstalmentInclAdminZar * 12) / 52);

  if (vehicle.category === 'motorbike') {
    return {
      eligible: false,
      viabilityTier: 'Ineligible',
      eligiblePlatforms: [],
      disqualificationReason: '2-wheel motorbikes are ineligible for SA passenger ride-hailing (Uber/Bolt). Parcel & Uber Eats scooter delivery only.',
      runningCostPerKmZar,
      estimatedWeeklyFuelAndTyreZar,
      estimatedWeeklyFinanceZar,
      estimatedWeeklyNetBeforeTaxZar: 0,
      verdictSummary: 'Not eligible for passenger e-hailing in South Africa.',
    };
  }

  if (doors < 4 || seats < 4) {
    return {
      eligible: false,
      viabilityTier: 'Ineligible',
      eligiblePlatforms: [],
      disqualificationReason: `Requires 4+ independent passenger doors and 4+ passenger seats (model has ${doors} doors / ${seats} seats).`,
      runningCostPerKmZar,
      estimatedWeeklyFuelAndTyreZar,
      estimatedWeeklyFinanceZar,
      estimatedWeeklyNetBeforeTaxZar: 0,
      verdictSummary: '2-door coupe fails SA Uber, Bolt, and inDrive 4-door inspection requirements.',
    };
  }

  if (vehicle.bodyStyle === 'Bakkie 4x4') {
    return {
      eligible: false,
      viabilityTier: 'Ineligible',
      eligiblePlatforms: [],
      disqualificationReason: 'Double-cab bakkies do not qualify for standard SA Uber/Bolt passenger tiers (commercial courier/safari shuttle only).',
      runningCostPerKmZar,
      estimatedWeeklyFuelAndTyreZar,
      estimatedWeeklyFinanceZar,
      estimatedWeeklyNetBeforeTaxZar: 0,
      verdictSummary: 'Excluded from standard SA passenger e-hailing categories; better suited to commercial fleet or tourism.',
    };
  }

  const eligiblePlatforms: string[] = [];
  let weeklyNetFaresZar = 7200; // realistic SA post-commission weekly revenue (Uber Go/X)

  if (price <= 340000 && (vehicle.engineCapacityCc ?? 0) <= 1400) {
    eligiblePlatforms.push('Uber Go', 'Bolt Economy / Standard', 'inDrive');
    weeklyNetFaresZar = 6900;
  } else if (vehicle.powertrainType === 'EV') {
    eligiblePlatforms.push('Uber Comfort', 'Uber Green / EV Pilot', 'Bolt Comfort');
    weeklyNetFaresZar = 8600;
  } else if (price >= 1400000 && (vehicle.bodyStyle === 'SUV / Crossover' || vehicle.bodyStyle === 'Executive Sedan')) {
    eligiblePlatforms.push('Uber Black', 'Uber Comfort', 'Bolt Executive');
    weeklyNetFaresZar = 10400;
  } else if (vehicle.bodyStyle === 'SUV / Crossover') {
    eligiblePlatforms.push('Uber X', 'Uber Comfort', 'Bolt Comfort', 'inDrive');
    weeklyNetFaresZar = 8200;
  } else {
    eligiblePlatforms.push('Uber X', 'Uber Comfort', 'Bolt', 'inDrive');
    weeklyNetFaresZar = 7600;
  }

  const commercialInsWeeklyZar = Math.round((vehicle.ownershipCosts.annualInsuranceEstZar * 1.35) / 52);
  const estimatedWeeklyNetBeforeTaxZar = Math.round(
    weeklyNetFaresZar - estimatedWeeklyFuelAndTyreZar - estimatedWeeklyFinanceZar - commercialInsWeeklyZar
  );

  const isHighlyViable =
    !vehicle.modifiedBuild &&
    price <= 880000 &&
    runningCostPerKmZar <= 2.35 &&
    estimatedWeeklyNetBeforeTaxZar >= 1200;

  return {
    eligible: true,
    viabilityTier: isHighlyViable ? 'Highly Viable' : 'Marginal (Luxury / High Capex)',
    eligiblePlatforms,
    runningCostPerKmZar,
    estimatedWeeklyFuelAndTyreZar,
    estimatedWeeklyFinanceZar,
    estimatedWeeklyNetBeforeTaxZar,
    verdictSummary: isHighlyViable
      ? `Strong SA e-hailing unit economics (~R${runningCostPerKmZar.toFixed(2)}/km running cost, ~${formatZar(estimatedWeeklyNetBeforeTaxZar)}/wk net est. after finance & fuel).`
      : vehicle.modifiedBuild
      ? 'Modified Stage 2 tune and voided factory warranty reduce commercial ride-hailing viability despite 5 doors.'
      : `Eligible for ${eligiblePlatforms[0]}, but high purchase finance & depreciation make full-time e-hailing ROI marginal (~${formatZar(estimatedWeeklyNetBeforeTaxZar)}/wk).`,
  };
}

export interface ProfileInsuranceEstimate {
  monthlyZar: number;
  annualZar: number;
  excessZar: number;
  riskRatingLabel: 'Low Risk' | 'Standard Risk' | 'Elevated Risk' | 'High Theft / Performance';
  theftRiskTier: 'Low' | 'Moderate' | 'High' | 'Very High';
  factorNotes: string[];
}

export function calculateProfileInsuranceEstimate(
  vehicle: VehicleListing,
  profile: DriverOnboardingProfile
): ProfileInsuranceEstimate {
  const price = getEffectivePrice(vehicle);
  const ageBand: DriverAgeBand = profile.driverAgeBand ?? '35-54';
  const province: SaProvince = profile.province ?? 'Gauteng';
  const ncbYears = profile.noClaimBonusYears ?? 3;
  const parking: ParkingSecurityTier = profile.parkingSecurity ?? 'locked-garage-tracker';
  const excessTier: InsuranceExcessTier = profile.excessTier ?? 'standard';
  const theftRiskTier = vehicle.saComplianceMeta?.theftRiskTier ?? 'Moderate';

  // Baseline SA comprehensive insurance rate (~3.8%-5.6% of sum insured/yr depending on value & class)
  const baseRate =
    price <= 350000
      ? 0.056
      : price <= 750000
      ? 0.044
      : price <= 1500000
      ? 0.039
      : 0.034;

  const theftMult: Record<'Low' | 'Moderate' | 'High' | 'Very High', number> = {
    Low: 0.88,
    Moderate: 1.0,
    High: 1.15,
    'Very High': 1.28,
  };

  const ageMult: Record<DriverAgeBand, number> = {
    '18-24': 1.42,
    '25-34': 1.14,
    '35-54': 0.94,
    '55+': 0.86,
  };

  const provinceMult: Record<SaProvince, number> = {
    Gauteng: 1.14,
    'KwaZulu-Natal': 1.08,
    'Western Cape': 0.96,
    'Eastern Cape': 0.94,
    'Other SA': 0.9,
  };

  const ncbMult: Record<0 | 1 | 3 | 5, number> = {
    0: 1.18,
    1: 1.05,
    3: 0.94,
    5: 0.82,
  };

  const parkingMult: Record<ParkingSecurityTier, number> = {
    'locked-garage-tracker': 0.9,
    'complex-gated': 1.0,
    'street-open': 1.22,
  };

  const excessMult: Record<InsuranceExcessTier, number> = {
    standard: 1.0,
    'low-zero': 1.16,
    'high-excess': 0.86,
  };

  const perfMult =
    vehicle.category === 'motorbike'
      ? 1.22
      : vehicle.powerKw >= 300
      ? 1.24
      : vehicle.powerKw >= 190
      ? 1.12
      : 1.0;

  const modifiedMult = vehicle.modifiedBuild ? 1.18 : 1.0;

  const rawAnnual =
    price *
    baseRate *
    theftMult[theftRiskTier] *
    ageMult[ageBand] *
    provinceMult[province] *
    ncbMult[ncbYears] *
    parkingMult[parking] *
    excessMult[excessTier] *
    perfMult *
    modifiedMult;

  const annualZar = Math.max(9600, Math.round(rawAnnual / 120) * 120);
  const monthlyZar = Math.round(annualZar / 12);

  const baseExcess = Math.min(25000, Math.max(3500, Math.round((price * 0.008) / 500) * 500));
  const excessZar =
    excessTier === 'low-zero'
      ? 1500
      : excessTier === 'high-excess'
      ? Math.round(baseExcess * 1.9)
      : baseExcess;

  const combinedFactor =
    theftMult[theftRiskTier] * ageMult[ageBand] * provinceMult[province] * perfMult;

  const riskRatingLabel: ProfileInsuranceEstimate['riskRatingLabel'] =
    combinedFactor >= 1.45
      ? 'High Theft / Performance'
      : combinedFactor >= 1.15
      ? 'Elevated Risk'
      : combinedFactor <= 0.88
      ? 'Low Risk'
      : 'Standard Risk';

  const factorNotes: string[] = [
    `Driver ${ageBand} yrs · ${ncbYears} yr No-Claim Bonus`,
    `${province} regional underwriting · Theft tier: ${theftRiskTier}`,
    parking === 'locked-garage-tracker'
      ? 'Locked garage + GPS tracker discount (-10%)'
      : parking === 'street-open'
      ? 'Open street parking loading (+22%)'
      : 'Gated complex security standard',
  ];
  if (vehicle.powerKw >= 190) {
    factorNotes.push(`High-output performance loading (${vehicle.powerKw} kW)`);
  }
  if (vehicle.modifiedBuild) {
    factorNotes.push('Declared Stage 2 aftermarket modifications loading (+18%)');
  }

  return {
    monthlyZar,
    annualZar,
    excessZar,
    riskRatingLabel,
    theftRiskTier,
    factorNotes,
  };
}

export function getSharedPlatformRecalls(
  vehicle: VehicleListing,
  allVehicles: VehicleListing[]
): SharedPlatformRecall[] {
  const result: SharedPlatformRecall[] = [...(vehicle.sharedPlatformRecalls ?? [])];
  const seenIds = new Set(result.map((r) => r.campaignId));

  const siblings = getSharedPlatformDirectoryMatches(vehicle, allVehicles);
  for (const sib of siblings) {
    for (const rec of sib.recalls) {
      if (!seenIds.has(rec.campaignId)) {
        seenIds.add(rec.campaignId);
        result.push({
          campaignId: rec.campaignId,
          platformCode: sib.platformInfo.platformCode,
          affectedSiblings: [`${sib.brand} ${sib.model}`],
          date: rec.date,
          component: `${rec.component} (Sibling: ${sib.brand} ${sib.model})`,
          summary: rec.summary,
          remedy: rec.remedy,
          severity: rec.severity,
          status: rec.status,
        });
      }
    }
  }

  return result;
}

export function getNurburgringWeatherScenarios(
  nurburgring: NurburgringData
): NurburgringWeatherScenario[] {
  const baseSec = nurburgring.lapTimeSec;
  const condLower = nurburgring.weather.condition.toLowerCase();
  const recordedIcon: NurburgringWeatherScenario['iconType'] = condLower.includes('rain')
    ? 'rain'
    : condLower.includes('overcast') || condLower.includes('cloud')
    ? 'overcast'
    : condLower.includes('crisp') || condLower.includes('autumn')
    ? 'partly-cloudy'
    : 'sunny';

  const recordedSurface: NurburgringWeatherScenario['surfaceGrip'] =
    nurburgring.weather.surfaceGrip === 'Cold Dry'
      ? 'Cold Dry'
      : nurburgring.weather.surfaceGrip === 'Damp Patches'
      ? 'Damp Patches'
      : 'Dry';

  const sunnySec = Number((baseSec + (recordedIcon === 'sunny' ? 0 : 1.4)).toFixed(2));
  const overcastSec = Number((baseSec + 3.2).toFixed(2));
  const rainSec = Number((baseSec + 42.5).toFixed(2));

  return [
    {
      id: 'recorded',
      label: 'Recorded Lap',
      iconType: recordedIcon,
      conditionTitle: nurburgring.weather.condition,
      ambientTempC: nurburgring.weather.ambientTempC,
      trackTempC: nurburgring.weather.trackTempC,
      windKmh: nurburgring.weather.windKmh,
      humidityPct: nurburgring.weather.humidityPct,
      surfaceGrip: recordedSurface,
      estimatedLapTimeSec: baseSec,
      estimatedLapTimeLabel: nurburgring.lapTime,
      deltaLabel: 'Official Benchmark',
      contextNote: `Actual conditions recorded during ${nurburgring.driver}'s ${nurburgring.year} official lap on ${nurburgring.weather.tyreCompound}.`,
      isRecordedBenchmark: true,
    },
    {
      id: 'sunny',
      label: 'Sunny (Warm)',
      iconType: 'sunny',
      conditionTitle: 'Clear Summer Sun',
      ambientTempC: 24,
      trackTempC: 34,
      windKmh: 6,
      humidityPct: 41,
      surfaceGrip: 'Dry',
      estimatedLapTimeSec: sunnySec,
      estimatedLapTimeLabel:
        recordedIcon === 'sunny' ? nurburgring.lapTime : formatSectorSplit(sunnySec),
      deltaLabel:
        recordedIcon === 'sunny' ? 'Official Match (0.0s)' : `+${(sunnySec - baseSec).toFixed(1)}s warm air`,
      contextNote:
        'Peak asphalt heat rapidly brings semi-slick shoulders up to 85°C+, though warmer 24°C ambient air slightly trims turbo intake density on Döttinger Höhe.',
      isRecordedBenchmark: false,
    },
    {
      id: 'overcast',
      label: 'Overcast',
      iconType: 'overcast',
      conditionTitle: 'Cool Eifel Overcast',
      ambientTempC: 12,
      trackTempC: 16,
      windKmh: 16,
      humidityPct: 74,
      surfaceGrip: 'Cold Dry',
      estimatedLapTimeSec: overcastSec,
      estimatedLapTimeLabel: formatSectorSplit(overcastSec),
      deltaLabel: '+3.2s cool tarmac',
      contextNote:
        'Dense cloud cover keeps Hatzenbach and shaded Hohe Acht corners cooler (~16°C tarmac), demanding extra Sector 1 warm-up before pushing full lateral G.',
      isRecordedBenchmark: false,
    },
    {
      id: 'rain',
      label: 'Rain (Wet)',
      iconType: 'rain',
      conditionTitle: 'Eifel Rain & Standing Water',
      ambientTempC: 10,
      trackTempC: 11,
      windKmh: 24,
      humidityPct: 94,
      surfaceGrip: 'Wet / Standing Water',
      estimatedLapTimeSec: rainSec,
      estimatedLapTimeLabel: formatSectorSplit(rainSec),
      deltaLabel: '+42.5s wet penalty',
      contextNote:
        'Typical Nürburgring rain delta (~8-10% slower): standing water puddles at Fuchsröhre compression and slick painted kerbs require rain-line braking and higher traction control.',
      isRecordedBenchmark: false,
    },
  ];
}

export function getTrimTyreComparisonProfile(
  vehicle: VehicleListing,
  trimId?: string
): TrimTyreComparisonProfile {
  const profiles = vehicle.trimTyreProfiles ?? [];
  if (profiles.length > 0) {
    const matched = trimId ? profiles.find((p) => p.trimId === trimId) : undefined;
    if (matched) return matched;
    return profiles[0];
  }

  const fallbackSetup: TyreSetupConfiguration =
    vehicle.stockTyres.setupType ??
    (vehicle.category === 'motorbike'
      ? 'Staggered Moto (Front / Rear Pair)'
      : vehicle.stockTyres.isStaggered
      ? 'Staggered (Wider Rear)'
      : 'Square (Same Front & Rear)');

  return {
    trimId: trimId ?? vehicle.trims[0]?.id ?? vehicle.id,
    setupType: fallbackSetup,
    isStaggered: fallbackSetup !== 'Square (Same Front & Rear)',
    setupExplanation:
      fallbackSetup === 'Square (Same Front & Rear)'
        ? 'Symmetric (square) fitment uses matching front and rear tyre sizes for balanced 4-corner rotation.'
        : 'Staggered fitment pairs narrower front steering rubber with a wider rear contact patch.',
    options: [
      {
        id: `${vehicle.id}-std-fallback`,
        tier: 'Standard OEM',
        brand: vehicle.stockTyres.brandAndModel.split(' ')[0] || 'OEM',
        model: vehicle.stockTyres.brandAndModel,
        categoryLabel: 'Factory OEM Specification',
        setupType: fallbackSetup,
        frontSize: vehicle.stockTyres.sizeSummary,
        rearSize: vehicle.stockTyres.sizeSummary,
        performanceScore: vehicle.stockTyres.performanceScore ?? 8.2,
        performanceSummary: `${(vehicle.stockTyres.performanceScore ?? 8.2).toFixed(1)}/10 · Factory calibrated grip`,
        durabilityScore: vehicle.stockTyres.durabilityScore ?? 7.8,
        expectedLifeKm: vehicle.stockTyres.expectedLifeKm,
        durabilitySummary: `${vehicle.stockTyres.expectedLifeKm.toLocaleString()} km est. tread life`,
        avgReplacementSet4Zar: vehicle.stockTyres.replacementSetZar,
        saAvailabilityNote: 'Available through SA franchised dealerships',
      },
    ],
  };
}

export interface TyreMetricsBreakdown {
  setupClassification: 'Staggered' | 'Symmetric';
  setupLabel: string;
  rotationEligible: boolean;
  rotationGuidance: string;
  performanceScore: number;
  performanceTier: string;
  dryGripScore: number;
  wetBrakingScore: number;
  durabilityScore: number;
  durabilityTier: string;
  expectedLifeKm: number;
  avgReplacementSet4Zar: number;
  avgSingleTyreZar: number;
  costPer1000KmZar: number;
}

export function computeTyreMetricsBreakdown(
  option: Pick<
    TrimTyreOption,
    | 'categoryLabel'
    | 'performanceScore'
    | 'durabilityScore'
    | 'expectedLifeKm'
    | 'avgReplacementSet4Zar'
  >,
  isStaggered: boolean,
  isMotorbike = false
): TyreMetricsBreakdown {
  const perf = Math.min(10, Math.max(1, option.performanceScore));
  const dur = Math.min(10, Math.max(1, option.durabilityScore));
  const catLower = option.categoryLabel.toLowerCase();

  const isSemiSlick =
    catLower.includes('semi-slick') ||
    catLower.includes('track') ||
    catLower.includes('hypersport') ||
    catLower.includes('race');
  const isAllTerrain =
    catLower.includes('all-terrain') ||
    catLower.includes('rugged') ||
    catLower.includes('mud') ||
    catLower.includes('adventure');

  const dryGripScore = Number(
    Math.min(10, perf + (isSemiSlick ? 0.2 : isAllTerrain ? -0.3 : 0.1)).toFixed(1)
  );
  const wetBrakingScore = Number(
    Math.min(
      10,
      Math.max(4.5, perf - (isSemiSlick ? 1.4 : isAllTerrain ? 0.6 : 0.2))
    ).toFixed(1)
  );

  const performanceTier =
    perf >= 9.3
      ? 'Track / UUHP'
      : perf >= 8.5
      ? 'Max Performance'
      : perf >= 7.7
      ? 'Sport Touring / AT'
      : 'Everyday Efficiency';

  const durabilityTier =
    dur >= 8.8
      ? 'Heavy-Duty Long Life'
      : dur >= 7.6
      ? 'High Durability'
      : dur >= 6.0
      ? 'Balanced Daily Wear'
      : 'Soft Track Compound';

  const safeLifeKm = Math.max(1000, option.expectedLifeKm);
  const costPer1000KmZar = Math.round((option.avgReplacementSet4Zar / safeLifeKm) * 1000);
  const tyreCount = isMotorbike ? 2 : 4;
  const avgSingleTyreZar = Math.round(option.avgReplacementSet4Zar / tyreCount);

  return {
    setupClassification: isStaggered ? 'Staggered' : 'Symmetric',
    setupLabel: isMotorbike
      ? 'Staggered (Moto Front / Rear Pair)'
      : isStaggered
      ? 'Staggered (Wider Rear Axle)'
      : 'Symmetric (Identical Front & Rear)',
    rotationEligible: !isStaggered && !isMotorbike,
    rotationGuidance: isMotorbike
      ? 'Motorcycle front/rear profiles are non-interchangeable; monitor rear centre wear.'
      : isStaggered
      ? 'Front-to-rear rotation not supported - wider rear contact patch wears independently.'
      : '4-corner front-to-rear rotation every 10 000 km supported to extend tread life.',
    performanceScore: perf,
    performanceTier,
    dryGripScore,
    wetBrakingScore,
    durabilityScore: dur,
    durabilityTier,
    expectedLifeKm: safeLifeKm,
    avgReplacementSet4Zar: option.avgReplacementSet4Zar,
    avgSingleTyreZar,
    costPer1000KmZar,
  };
}

export interface TwoTrimDynoComparison {
  trimAId: string;
  trimAName: string;
  trimAPowerKw: number;
  trimATorqueNm: number;
  trimARedlineRpm: number | null;
  trimBId: string;
  trimBName: string;
  trimBPowerKw: number;
  trimBTorqueNm: number;
  trimBRedlineRpm: number | null;
  powerDeltaKw: number;
  torqueDeltaNm: number;
  redlineDeltaRpm: number | null;
}

export function computeTwoTrimDynoComparison(
  trimA: { id: string; name: string; powerKw: number; torqueNm: number; redlineRpm: number | null },
  trimB: { id: string; name: string; powerKw: number; torqueNm: number; redlineRpm: number | null }
): TwoTrimDynoComparison {
  const redlineDeltaRpm =
    trimA.redlineRpm !== null && trimB.redlineRpm !== null
      ? trimB.redlineRpm - trimA.redlineRpm
      : null;

  return {
    trimAId: trimA.id,
    trimAName: trimA.name,
    trimAPowerKw: trimA.powerKw,
    trimATorqueNm: trimA.torqueNm,
    trimARedlineRpm: trimA.redlineRpm,
    trimBId: trimB.id,
    trimBName: trimB.name,
    trimBPowerKw: trimB.powerKw,
    trimBTorqueNm: trimB.torqueNm,
    trimBRedlineRpm: trimB.redlineRpm,
    powerDeltaKw: Number((trimB.powerKw - trimA.powerKw).toFixed(1)),
    torqueDeltaNm: Number((trimB.torqueNm - trimA.torqueNm).toFixed(1)),
    redlineDeltaRpm,
  };
}







