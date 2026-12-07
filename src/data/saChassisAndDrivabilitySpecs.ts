import { VehicleListing, VehicleTrim } from '../types/vehicle';
import { getVehicle3DBlueprint } from './saCircuitVisualLibrary';

// ============================================================================
// 1. Multi-Unit System (kW vs HP, Metric vs Imperial, Hybrid Presets)
// ============================================================================

export type UnitSystemPresetId = 'metric-kw' | 'hybrid-hp' | 'imperial-hp' | 'custom';

export type PowerUnit = 'kW' | 'hp';
export type TorqueUnit = 'Nm' | 'lb-ft';
export type SpeedDistanceUnit = 'metric' | 'imperial';
export type MassUnit = 'kg' | 'lbs';
export type FuelEconomyUnit = 'L/100km' | 'mpg';
export type PressureUnit = 'bar' | 'psi';

export interface UnitSystemConfig {
  presetId: UnitSystemPresetId;
  powerUnit: PowerUnit;
  torqueUnit: TorqueUnit;
  speedDistanceUnit: SpeedDistanceUnit;
  massUnit: MassUnit;
  fuelEconomyUnit: FuelEconomyUnit;
  pressureUnit: PressureUnit;
}

export const DEFAULT_UNIT_SYSTEM: UnitSystemConfig = {
  presetId: 'metric-kw',
  powerUnit: 'kW',
  torqueUnit: 'Nm',
  speedDistanceUnit: 'metric',
  massUnit: 'kg',
  fuelEconomyUnit: 'L/100km',
  pressureUnit: 'bar',
};

export function getUnitSystemFromPreset(
  presetId: Exclude<UnitSystemPresetId, 'custom'>
): UnitSystemConfig {
  if (presetId === 'hybrid-hp') {
    return {
      presetId: 'hybrid-hp',
      powerUnit: 'hp',
      torqueUnit: 'Nm',
      speedDistanceUnit: 'metric',
      massUnit: 'kg',
      fuelEconomyUnit: 'L/100km',
      pressureUnit: 'bar',
    };
  }
  if (presetId === 'imperial-hp') {
    return {
      presetId: 'imperial-hp',
      powerUnit: 'hp',
      torqueUnit: 'lb-ft',
      speedDistanceUnit: 'imperial',
      massUnit: 'lbs',
      fuelEconomyUnit: 'mpg',
      pressureUnit: 'psi',
    };
  }
  return DEFAULT_UNIT_SYSTEM;
}

export function resolveUnitSystemPresetId(
  config: Omit<UnitSystemConfig, 'presetId'>
): UnitSystemPresetId {
  if (
    config.powerUnit === 'kW' &&
    config.torqueUnit === 'Nm' &&
    config.speedDistanceUnit === 'metric' &&
    config.massUnit === 'kg' &&
    config.fuelEconomyUnit === 'L/100km' &&
    config.pressureUnit === 'bar'
  ) {
    return 'metric-kw';
  }
  if (
    config.powerUnit === 'hp' &&
    config.torqueUnit === 'Nm' &&
    config.speedDistanceUnit === 'metric' &&
    config.massUnit === 'kg' &&
    config.fuelEconomyUnit === 'L/100km' &&
    config.pressureUnit === 'bar'
  ) {
    return 'hybrid-hp';
  }
  if (
    config.powerUnit === 'hp' &&
    config.torqueUnit === 'lb-ft' &&
    config.speedDistanceUnit === 'imperial' &&
    config.massUnit === 'lbs' &&
    config.fuelEconomyUnit === 'mpg' &&
    config.pressureUnit === 'psi'
  ) {
    return 'imperial-hp';
  }
  return 'custom';
}

export function kwToHp(kw: number): number {
  return Math.round(kw * 1.341022);
}

export function nmToLbFt(nm: number): number {
  return Math.round(nm * 0.737562);
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}

export function kmToMiles(km: number): number {
  return Math.round(km * 0.621371);
}

export function mmToInches(mm: number): number {
  return Number((mm / 25.4).toFixed(1));
}

export function kgToLbs(kg: number): number {
  return Math.round(kg * 2.2046226);
}

export function l100kmToMpgUs(l100km: number): number {
  if (l100km <= 0) return 0;
  return Number((235.214583 / l100km).toFixed(1));
}

export function kwh100kmToMiPerKwh(kwh100km: number): number {
  if (kwh100km <= 0) return 0;
  return Number((62.1371 / kwh100km).toFixed(2));
}

export function barToPsi(bar: number): number {
  return Math.round(bar * 14.5038);
}

export function formatPowerUnit(
  powerKw: number,
  powerHp?: number,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM,
  includeSecondary = false
): string {
  const hpVal = powerHp ?? kwToHp(powerKw);
  if (units.powerUnit === 'hp') {
    return includeSecondary
      ? `${hpVal.toLocaleString()} hp (${powerKw} kW)`
      : `${hpVal.toLocaleString()} hp`;
  }
  return includeSecondary
    ? `${powerKw} kW (${hpVal.toLocaleString()} hp)`
    : `${powerKw} kW`;
}

export function formatTorqueUnit(
  torqueNm: number,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM,
  includeSecondary = false
): string {
  const lbFtVal = nmToLbFt(torqueNm);
  if (units.torqueUnit === 'lb-ft') {
    return includeSecondary
      ? `${lbFtVal.toLocaleString()} lb-ft (${torqueNm.toLocaleString()} Nm)`
      : `${lbFtVal.toLocaleString()} lb-ft`;
  }
  return includeSecondary
    ? `${torqueNm.toLocaleString()} Nm (${lbFtVal.toLocaleString()} lb-ft)`
    : `${torqueNm.toLocaleString()} Nm`;
}

