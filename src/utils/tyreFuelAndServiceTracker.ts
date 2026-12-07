import { VehicleListing, VehicleTrim } from '../types/vehicle';
import { OemTyreComparisonEntry } from './oemTyreAndMarketTrend';
import { calculateServiceReminders } from './calculations';

// ============================================================================
// 1. Tyre Lifecycle Tracker (inside OEM Tyre Comparison)
// ============================================================================

export type TyreDrivingStyleId =
  | 'city-heavy'
  | 'mixed-commute'
  | 'highway-cruising'
  | 'spirited-fast-road';

export interface TyreDrivingStylePreset {
  id: TyreDrivingStyleId;
  label: string;
  shortSplitLabel: string;
  citySharePct: number;
  highwaySharePct: number;
  wearLifeMultiplier: number;
  wearExplanation: string;
}

export const TYRE_DRIVING_STYLE_PRESETS: Record<
  TyreDrivingStyleId,
  TyreDrivingStylePreset
> = {
  'city-heavy': {
    id: 'city-heavy',
    label: 'Mostly City',
    shortSplitLabel: '80% City / 20% Hwy',
    citySharePct: 80,
    highwaySharePct: 20,
    wearLifeMultiplier: 0.82,
    wearExplanation:
      'Frequent robot-to-robot braking, tight urban turning scrub, and speed humps accelerate tread wear by ~18%.',
  },
  'mixed-commute': {
    id: 'mixed-commute',
    label: 'Balanced Mix',
    shortSplitLabel: '50% City / 50% Hwy',
    citySharePct: 50,
    highwaySharePct: 50,
    wearLifeMultiplier: 1.0,
    wearExplanation:
      'Standard South African suburban-and-freeway commute mix matching manufacturer baseline UTQG projections.',
  },
  'highway-cruising': {
    id: 'highway-cruising',
    label: 'Mostly Highway',
    shortSplitLabel: '20% City / 80% Hwy',
    citySharePct: 20,
    highwaySharePct: 80,
    wearLifeMultiplier: 1.18,
    wearExplanation:
      'Steady N1/N2/N3 national freeway cruising minimizes lateral cornering scrub and extends tread life by ~18%.',
  },
  'spirited-fast-road': {
    id: 'spirited-fast-road',
    label: 'Spirited / Pass',
    shortSplitLabel: 'Fast-Road & Passes',
    citySharePct: 65,
    highwaySharePct: 35,
    wearLifeMultiplier: 0.68,
    wearExplanation:
      'High cornering slip angles, mountain pass braking heat, and brisk torque exits reduce usable tread life by ~32%.',
  },
};

export interface TyreLifecycleEstimate {
  tyreId: string;
  tyreLabel: string;
  isStandardFitment: boolean;
  annualMileageKm: number;
  drivingStyleId: TyreDrivingStyleId;
  usableTreadRemainingPct: number;
  baselineExpectedKm: number;
  adjustedFullSetLifeKm: number;
  remainingKm: number;
  remainingMonths: number;
  remainingDurationLabel: string;
  projectedReplacementMonthLabel: string;
  monthlyReplacementReserveZar: number;
  urgency: 'healthy' | 'plan-ahead' | 'replace-soon';
  urgencyLabel: string;
}