export function formatSpeedUnit(
  speedKmh: number,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM,
  includeSecondary = false
): string {
  const mphVal = kmhToMph(speedKmh);
  if (units.speedDistanceUnit === 'imperial') {
    return includeSecondary ? `${mphVal} mph (${speedKmh} km/h)` : `${mphVal} mph`;
  }
  return includeSecondary ? `${speedKmh} km/h (${mphVal} mph)` : `${speedKmh} km/h`;
}

export function formatSprintTitle(
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM
): string {
  return units.speedDistanceUnit === 'imperial' ? '0-62 mph' : '0-100 km/h';
}

export function formatDistanceKmUnit(
  km: number | null,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM,
  includeSecondary = false
): string {
  if (km === null) return 'Not stated by OEM';
  const miVal = kmToMiles(km);
  if (units.speedDistanceUnit === 'imperial') {
    return includeSecondary
      ? `${miVal.toLocaleString()} mi (${km.toLocaleString()} km)`
      : `${miVal.toLocaleString()} mi`;
  }
  return includeSecondary
    ? `${km.toLocaleString()} km (${miVal.toLocaleString()} mi)`
    : `${km.toLocaleString()} km`;
}

export function formatDimensionMmUnit(
  mm: number,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM,
  includeSecondary = false
): string {
  const inches = mmToInches(mm);
  if (units.speedDistanceUnit === 'imperial') {
    return includeSecondary
      ? `${inches} in (${mm.toLocaleString()} mm)`
      : `${inches} in`;
  }
  return includeSecondary
    ? `${mm.toLocaleString()} mm (${inches} in)`
    : `${mm.toLocaleString()} mm`;
}

export function formatMassUnit(
  kg: number | null,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM,
  includeSecondary = false
): string {
  if (kg === null) return 'Not stated by OEM';
  const lbs = kgToLbs(kg);
  if (units.massUnit === 'lbs') {
    return includeSecondary
      ? `${lbs.toLocaleString()} lbs (${kg.toLocaleString()} kg)`
      : `${lbs.toLocaleString()} lbs`;
  }
  return includeSecondary
    ? `${kg.toLocaleString()} kg (${lbs.toLocaleString()} lbs)`
    : `${kg.toLocaleString()} kg`;
}

export function formatEfficiencyWithUnits(
  vehicle: Pick<
    VehicleListing,
    'powertrainType' | 'fuelEconomyL100km' | 'energyConsumptionKwh100km'
  >,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM
): string {
  if (vehicle.powertrainType === 'EV') {
    const kwh = vehicle.energyConsumptionKwh100km ?? null;
    if (kwh === null) return 'Not stated by OEM';
    if (units.fuelEconomyUnit === 'mpg') {
      return `${kwh100kmToMiPerKwh(kwh)} mi/kWh`;
    }
    return `${kwh.toFixed(1)} kWh/100km`;
  }
  const l100 = vehicle.fuelEconomyL100km;
  if (l100 === null) return 'Not stated by OEM';
  if (units.fuelEconomyUnit === 'mpg') {
    return `${l100kmToMpgUs(l100)} MPG`;
  }
  return `${l100.toFixed(1)} L/100km`;
}

export function formatTyrePressureBar(
  barValue: number,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM
): string {
  if (units.pressureUnit === 'psi') {
    return `${barToPsi(barValue)} PSI (${barValue.toFixed(1)} bar)`;
  }
  return `${barValue.toFixed(1)} bar (${barToPsi(barValue)} PSI)`;
}

// ============================================================================
// 2. Power-to-Weight Ratio Calculator
// ============================================================================

export interface PowerToWeightMetrics {
  kwPerTonne: number;
  hpPerTon: number; // hp per metric tonne (1000 kg)
  hpPerShortTon: number; // hp per US short ton (2000 lbs)
  kgPerKw: number;
  lbsPerHp: number;
  primaryLabel: string;
  secondaryLabel: string;
  performanceClassLabel: string;
}

export function calculatePowerToWeight(
  powerKw: number,
  powerHp: number | undefined,
  kerbWeightKg: number | null,
  units: UnitSystemConfig = DEFAULT_UNIT_SYSTEM
): PowerToWeightMetrics {
  if (kerbWeightKg === null || kerbWeightKg <= 0) {
    return {
      kwPerTonne: 0,
      hpPerTon: 0,
      hpPerShortTon: 0,
      kgPerKw: 0,
      lbsPerHp: 0,
      primaryLabel: 'N/A (Weight not stated)',
      secondaryLabel: 'Not stated by OEM',
      performanceClassLabel: 'Not stated by OEM',
    };
  }
  const safeWeightKg = Math.max(120, kerbWeightKg);
  const safeKw = Math.max(10, powerKw);
  const resolvedHp = powerHp ?? kwToHp(safeKw);

  const kwPerTonne = Number(((safeKw / safeWeightKg) * 1000).toFixed(1));
  const hpPerTon = Number(((resolvedHp / safeWeightKg) * 1000).toFixed(1));
  const weightLbs = kgToLbs(safeWeightKg);
  const hpPerShortTon = Number(((resolvedHp / weightLbs) * 2000).toFixed(1));
  const kgPerKw = Number((safeWeightKg / safeKw).toFixed(2));
  const lbsPerHp = Number((weightLbs / Math.max(1, resolvedHp)).toFixed(2));

  const useHp = units.powerUnit === 'hp';
  const useImperialMass = units.massUnit === 'lbs';

  let primaryLabel: string;
  let secondaryLabel: string;

  if (useHp && useImperialMass) {
    primaryLabel = `${hpPerShortTon} hp/ton (US)`;
    secondaryLabel = `${lbsPerHp} lbs/hp · ${kwPerTonne} kW/t`;
  } else if (useHp) {
    primaryLabel = `${hpPerTon} hp/tonne`;
    secondaryLabel = `${kwPerTonne} kW/t · ${(safeWeightKg / resolvedHp).toFixed(2)} kg/hp`;
  } else {
    primaryLabel = `${kwPerTonne} kW/tonne`;
    secondaryLabel = `${hpPerTon} hp/t · ${kgPerKw} kg/kW`;
  }

  const performanceClassLabel =
    kwPerTonne >= 550
      ? 'Hypercar / Superbike Tier'
      : kwPerTonne >= 230
      ? 'Track Supercar / M-Performance'
      : kwPerTonne >= 150
      ? 'Hot Hatch / Fast Sports'
      : kwPerTonne >= 95
      ? 'Brisk Executive / Twin-Turbo Utility'
      : 'Touring & Utility Spec';

  return {
    kwPerTonne,
    hpPerTon,
    hpPerShortTon,
    kgPerKw,
    lbsPerHp,
    primaryLabel,
    secondaryLabel,
    performanceClassLabel,
  };
}

// ============================================================================
// 3. Factory Toe & Camber Alignment, Wheelbase & Weight Distribution Registry
// ============================================================================

export interface FactoryWheelAlignmentSpec {
  frontCamberDeg: number;
  frontCamberLabel: string;
  rearCamberDeg: number;
  rearCamberLabel: string;
  frontToeTotalDeg: number;
  frontToeLabel: string;
  rearToeTotalDeg: number;
  rearToeLabel: string;
  frontCasterDeg: number;
  frontCasterLabel: string;
  fastRoadAndTrackSetupNote: string;
}

export interface ChassisAlignmentAndBalanceSpec {
  vehicleId: string;
  wheelbaseMm: number;
  frontTrackMm: number;
  rearTrackMm: number;
  turningCircleM: number;
  weightDistributionFrontPct: number;
  weightDistributionRearPct: number;
  weightDistributionLabel: string;
  weightBalanceCharacterization: string;
  factoryAlignment: FactoryWheelAlignmentSpec;
}