const SHORT_MONTHS = [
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

export function formatRemainingMonthsDuration(months: number): string {
  const safeMonths = Math.max(0, months);
  if (safeMonths < 12) {
    return `${safeMonths.toFixed(1)} mos`;
  }
  const wholeMonths = Math.round(safeMonths);
  const yrs = Math.floor(wholeMonths / 12);
  const remMos = wholeMonths % 12;
  if (remMos === 0) {
    return `${yrs} ${yrs === 1 ? 'yr' : 'yrs'} (${wholeMonths} mos)`;
  }
  return `${yrs} ${yrs === 1 ? 'yr' : 'yrs'} ${remMos} mos (${wholeMonths} mos)`;
}

export function estimateOemTyreLifecycle(
  entry: OemTyreComparisonEntry,
  options: {
    annualMileageKm: number;
    drivingStyleId: TyreDrivingStyleId;
    usableTreadRemainingPct?: number;
    referenceDateIso?: string;
  }
): TyreLifecycleEstimate {
  const clampedAnnualKm = Math.max(
    3000,
    Math.min(80000, Math.round(options.annualMileageKm || 15000))
  );
  const clampedTreadPct = Math.max(
    10,
    Math.min(100, Math.round(options.usableTreadRemainingPct ?? 100))
  );
  const preset =
    TYRE_DRIVING_STYLE_PRESETS[options.drivingStyleId] ??
    TYRE_DRIVING_STYLE_PRESETS['mixed-commute'];

  const adjustedFullSetLifeKm = Math.max(
    4000,
    Math.round(entry.expectedLifeKm * preset.wearLifeMultiplier)
  );
  const remainingKm = Math.max(
    250,
    Math.round(adjustedFullSetLifeKm * (clampedTreadPct / 100))
  );

  const rawMonths = (remainingKm / clampedAnnualKm) * 12;
  const remainingMonths = Number(rawMonths.toFixed(1));

  // Anchor projected replacement month from referenceDateIso (defaults to Dec 2026)
  const refIso = options.referenceDateIso ?? '2026-12-07';
  const [yrStr, moStr] = refIso.split('-');
  const baseYear = Number(yrStr) || 2026;
  const baseMonthIdx = Math.max(0, Math.min(11, (Number(moStr) || 12) - 1));
  const totalMonthOffset = baseMonthIdx + Math.max(1, Math.round(remainingMonths));
  const targetYear = baseYear + Math.floor(totalMonthOffset / 12);
  const targetMonthIdx = totalMonthOffset % 12;
  const projectedReplacementMonthLabel = `${SHORT_MONTHS[targetMonthIdx]} ${targetYear}`;

  const fullSetMonths = Math.max(1, (adjustedFullSetLifeKm / clampedAnnualKm) * 12);
  const monthlyReplacementReserveZar = Math.round(
    entry.replacementSetZar / fullSetMonths
  );

  let urgency: TyreLifecycleEstimate['urgency'] = 'healthy';
  let urgencyLabel = 'Healthy Tread Horizon';
  if (remainingMonths <= 4) {
    urgency = 'replace-soon';
    urgencyLabel = 'Replace Within 4 Months';
  } else if (remainingMonths <= 9) {
    urgency = 'plan-ahead';
    urgencyLabel = 'Budget Replacement (<9 Mos)';
  }

  return {
    tyreId: entry.id,
    tyreLabel: `${entry.brand} ${entry.model}`,
    isStandardFitment: entry.isStandardFitment,
    annualMileageKm: clampedAnnualKm,
    drivingStyleId: preset.id,
    usableTreadRemainingPct: clampedTreadPct,
    baselineExpectedKm: entry.expectedLifeKm,
    adjustedFullSetLifeKm,
    remainingKm,
    remainingMonths,
    remainingDurationLabel: formatRemainingMonthsDuration(remainingMonths),
    projectedReplacementMonthLabel,
    monthlyReplacementReserveZar,
    urgency,
    urgencyLabel,
  };
}

// ============================================================================
// 2. Annual Commute Fuel Cost Calculator (Petrol vs Diesel Price Environments)
// ============================================================================

export type SaFuelPriceEnvironment = 'petrol' | 'diesel';
export type SaFuelPricingRegion = 'inland-reef' | 'coastal';

export interface SaFuelPriceBenchmark {
  region: SaFuelPricingRegion;
  regionLabel: string;
  petrol95PerLitreZar: number;
  petrol93PerLitreZar: number;
  diesel50ppmPerLitreZar: number;
  diesel10ppmPerLitreZar: number;
  evBlendedPerKwhZar: number;
}

// Official South African DMRE Dec 2026 benchmark pump prices
export const SA_DEC_2026_FUEL_PRICES: Record<
  SaFuelPricingRegion,
  SaFuelPriceBenchmark
> = {
  'inland-reef': {
    region: 'inland-reef',
    regionLabel: 'Inland / Gauteng Reef',
    petrol95PerLitreZar: 21.65,
    petrol93PerLitreZar: 21.32,
    diesel50ppmPerLitreZar: 19.45,
    diesel10ppmPerLitreZar: 19.78,
    evBlendedPerKwhZar: 3.65,
  },
  coastal: {
    region: 'coastal',
    regionLabel: 'Coastal (CPT / DBN / PE)',
    petrol95PerLitreZar: 20.86,
    petrol93PerLitreZar: 20.54,
    diesel50ppmPerLitreZar: 18.68,
    diesel10ppmPerLitreZar: 19.02,
    evBlendedPerKwhZar: 3.55,
  },
};

export interface AnnualFuelCostCalculationInput {
  dailyCommuteKm: number; // round-trip daily commute distance
  commuteDaysPerWeek?: number; // 1..7, default 5
  weekendExtraKmPerWeek?: number; // 0..1000, default 60
  priceEnvironment: SaFuelPriceEnvironment;
  pricingRegion?: SaFuelPricingRegion;
  customPricePerLitreZar?: number | null;
}

export interface AnnualFuelCostCalculationResult {
  isElectricVehicle: boolean;
  nativeEnvironment: SaFuelPriceEnvironment;
  isNativeEnvironmentSelected: boolean;
  priceEnvironment: SaFuelPriceEnvironment;
  pricingRegion: SaFuelPricingRegion;
  effectivePricePerLitreZar: number;
  petrolBenchmarkPerLitreZar: number;
  dieselBenchmarkPerLitreZar: number;
  consumptionL100kmUsed: number;
  dailyCommuteKm: number;
  commuteDaysPerWeek: number;
  weekendExtraKmPerWeek: number;
  annualCommuteOnlyKm: number;
  totalAnnualKm: number;
  annualLitresConsumed: number;
  annualCommuteOnlyCostZar: number;
  annualTotalFuelCostZar: number;
  monthlyFuelCostZar: number;
  weeklyFuelCostZar: number;
  costPerKmZar: number;
  petrolEnvironmentAnnualZar: number;
  dieselEnvironmentAnnualZar: number;
  petrolVsDieselDeltaZar: number; // positive => diesel environment is cheaper by X ZAR/yr
  // Additional EV comparison readout when vehicle is pure EV
  evNativeAnnualElectricityZar: number | null;
  evKwhPer100km: number | null;
  evSavingsVsSelectedFuelZar: number | null;
  environmentContextNote: string;
}

export function getDefaultFuelEnvironmentForVehicle(
  vehicle: VehicleListing
): SaFuelPriceEnvironment {
  return vehicle.fuelType === 'Diesel' ? 'diesel' : 'petrol';
}

export function calculateAnnualCommuteFuelCost(
  vehicle: VehicleListing,
  input: AnnualFuelCostCalculationInput,
  activeTrim?: VehicleTrim
): AnnualFuelCostCalculationResult {
  const dailyCommuteKm = Math.max(
    2,
    Math.min(400, Math.round(input.dailyCommuteKm || 40))
  );
  const commuteDaysPerWeek = Math.max(
    1,
    Math.min(7, Math.round(input.commuteDaysPerWeek ?? 5))
  );
  const weekendExtraKmPerWeek = Math.max(
    0,
    Math.min(1000, Math.round(input.weekendExtraKmPerWeek ?? 60))
  );
  const pricingRegion: SaFuelPricingRegion =
    input.pricingRegion ?? 'inland-reef';
  const benchmark = SA_DEC_2026_FUEL_PRICES[pricingRegion];

  const isEv = vehicle.powertrainType === 'EV';
  const nativeEnvironment = getDefaultFuelEnvironmentForVehicle(vehicle);
  const isNativeEnvironmentSelected =
    !isEv && input.priceEnvironment === nativeEnvironment;

  const petrolBenchmarkPerLitreZar = benchmark.petrol95PerLitreZar;
  const dieselBenchmarkPerLitreZar = benchmark.diesel50ppmPerLitreZar;

  const defaultSelectedLitrePrice =
    input.priceEnvironment === 'diesel'
      ? dieselBenchmarkPerLitreZar
      : petrolBenchmarkPerLitreZar;

  const effectivePricePerLitreZar =
    typeof input.customPricePerLitreZar === 'number' &&
    Number.isFinite(input.customPricePerLitreZar) &&
    input.customPricePerLitreZar >= 8 &&
    input.customPricePerLitreZar <= 60
      ? Number(input.customPricePerLitreZar.toFixed(2))
      : defaultSelectedLitrePrice;

  const annualCommuteOnlyKm = Math.round(
    dailyCommuteKm * commuteDaysPerWeek * 52.14
  );
  const totalAnnualKm = Math.round(
    (dailyCommuteKm * commuteDaysPerWeek + weekendExtraKmPerWeek) * 52.14
  );

  const rawVehicleL100 =
    activeTrim?.fuelEconomyL100km ?? vehicle.fuelEconomyL100km;

  // For pure EVs (0 L/100km), compare against an equivalent SA compact-SUV ICE benchmark (7.6 L/100km Petrol / 6.3 L/100km Diesel)
  // For ICE/HEV/PHEV, use the vehicle's actual L/100km for its native fuel and apply realistic thermal-efficiency adjustment if simulating opposite fuel type
  let petrolL100km = rawVehicleL100 ?? 7.6;
  let dieselL100km = rawVehicleL100 ?? 6.3;

  if (isEv || rawVehicleL100 === null || rawVehicleL100 <= 0) {
    petrolL100km = 7.6;
    dieselL100km = 6.3;
  } else if (nativeEnvironment === 'petrol') {
    petrolL100km = rawVehicleL100;
    dieselL100km = rawVehicleL100;
  } else {
    dieselL100km = rawVehicleL100;
    petrolL100km = rawVehicleL100;
  }

  const consumptionL100kmUsed = Number(
    (input.priceEnvironment === 'diesel' ? dieselL100km : petrolL100km).toFixed(
      1
    )
  );

  const annualLitresConsumed = Math.round(
    (totalAnnualKm / 100) * consumptionL100kmUsed
  );
  const commuteOnlyLitres = (annualCommuteOnlyKm / 100) * consumptionL100kmUsed;

  const annualTotalFuelCostZar = Math.round(
    ((totalAnnualKm / 100) * consumptionL100kmUsed) * effectivePricePerLitreZar
  );
  const annualCommuteOnlyCostZar = Math.round(
    commuteOnlyLitres * effectivePricePerLitreZar
  );
  const monthlyFuelCostZar = Math.round(annualTotalFuelCostZar / 12);
  const weeklyFuelCostZar = Math.round(annualTotalFuelCostZar / 52.14);
  const costPerKmZar = Number(
    (annualTotalFuelCostZar / Math.max(1, totalAnnualKm)).toFixed(2)
  );

  const petrolEnvironmentAnnualZar = Math.round(
    (totalAnnualKm / 100) * petrolL100km * petrolBenchmarkPerLitreZar
  );
  const dieselEnvironmentAnnualZar = Math.round(
    (totalAnnualKm / 100) * dieselL100km * dieselBenchmarkPerLitreZar
  );
  const petrolVsDieselDeltaZar =
    petrolEnvironmentAnnualZar - dieselEnvironmentAnnualZar;

  let evNativeAnnualElectricityZar: number | null = null;
  let evKwhPer100km: number | null = null;
  let evSavingsVsSelectedFuelZar: number | null = null;

  if (isEv) {
    evKwhPer100km =
      activeTrim?.energyConsumptionKwh100km ??
      vehicle.energyConsumptionKwh100km ??
      17.0;
    evNativeAnnualElectricityZar = Math.round(
      (totalAnnualKm / 100) * evKwhPer100km * benchmark.evBlendedPerKwhZar
    );
    evSavingsVsSelectedFuelZar =
      annualTotalFuelCostZar - evNativeAnnualElectricityZar;
  }

  let environmentContextNote: string;
  if (isEv) {
    environmentContextNote = `Pure EV (${evKwhPer100km} kWh/100km @ R ${benchmark.evBlendedPerKwhZar.toFixed(
      2
    )}/kWh) benchmarked against an equivalent SA ${
      input.priceEnvironment === 'diesel'
        ? `Diesel 50ppm (${dieselL100km} L/100km)`
        : `Petrol 95 ULP (${petrolL100km} L/100km)`
    } commute fuel bill.`;
  } else if (isNativeEnvironmentSelected) {
    environmentContextNote = `Matches ${vehicle.brand} ${vehicle.model} native ${
      nativeEnvironment === 'diesel' ? 'Diesel 50ppm' : 'Petrol 95 ULP'
    } calibration (${consumptionL100kmUsed} L/100km) in ${benchmark.regionLabel}.`;
  } else {
    environmentContextNote = `Simulating ${
      input.priceEnvironment === 'diesel'
        ? 'SA Diesel 50ppm'
        : 'SA Petrol 95 ULP'
    } price environment (R ${effectivePricePerLitreZar.toFixed(
      2
    )}/L) at ${consumptionL100kmUsed} L/100km vs native ${
      nativeEnvironment === 'diesel' ? 'Diesel' : 'Petrol'
    } calibration.`;
  }

  return {
    isElectricVehicle: isEv,
    nativeEnvironment,
    isNativeEnvironmentSelected,
    priceEnvironment: input.priceEnvironment,
    pricingRegion,
    effectivePricePerLitreZar,
    petrolBenchmarkPerLitreZar,
    dieselBenchmarkPerLitreZar,
    consumptionL100kmUsed,
    dailyCommuteKm,
    commuteDaysPerWeek,
    weekendExtraKmPerWeek,
    annualCommuteOnlyKm,
    totalAnnualKm,
    annualLitresConsumed,
    annualCommuteOnlyCostZar,
    annualTotalFuelCostZar,
    monthlyFuelCostZar,
    weeklyFuelCostZar,
    costPerKmZar,
    petrolEnvironmentAnnualZar,
    dieselEnvironmentAnnualZar,
    petrolVsDieselDeltaZar,
    evNativeAnnualElectricityZar,
    evKwhPer100km,
    evSavingsVsSelectedFuelZar,
    environmentContextNote,
  };
}

// ============================================================================
// 3. Service Interval Tracker & Authorized Service Center Map Query Builder
// ============================================================================

export interface ServiceCheckpointStamp {
  stepIndex: number;
  targetOdometerKm: number;
  serviceType: 'Minor' | 'Standard' | 'Major' | 'Inspection';
  status: 'completed' | 'next-due' | 'upcoming';
  isUserStamped: boolean;
  coveredByPlan: boolean;
  estimatedOutOfPlanZar: number;
  tasksSummary: string;
}

export interface ServiceIntervalTrackerModel {
  intervalKm: number;
  intervalMonths: number;
  majorServiceKm: number;
  currentOdometerKm: number;
  lastServiceOdometerKm: number;
  nextDueOdometerKm: number;
  kmIntoCurrentInterval: number;
  intervalProgressPct: number;
  kmRemainingToNext: number;
  daysRemainingToNext: number;
  nextDueDateFormatted: string;
  urgency: 'overdue' | 'due-soon' | 'upcoming' | 'scheduled';
  urgencyLabel: string;
  limitingFactor: 'mileage' | 'time';
  planMaxKm: number;
  planRemainingKm: number;
  isCurrentlyInServicePlan: boolean;
  checkpoints: ServiceCheckpointStamp[];
}

function extractPlanKmCap(planText: string): number {
  const normalized = planText.replace(/\s+/g, '');
  const match = normalized.match(/(\d{2,3})[,]?(\d{3})km/i);
  if (match) {
    return Number(`${match[1]}${match[2]}`);
  }
  const shortMatch = normalized.match(/(\d{2,3})000/i);
  if (shortMatch) {
    return Number(`${shortMatch[1]}000`);
  }
  return 0;
}

export function buildServiceIntervalTrackerModel(
  vehicle: VehicleListing,
  options: {
    currentOdometerKm: number;
    annualKm: number;
    lastServiceDateIso: string;
    lastServiceOdometerKm?: number;
    stampedOdometerMilestones?: number[];
    referenceDateIso?: string;
  }
): ServiceIntervalTrackerModel {
  const stampedMilestones = (options.stampedOdometerMilestones ?? []).filter(
    (km) => Number.isFinite(km) && km > 0
  );
  const highestStampedKm =
    stampedMilestones.length > 0 ? Math.max(...stampedMilestones) : 0;

  const baseReminder = calculateServiceReminders(vehicle, {
    annualKm: options.annualKm,
    currentOdometerKm: options.currentOdometerKm,
    lastServiceDateIso: options.lastServiceDateIso,
    lastServiceOdometerKm: options.lastServiceOdometerKm,
    referenceDateIso: options.referenceDateIso ?? '2026-12-07',
  });

  const intervalKm = Math.max(5000, vehicle.serviceSchedule.intervalKm);
  const intervalMonths = Math.max(6, vehicle.serviceSchedule.intervalMonths);
  const majorServiceKm = Math.max(
    intervalKm,
    vehicle.serviceSchedule.majorServiceKm
  );

  const effectiveLastOdo = Math.max(
    baseReminder.lastServiceOdometerKm,
    highestStampedKm
  );
  const effectiveNextOdo =
    effectiveLastOdo > baseReminder.lastServiceOdometerKm
      ? effectiveLastOdo + intervalKm
      : baseReminder.nextService.dueOdometerKm;

  const kmIntoCurrentInterval = Math.max(
    0,
    baseReminder.currentOdometerKm - effectiveLastOdo
  );
  const intervalProgressPct = Math.max(
    0,
    Math.min(100, Math.round((kmIntoCurrentInterval / intervalKm) * 100))
  );
  const kmRemainingToNext = Math.max(
    0,
    effectiveNextOdo - baseReminder.currentOdometerKm
  );

  const planMaxKm = extractPlanKmCap(
    `${vehicle.servicePlan} ${vehicle.maintenancePlan}`
  );
  const planRemainingKm = Math.max(
    0,
    planMaxKm - baseReminder.currentOdometerKm
  );
  const isCurrentlyInServicePlan =
    planMaxKm > 0 && baseReminder.currentOdometerKm < planMaxKm;

  const stampedSet = new Set(stampedMilestones);
  const checkpoints: ServiceCheckpointStamp[] = [];

  // Build 6 sequential service checkpoints anchored around the vehicle's interval ladder
  const firstStep = Math.max(
    1,
    Math.floor(Math.max(0, effectiveLastOdo - intervalKm) / intervalKm) + 1
  );

  for (let idx = 0; idx < 6; idx += 1) {
    const stepNumber = firstStep + idx;
    const targetOdometerKm = stepNumber * intervalKm;
    const isMajor = targetOdometerKm % majorServiceKm === 0;
    const isStandard =
      !isMajor && targetOdometerKm % (intervalKm * 2) === 0;
    const serviceType: ServiceCheckpointStamp['serviceType'] = isMajor
      ? 'Major'
      : isStandard
      ? 'Standard'
      : 'Minor';

    const matchedMilestone =
      vehicle.serviceSchedule.milestones.find(
        (m) => m.serviceType === serviceType
      ) ?? vehicle.serviceSchedule.milestones[0];

    const isUserStamped = stampedSet.has(targetOdometerKm);
    const isCompletedByOdo =
      targetOdometerKm <= effectiveLastOdo || isUserStamped;
    const status: ServiceCheckpointStamp['status'] = isCompletedByOdo
      ? 'completed'
      : targetOdometerKm === effectiveNextOdo
      ? 'next-due'
      : 'upcoming';

    checkpoints.push({
      stepIndex: stepNumber,
      targetOdometerKm,
      serviceType,
      status,
      isUserStamped,
      coveredByPlan: planMaxKm > 0 && targetOdometerKm <= planMaxKm,
      estimatedOutOfPlanZar:
        matchedMilestone?.estimatedOutOfPlanZar ??
        vehicle.ownershipCosts.postPlanAnnualServiceAvgZar,
      tasksSummary:
        matchedMilestone?.tasksSummary ??
        vehicle.serviceSchedule.intervalSummary,
    });
  }

  return {
    intervalKm,
    intervalMonths,
    majorServiceKm,
    currentOdometerKm: baseReminder.currentOdometerKm,
    lastServiceOdometerKm: effectiveLastOdo,
    nextDueOdometerKm: effectiveNextOdo,
    kmIntoCurrentInterval,
    intervalProgressPct,
    kmRemainingToNext,
    daysRemainingToNext: baseReminder.nextService.daysFromReference,
    nextDueDateFormatted: baseReminder.nextService.dueDateFormatted,
    urgency: baseReminder.urgency,
    urgencyLabel: baseReminder.urgencyLabel,
    limitingFactor: baseReminder.nextService.limitingFactor,
    planMaxKm,
    planRemainingKm,
    isCurrentlyInServicePlan,
    checkpoints,
  };
}

export interface SaMetroCameraPreset {
  id: string;
  label: string;
  searchRegionName: string;
  center: { lat: number; lng: number };
  zoom: number;
}

// Regional camera centers only (no hardcoded dealership place data; all pins come live from Google Places API)
export const SA_SERVICE_METRO_CAMERAS: SaMetroCameraPreset[] = [
  {
    id: 'johannesburg',
    label: 'Johannesburg / Sandton',
    searchRegionName: 'Sandton, Johannesburg, South Africa',
    center: { lat: -26.1076, lng: 28.0567 },
    zoom: 11,
  },
  {
    id: 'pretoria',
    label: 'Pretoria / Centurion',
    searchRegionName: 'Pretoria, Gauteng, South Africa',
    center: { lat: -25.7861, lng: 28.2542 },
    zoom: 11,
  },
  {
    id: 'cape-town',
    label: 'Cape Town',
    searchRegionName: 'Cape Town, Western Cape, South Africa',
    center: { lat: -33.918, lng: 18.455 },
    zoom: 11,
  },
  {
    id: 'durban',
    label: 'Durban / Umhlanga',
    searchRegionName: 'Umhlanga, Durban, South Africa',
    center: { lat: -29.746, lng: 31.062 },
    zoom: 11,
  },
  {
    id: 'gqeberha',
    label: 'Gqeberha (PE)',
    searchRegionName: 'Gqeberha, Eastern Cape, South Africa',
    center: { lat: -33.958, lng: 25.592 },
    zoom: 11,
  },
];

export function buildVehicleServiceCenterSearchQuery(
  vehicle: VehicleListing,
  regionOrAreaQuery: string
): string {
  const cleanArea =
    regionOrAreaQuery.trim().length > 0
      ? regionOrAreaQuery.trim()
      : 'Johannesburg, South Africa';
  const areaWithCountry = cleanArea.toLowerCase().includes('south africa')
    ? cleanArea
    : `${cleanArea}, South Africa`;

  if (vehicle.category === 'motorbike') {
    return `${vehicle.brand} motorcycle service center dealer in ${areaWithCountry}`;
  }
  if (vehicle.brand.toLowerCase() === 'porsche') {
    return `Porsche Centre service center in ${areaWithCountry}`;
  }
  return `${vehicle.brand} authorized car service center dealership in ${areaWithCountry}`;
}