const CHASSIS_AND_ALIGNMENT_REGISTRY: Record<string, ChassisAlignmentAndBalanceSpec> = {
  'vw-golf-8-gti-r': {
    vehicleId: 'vw-golf-8-gti-r',
    wheelbaseMm: 2631,
    frontTrackMm: 1565,
    rearTrackMm: 1539,
    turningCircleM: 10.9,
    weightDistributionFrontPct: 59,
    weightDistributionRearPct: 41,
    weightDistributionLabel: '59% Front / 41% Rear',
    weightBalanceCharacterization: 'Front-Biased Hot Hatch with Active Rear Torque Splitter (R)',
    factoryAlignment: {
      frontCamberDeg: -1.15,
      frontCamberLabel: "-1°09' ± 30' (-1.15°)",
      rearCamberDeg: -1.67,
      rearCamberLabel: "-1°40' ± 30' (-1.67°)",
      frontToeTotalDeg: 0.17,
      frontToeLabel: "+0°10' ± 06' (+1.2 mm total toe-in)",
      rearToeTotalDeg: 0.27,
      rearToeLabel: "+0°16' ± 06' (+2.0 mm total toe-in)",
      frontCasterDeg: 7.75,
      frontCasterLabel: "+7°45' ± 30'",
      fastRoadAndTrackSetupNote:
        'Golf 8 R / Clubsport aluminium front knuckles incorporate an extra -0.45° negative camber over base MQB Evo; for Kyalami track days, rear eccentric bolts adjust up to -2.2° rear camber.',
    },
  },
  'toyota-hilux-28-gd6': {
    vehicleId: 'toyota-hilux-28-gd6',
    wheelbaseMm: 3085,
    frontTrackMm: 1540,
    rearTrackMm: 1550,
    turningCircleM: 12.6,
    weightDistributionFrontPct: 56,
    weightDistributionRearPct: 44,
    weightDistributionLabel: '56% Front / 44% Rear (Unladen)',
    weightBalanceCharacterization: 'Ladder-Frame Overland Bakkie (Shifts to 50:50 with 350 kg Canopy/Load)',
    factoryAlignment: {
      frontCamberDeg: 0.25,
      frontCamberLabel: "+0°15' ± 45' (+0.25°)",
      rearCamberDeg: 0.0,
      rearCamberLabel: "0°00' Fixed Live Rear Axle",
      frontToeTotalDeg: 0.14,
      frontToeLabel: "+0°08' ± 05' (+1.5 mm total toe-in)",
      rearToeTotalDeg: 0.0,
      rearToeLabel: "0°00' Solid Leaf-Sprung Axle",
      frontCasterDeg: 3.35,
      frontCasterLabel: "+3°21' ± 45'",
      fastRoadAndTrackSetupNote:
        'GR-Sport III wide-track (+140 mm front / +155 mm rear) uses lower control arm eccentric cams; when fitting 50 mm suspension lift kits, target +3.8° caster for Karoo gravel tracking.',
    },
  },
  'volvo-ex30-single-twin': {
    vehicleId: 'volvo-ex30-single-twin',
    wheelbaseMm: 2650,
    frontTrackMm: 1590,
    rearTrackMm: 1595,
    turningCircleM: 10.6,
    weightDistributionFrontPct: 49,
    weightDistributionRearPct: 51,
    weightDistributionLabel: '49% Front / 51% Rear',
    weightBalanceCharacterization: 'Near-50:50 Skateboard EV Low-Centre-of-Gravity Balance',
    factoryAlignment: {
      frontCamberDeg: -0.75,
      frontCamberLabel: "-0°45' ± 25' (-0.75°)",
      rearCamberDeg: -1.45,
      rearCamberLabel: "-1°27' ± 25' (-1.45°)",
      frontToeTotalDeg: 0.16,
      frontToeLabel: "+0°10' ± 05' (+1.3 mm total toe-in)",
      rearToeTotalDeg: 0.24,
      rearToeLabel: "+0°14' ± 05' (+1.8 mm total toe-in)",
      frontCasterDeg: 6.8,
      frontCasterLabel: "+6°48' ± 30'",
      fastRoadAndTrackSetupNote:
        'Strict factory rear toe-in (+0°14\') prevents inner-shoulder EV tyre wear under 543-910 Nm instant electric torque launches.',
    },
  },
  'ford-ranger-wildtrak-raptor': {
    vehicleId: 'ford-ranger-wildtrak-raptor',
    wheelbaseMm: 3270,
    frontTrackMm: 1620,
    rearTrackMm: 1620,
    turningCircleM: 12.9,
    weightDistributionFrontPct: 55,
    weightDistributionRearPct: 45,
    weightDistributionLabel: '55% Front / 45% Rear',
    weightBalanceCharacterization: 'Long-Wheelbase T6.2 Platform with Watt’s Linkage Rear Stability (Raptor)',
    factoryAlignment: {
      frontCamberDeg: -0.2,
      frontCamberLabel: "-0°12' ± 40' (-0.20°)",
      rearCamberDeg: 0.0,
      rearCamberLabel: "0°00' Solid Rear Axle (Watt's Link on Raptor)",
      frontToeTotalDeg: 0.16,
      frontToeLabel: "+0°10' ± 05' (+1.6 mm total toe-in)",
      rearToeTotalDeg: 0.0,
      rearToeLabel: "0°00' Fixed Rear Housing",
      frontCasterDeg: 4.1,
      frontCasterLabel: "+4°06' ± 45'",
      fastRoadAndTrackSetupNote:
        'Ranger Raptor FOX 2.5" Live Valve coil-over geometry runs slightly negative front camber (-0.25°) to prevent KO2 all-terrain outer block feathering during high-speed desert cornering.',
    },
  },
  'bmw-m4-competition-xdrive': {
    vehicleId: 'bmw-m4-competition-xdrive',
    wheelbaseMm: 2857,
    frontTrackMm: 1617,
    rearTrackMm: 1605,
    turningCircleM: 12.2,
    weightDistributionFrontPct: 52,
    weightDistributionRearPct: 48,
    weightDistributionLabel: '52% Front / 48% Rear',
    weightBalanceCharacterization: 'Classic BMW M Near-50:50 Front-Mid S58 Balance with Active M Differential',
    factoryAlignment: {
      frontCamberDeg: -1.75,
      frontCamberLabel: "-1°45' ± 20' (-1.75°)",
      rearCamberDeg: -1.85,
      rearCamberLabel: "-1°51' ± 20' (-1.85°)",
      frontToeTotalDeg: 0.14,
      frontToeLabel: "+0°08' ± 04' (+1.1 mm total toe-in)",
      rearToeTotalDeg: 0.24,
      rearToeLabel: "+0°14' ± 04' (+1.9 mm total toe-in)",
      frontCasterDeg: 7.4,
      frontCasterLabel: "+7°24' ± 30'",
      fastRoadAndTrackSetupNote:
        'G82 M4 front bespoke bespoke double-joint spring-strut axle runs aggressive -1.75° stock camber; swapping to BMW M Performance camber plates unlocks -2.6° for Michelin Pilot Sport Cup 2 R track sessions.',
    },
  },
  'suzuki-swift-12-sport': {
    vehicleId: 'suzuki-swift-12-sport',
    wheelbaseMm: 2450,
    frontTrackMm: 1520,
    rearTrackMm: 1525,
    turningCircleM: 9.6,
    weightDistributionFrontPct: 61,
    weightDistributionRearPct: 39,
    weightDistributionLabel: '61% Front / 39% Rear',
    weightBalanceCharacterization: 'Featherweight (<970 kg) HEARTECT Agile Urban & B-Road Pivot',
    factoryAlignment: {
      frontCamberDeg: -0.5,
      frontCamberLabel: "-0°30' ± 40' (-0.50°)",
      rearCamberDeg: -1.0,
      rearCamberLabel: "-1°00' ± 30' (-1.00° Torsion Beam)",
      frontToeTotalDeg: 0.15,
      frontToeLabel: "+0°09' ± 06' (+1.0 mm total toe-in)",
      rearToeTotalDeg: 0.22,
      rearToeLabel: "+0°13' Preset Torsion Beam Toe-In",
      frontCasterDeg: 4.5,
      frontCasterLabel: "+4°30' ± 45'",
      fastRoadAndTrackSetupNote:
        'Fitting Monroe / Bilstein camber bolts to the front MacPherson struts bringing front camber to -1.5° eliminates front understeer on tight Zwartkops hairpins.',
    },
  },
  'ducati-panigale-v4s': {
    vehicleId: 'ducati-panigale-v4s',
    wheelbaseMm: 1469,
    frontTrackMm: 120,
    rearTrackMm: 200,
    turningCircleM: 6.4,
    weightDistributionFrontPct: 54,
    weightDistributionRearPct: 46,
    weightDistributionLabel: '54.5% Front / 45.5% Rear (With Rider)',
    weightBalanceCharacterization: 'MotoGP Front-Frame Desmosedici Stradale Nose-Loaded Apex Geometry',
    factoryAlignment: {
      frontCamberDeg: 0.0,
      frontCamberLabel: "24.5° Rake Angle · 100 mm Front Trail",
      rearCamberDeg: 0.0,
      rearCamberLabel: "-4 mm Swingarm Pivot Offset (Adjustable)",
      frontToeTotalDeg: 0.0,
      frontToeLabel: "0.0 mm Laser-Aligned Chain & Rear Axle Tracking",
      rearToeTotalDeg: 0.0,
      rearToeLabel: "Öhlins Smart EC 2.0 Dynamic Sag Calibration",
      frontCasterDeg: 24.5,
      frontCasterLabel: "24°30' Steering Head Rake (100 mm Trail)",
      fastRoadAndTrackSetupNote:
        'Factory -4 mm swingarm pivot height maximizes anti-squat under 215.5 hp corner exit at Kyalami; verify rear wheel chain alignment marks within 0.2 mm.',
    },
  },
  'hyundai-tucson-20d-nline': {
    vehicleId: 'hyundai-tucson-20d-nline',
    wheelbaseMm: 2680,
    frontTrackMm: 1615,
    rearTrackMm: 1622,
    turningCircleM: 10.9,
    weightDistributionFrontPct: 57,
    weightDistributionRearPct: 43,
    weightDistributionLabel: '57% Front / 43% Rear',
    weightBalanceCharacterization: 'Composed N3-Platform Family Crossover with HTRAC Active AWD',
    factoryAlignment: {
      frontCamberDeg: -0.65,
      frontCamberLabel: "-0°39' ± 30' (-0.65°)",
      rearCamberDeg: -1.35,
      rearCamberLabel: "-1°21' ± 30' (-1.35° Multi-Link)",
      frontToeTotalDeg: 0.16,
      frontToeLabel: "+0°10' ± 05' (+1.2 mm total toe-in)",
      rearToeTotalDeg: 0.22,
      rearToeLabel: "+0°13' ± 05' (+1.6 mm total toe-in)",
      frontCasterDeg: 5.2,
      frontCasterLabel: "+5°12' ± 40'",
      fastRoadAndTrackSetupNote:
        'Maintain factory rear multi-link camber (-1°21\') every 15,000 km service to ensure 50,000+ km even wear across 19-inch N-Line tyres.',
    },
  },
  'porsche-911-gt3-rs-992': {
    vehicleId: 'porsche-911-gt3-rs-992',
    wheelbaseMm: 2457,
    frontTrackMm: 1624,
    rearTrackMm: 1588,
    turningCircleM: 10.5,
    weightDistributionFrontPct: 39,
    weightDistributionRearPct: 61,
    weightDistributionLabel: '39% Front / 61% Rear',
    weightBalanceCharacterization: 'Rear-Engine Motorsport Traction Bias with Double-Wishbone Front Axle',
    factoryAlignment: {
      frontCamberDeg: -2.15,
      frontCamberLabel: "-2°09' Factory Delivery (-3°15' Weissach Track Setup)",
      rearCamberDeg: -2.35,
      rearCamberLabel: "-2°21' Factory Delivery (-2°45' Weissach Track Setup)",
      frontToeTotalDeg: 0.04,
      frontToeLabel: "+0°02' (+0.3 mm neutral-to-slight toe-in)",
      rearToeTotalDeg: 0.34,
      rearToeLabel: "+0°20' (+2.6 mm rear toe-in + Rear-Axle Steer)",
      frontCasterDeg: 8.6,
      frontCasterLabel: "+8°36' Motorsport Ball-Joint Double-Wishbone",
      fastRoadAndTrackSetupNote:
        'Uniball rose-joint suspension allows shimming to -3.2° front / -2.7° rear camber for Nordschleife and Kyalami runs under 860 kg aero downforce.',
    },
  },
  'vw-polo-gti-stage2': {
    vehicleId: 'vw-polo-gti-stage2',
    wheelbaseMm: 2551,
    frontTrackMm: 1516,
    rearTrackMm: 1500,
    turningCircleM: 10.6,
    weightDistributionFrontPct: 62,
    weightDistributionRearPct: 38,
    weightDistributionLabel: '62% Front / 38% Rear',
    weightBalanceCharacterization: 'Punchy MQB-A0 2.0 TSI B-Segment Hot Hatch with XDS+ Diff Lock',
    factoryAlignment: {
      frontCamberDeg: -1.05,
      frontCamberLabel: "-1°03' OEM (-1°45' Stage 2 Clubsport Setup)",
      rearCamberDeg: -1.35,
      rearCamberLabel: "-1°21' Torsion Beam Axle",
      frontToeTotalDeg: 0.16,
      frontToeLabel: "+0°10' ± 05' (+1.1 mm total toe-in)",
      rearToeTotalDeg: 0.25,
      rearToeLabel: "+0°15' Preset Rear Beam Toe-In",
      frontCasterDeg: 7.4,
      frontCasterLabel: "+7°24' (+8°05' with SuperPro Caster Bushes)",
      fastRoadAndTrackSetupNote:
        'Stage 2 track build adds SuperPro anti-lift caster bushes (+0.6° caster) to eliminate wheel hop when putting 460 Nm through the front Michelin PS5 tyres.',
    },
  },
  'audi-rs3-sedan-8y': {
    vehicleId: 'audi-rs3-sedan-8y',
    wheelbaseMm: 2631,
    frontTrackMm: 1592,
    rearTrackMm: 1528,
    turningCircleM: 11.7,
    weightDistributionFrontPct: 59,
    weightDistributionRearPct: 41,
    weightDistributionLabel: '59% Front / 41% Rear',
    weightBalanceCharacterization: 'Wide-Front-Track 5-Cylinder with RS Torque Splitter Rear Overdrive',
    factoryAlignment: {
      frontCamberDeg: -1.5,
      frontCamberLabel: "-1°30' ± 20' (-1.50° Bespoke 8Y RS Knuckles)",
      rearCamberDeg: -1.65,
      rearCamberLabel: "-1°39' ± 20' (-1.65°)",
      frontToeTotalDeg: 0.16,
      frontToeLabel: "+0°10' ± 05' (+1.2 mm total toe-in)",
      rearToeTotalDeg: 0.25,
      rearToeLabel: "+0°15' ± 05' (+1.9 mm total toe-in)",
      frontCasterDeg: 7.9,
      frontCasterLabel: "+7°54' ± 25'",
      fastRoadAndTrackSetupNote:
        'Audi Sport engineered the 8Y RS3 with 265/30 R19 front tyres - wider than the 245/35 R19 rears - paired with -1.50° factory front camber to neutralize 5-cylinder nose weight.',
    },
  },
  'bmw-r1300gs-adventure': {
    vehicleId: 'bmw-r1300gs-adventure',
    wheelbaseMm: 1518,
    frontTrackMm: 110,
    rearTrackMm: 170,
    turningCircleM: 5.8,
    weightDistributionFrontPct: 51,
    weightDistributionRearPct: 49,
    weightDistributionLabel: '51% Front / 49% Rear',
    weightBalanceCharacterization: 'Low-Slung Boxer Twin & EVO Telelever Zero-Dive Overland Balance',
    factoryAlignment: {
      frontCamberDeg: 0.0,
      frontCamberLabel: "26.2° Steering Head Angle · 112 mm Trail",
      rearCamberDeg: 0.0,
      rearCamberLabel: "EVO Paralever Single-Sided Shaft Drive",
      frontToeTotalDeg: 0.0,
      frontToeLabel: "0.0 mm Telelever Flex-Element Tracking",
      rearToeTotalDeg: 0.0,
      rearToeLabel: "DSA Dynamic Suspension Automatic Load Leveling",
      frontCasterDeg: 26.2,
      frontCasterLabel: "26°12' Rake (112 mm Front Trail)",
      fastRoadAndTrackSetupNote:
        'EVO Telelever decouples braking dive from steering rake angle, keeping geometry constant over Baviaanskloof washboard gravel.',
    },
  },
  'yamaha-mt09-sp': {
    vehicleId: 'yamaha-mt09-sp',
    wheelbaseMm: 1430,
    frontTrackMm: 120,
    rearTrackMm: 180,
    turningCircleM: 5.6,
    weightDistributionFrontPct: 51,
    weightDistributionRearPct: 49,
    weightDistributionLabel: '51% Front / 49% Rear',
    weightBalanceCharacterization: 'Compact CF-Die-Cast CP3 Hyper-Naked Agility',
    factoryAlignment: {
      frontCamberDeg: 0.0,
      frontCamberLabel: "24.7° Steering Head Rake · 108 mm Trail",
      rearCamberDeg: 0.0,
      rearCamberLabel: "Öhlins Remote-Preload Rear Shock Linkage",
      frontToeTotalDeg: 0.0,
      frontToeLabel: "0.0 mm KYB DLC-Coated 41 mm Fork Alignment",
      rearToeTotalDeg: 0.0,
      rearToeLabel: "Laser-Verified Chain Adjuster Blocks",
      frontCasterDeg: 24.7,
      frontCasterLabel: "24°42' Rake (108 mm Trail)",
      fastRoadAndTrackSetupNote:
        'Gen-4 MT-09 SP lowers the steering head pipe by 30 mm to put 51% static weight over the front Bridgestone S23 tyre for sharper Franschhoek Pass turn-in.',
    },
  },
  'toyota-prado-28-gd6-j250': {
    vehicleId: 'toyota-prado-28-gd6-j250',
    wheelbaseMm: 2850,
    frontTrackMm: 1665,
    rearTrackMm: 1668,
    turningCircleM: 12.0,
    weightDistributionFrontPct: 54,
    weightDistributionRearPct: 46,
    weightDistributionLabel: '54% Front / 46% Rear',
    weightBalanceCharacterization: 'TNGA-F Full-Time 4WD Torsen Centre-Diff Luxury Overland Balance',
    factoryAlignment: {
      frontCamberDeg: 0.15,
      frontCamberLabel: "+0°09' ± 40' (+0.15°)",
      rearCamberDeg: 0.0,
      rearCamberLabel: "0°00' 5-Link Coil-Sprung Solid Rear Axle",
      frontToeTotalDeg: 0.14,
      frontToeLabel: "+0°08' ± 05' (+1.4 mm total toe-in)",
      rearToeTotalDeg: 0.0,
      rearToeLabel: "0°00' Panhard-Guided Rear Housing",
      frontCasterDeg: 3.65,
      frontCasterLabel: "+3°39' ± 40'",
      fastRoadAndTrackSetupNote:
        'J250 Prado SDM (Stabiliser with Disconnection Mechanism) unlocks front anti-roll bar articulation off-road while maintaining crisp +3.65° caster on N1 highway cruises.',
    },
  },
};

export function getChassisAlignmentAndBalance(
  vehicle: VehicleListing
): ChassisAlignmentAndBalanceSpec {
  const existing = CHASSIS_AND_ALIGNMENT_REGISTRY[vehicle.id];
  if (existing) return existing;

  const bp = getVehicle3DBlueprint(vehicle);
  const wheelbaseMm = Math.round(bp.wheelbaseM * 1000);
  const frontTrackMm = Math.round(bp.widthM * 845);
  const rearTrackMm = Math.round(bp.widthM * 840);
  const isRwdOrAwd =
    vehicle.drivetrain.toLowerCase().includes('rwd') ||
    vehicle.drivetrain.toLowerCase().includes('awd') ||
    vehicle.drivetrain.toLowerCase().includes('xdrive');

  const frontPct = vehicle.powertrainType === 'EV' ? 49 : isRwdOrAwd ? 52 : 58;
  const rearPct = 100 - frontPct;

  return {
    vehicleId: vehicle.id,
    wheelbaseMm,
    frontTrackMm,
    rearTrackMm,
    turningCircleM: vehicle.category === 'motorbike' ? 6.0 : 11.2,
    weightDistributionFrontPct: frontPct,
    weightDistributionRearPct: rearPct,
    weightDistributionLabel: `${frontPct}% Front / ${rearPct}% Rear`,
    weightBalanceCharacterization:
      Math.abs(frontPct - 50) <= 3
        ? 'Near-50:50 Balanced Chassis Distribution'
        : 'Predictable Front-Engine Road Stability',
    factoryAlignment: {
      frontCamberDeg: -1.1,
      frontCamberLabel: "-1°06' ± 30' (-1.10°)",
      rearCamberDeg: -1.5,
      rearCamberLabel: "-1°30' ± 30' (-1.50°)",
      frontToeTotalDeg: 0.16,
      frontToeLabel: "+0°10' ± 05' (+1.2 mm total toe-in)",
      rearToeTotalDeg: 0.24,
      rearToeLabel: "+0°14' ± 05' (+1.8 mm total toe-in)",
      frontCasterDeg: 7.2,
      frontCasterLabel: "+7°12' ± 30'",
      fastRoadAndTrackSetupNote:
        'Factory alignment calibrated for balanced high-speed highway tracking and even tyre shoulder wear across South African road surfaces.',
    },
  };
}

// ============================================================================
// 4. Drivability Score Engine (0-100 Scale + 5 Sub-Dimensions)
// ============================================================================

export interface DrivabilityDimensionScore {
  id:
    | 'urban-tractability'
    | 'sa-road-compliance'
    | 'overtaking-power-weight'
    | 'chassis-balance-steering'
    | 'range-ergonomic-confidence';
  label: string;
  score: number; // 0 - 100
  note: string;
}

export interface DrivabilityScoreProfile {
  overallScore: number; // 0 - 100
  tierLabel:
    | 'Benchmark All-Rounder'
    | 'Effortless Daily & Weekend'
    | 'Focused Enthusiast Machine'
    | 'Purpose-Built Specialist';
  headlineVerdict: string;
  dimensions: DrivabilityDimensionScore[];
}

function clamp100(val: number): number {
  return Math.max(45, Math.min(99, Math.round(val)));
}

export function computeVehicleDrivabilityScore(
  vehicle: VehicleListing,
  activeTrim?: VehicleTrim
): DrivabilityScoreProfile {
  const chassis = getChassisAlignmentAndBalance(vehicle);
  const powerKw = activeTrim?.powerKw ?? vehicle.powerKw;
  const powerHp = activeTrim?.powerHp ?? vehicle.powerHp;
  const torqueNm = activeTrim?.torqueNm ?? vehicle.torqueNm;
  const zeroTo100 = activeTrim?.zeroTo100Sec ?? vehicle.performance.zeroTo100Sec;
  const rangeKm = activeTrim?.claimedRangeKm ?? vehicle.claimedRangeKm;
  const clearanceMm = vehicle.groundClearanceSpec?.groundClearanceMm ?? 145;

  const ptw = calculatePowerToWeight(
    powerKw,
    powerHp,
    vehicle.performance.kerbWeightKg
  );

  // 1. Urban & Traffic Tractability (Low-RPM torque, turning circle, gearbox ease)
  const isAutoOrDctOrEv =
    vehicle.gearbox.toLowerCase().includes('dsg') ||
    vehicle.gearbox.toLowerCase().includes('auto') ||
    vehicle.gearbox.toLowerCase().includes('pdk') ||
    vehicle.gearbox.toLowerCase().includes('single-speed') ||
    vehicle.gearbox.toLowerCase().includes('steptronic');

  const torqueToWeightRatio =
    vehicle.performance.kerbWeightKg !== null
      ? (torqueNm / Math.max(180, vehicle.performance.kerbWeightKg)) * 1000
      : Math.min(350, torqueNm * 0.65);
  const turningBonus = Math.max(-8, Math.min(10, (11.5 - chassis.turningCircleM) * 3.2));
  const urbanTractability = clamp100(
    74 +
      (isAutoOrDctOrEv ? 9 : 2) +
      Math.min(12, torqueToWeightRatio / 32) +
      turningBonus -
      (vehicle.id === 'porsche-911-gt3-rs-992' ? 14 : 0)
  );

  // 2. SA Road Compliance & Ride Absorption (Ground clearance, active suspension, tyre profile)
  const hasAdaptiveDampers = Boolean(vehicle.suspensionSpec?.hasActiveSuspension);
  const clearanceBonus =
    clearanceMm >= 210
      ? 16
      : clearanceMm >= 165
      ? 11
      : clearanceMm >= 130
      ? 5
      : -7;
  const saRoadCompliance = clamp100(
    73 +
      clearanceBonus +
      (hasAdaptiveDampers ? 8 : 0) -
      (vehicle.bodyStyle === 'Superbike' ? 9 : 0) -
      (vehicle.id === 'porsche-911-gt3-rs-992' ? 12 : 0)
  );

  // 3. Overtaking & Power-to-Weight Response
  const sprintBonus =
    zeroTo100 !== null ? Math.max(0, Math.min(24, (11.5 - zeroTo100) * 2.9)) : Math.min(18, powerKw / 14);
  const ptwBonus = ptw.kwPerTonne > 0 ? Math.min(16, ptw.kwPerTonne / 22) : Math.min(12, torqueNm / 45);
  const overtakingPowerWeight = clamp100(62 + sprintBonus + ptwBonus);

  // 4. Chassis Balance & Steering Precision (Weight distribution proximity to 50:50 + camber/toe)
  const balanceDeviation = Math.abs(50 - chassis.weightDistributionFrontPct);
  const balanceScore = Math.max(0, 18 - balanceDeviation * 1.15);
  const camberPrecisionBonus = Math.min(9, Math.abs(chassis.factoryAlignment.frontCamberDeg) * 4.2);
  const chassisBalanceSteering = clamp100(
    72 + balanceScore + camberPrecisionBonus + (vehicle.category === 'motorbike' ? 6 : 0)
  );

  // 5. Everyday Range & Ergonomic Confidence
  const rangeBonus = rangeKm !== null ? Math.min(18, Math.max(0, (rangeKm - 280) / 36)) : 10;
  const reliabilityBonus = (vehicle.reliabilityRating - 3.8) * 9;
  const rangeErgonomicConfidence = clamp100(
    69 +
      rangeBonus +
      reliabilityBonus -
      (vehicle.category === 'motorbike' ? 6 : 0)
  );

  const dimensions: DrivabilityDimensionScore[] = [
    {
      id: 'urban-tractability',
      label: 'Urban & Traffic Tractability',
      score: urbanTractability,
      note: `${torqueNm} Nm response · ${chassis.turningCircleM}m turning circle · ${vehicle.gearbox.split('(')[0].trim()}`,
    },
    {
      id: 'sa-road-compliance',
      label: 'SA Road & Surface Compliance',
      score: saRoadCompliance,
      note: `${clearanceMm} mm ground clearance · ${
        hasAdaptiveDampers
          ? vehicle.suspensionSpec?.activeSuspensionSystem ?? 'Adaptive Dampers'
          : 'Passive OEM Damping'
      }`,
    },
    {
      id: 'overtaking-power-weight',
      label: 'Overtaking & Power-to-Weight',
      score: overtakingPowerWeight,
      note: `${ptw.kwPerTonne} kW/t (${ptw.hpPerTon} hp/t) · 0-100 in ${zeroTo100}s`,
    },
    {
      id: 'chassis-balance-steering',
      label: 'Chassis Balance & Alignment Poise',
      score: chassisBalanceSteering,
      note: `${chassis.weightDistributionLabel} · ${chassis.wheelbaseMm.toLocaleString()} mm wheelbase · ${chassis.factoryAlignment.frontCamberDeg}° front camber`,
    },
    {
      id: 'range-ergonomic-confidence',
      label: 'Range & Touring Confidence',
      score: rangeErgonomicConfidence,
      note: `${rangeKm} km claimed range · ${vehicle.reliabilityRating.toFixed(1)}/5.0 SA reliability index`,
    },
  ];

  const weightedAvg =
    urbanTractability * 0.22 +
    saRoadCompliance * 0.22 +
    overtakingPowerWeight * 0.22 +
    chassisBalanceSteering * 0.18 +
    rangeErgonomicConfidence * 0.16;

  const overallScore = clamp100(weightedAvg);

  const tierLabel: DrivabilityScoreProfile['tierLabel'] =
    overallScore >= 88
      ? 'Benchmark All-Rounder'
      : overallScore >= 82
      ? 'Effortless Daily & Weekend'
      : overallScore >= 75
      ? 'Focused Enthusiast Machine'
      : 'Purpose-Built Specialist';

  const headlineVerdict =
    overallScore >= 88
      ? `Combines effortless daily SA road compliance (${saRoadCompliance}/100) with ${ptw.kwPerTonne} kW/t overtaking authority and ${chassis.weightDistributionLabel} chassis balance.`
      : overallScore >= 82
      ? `Well-rounded daily usability (${urbanTractability}/100 urban ease) paired with predictable ${chassis.wheelbaseMm.toLocaleString()} mm wheelbase stability and ${rangeKm} km touring range.`
      : `Prioritizes specialized ${
          ptw.kwPerTonne > 220 ? 'track & high-speed cornering telemetry' : 'focused mechanical character'
        } (${chassisBalanceSteering}/100 chassis precision) over plush urban ride compliance.`;

  return {
    overallScore,
    tierLabel,
    headlineVerdict,
    dimensions,
  };
}
