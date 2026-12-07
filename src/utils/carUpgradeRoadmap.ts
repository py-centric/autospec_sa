import { VehicleListing } from '../types/vehicle';

// ============================================================================
// Staged Car & Vehicle Upgrade Roadmap Planner (Stock -> Stage 1 -> Stage 2 -> Stage 3)
// ============================================================================

export type UpgradeStageId = 'stage-0' | 'stage-1' | 'stage-2' | 'stage-3';

export type UpgradeBuildGoalPreset =
  | 'street-oem-plus'
  | 'track-day-weapon'
  | 'overland-touring';

export type UpgradeSystemCategory =
  | 'ECU & Powertrain'
  | 'Brakes & Tyres'
  | 'Suspension & Chassis'
  | 'Cooling & Exhaust'
  | 'Aero, Weight & Overland';

export type WarrantyImpactTier =
  | 'Warranty Safe (Consumable / Reversible)'
  | 'Dealer Discretion (OEM+ Bolt-On)'
  | 'Voids Powertrain Plan (Declare to SA Insurer)';

export interface UpgradeRoadmapStepItem {
  id: string;
  stageId: UpgradeStageId;
  title: string;
  category: UpgradeSystemCategory;
  estimatedCostZar: number;
  powerGainKw: number;
  torqueGainNm: number;
  zeroTo100DeltaSec: number; // negative = faster, e.g. -0.35
  weightDeltaKg: number; // negative = weight reduction, positive = overland armour/winch
  warrantyImpact: WarrantyImpactTier;
  saSupplierOrTunerNote: string;
  prerequisiteStageId?: UpgradeStageId;
  recommendedForGoals: UpgradeBuildGoalPreset[];
  isCustomUserStep?: boolean;
}

export interface UpgradeStageDefinition {
  id: UpgradeStageId;
  stageNumber: 0 | 1 | 2 | 3;
  shortLabel: string;
  title: string;
  engineeringObjective: string;
  recommendedOrderNote: string;
  steps: UpgradeRoadmapStepItem[];
}

export interface VehicleUpgradeRoadmap {
  vehicleId: string;
  architectureHeadline: string;
  stockSafeLimitNote: string;
  stages: UpgradeStageDefinition[];
}

export interface UpgradeRoadmapComputedTotals {
  selectedCount: number;
  totalStepsCount: number;
  totalInvestedZar: number;
  totalPowerGainKw: number;
  totalTorqueGainNm: number;
  projectedPowerKw: number;
  projectedTorqueNm: number;
  projectedZeroTo100Sec: number;
  projectedKerbWeightKg: number;
  highestActiveStage: UpgradeStageId | null;
  highestWarrantyImpact: WarrantyImpactTier;
  dependencyWarnings: string[];
}

export const UPGRADE_ROADMAP_STORAGE_KEY = 'autospec-car-upgrade-roadmap-v1';

export interface StoredVehicleUpgradeState {
  completedStepIds: string[];
  customSteps: UpgradeRoadmapStepItem[];
  activeGoalPreset: UpgradeBuildGoalPreset;
}

export function getDefaultGoalForVehicle(
  vehicle: VehicleListing
): UpgradeBuildGoalPreset {
  if (vehicle.bodyStyle === 'Bakkie 4x4' || vehicle.bodyStyle === 'Adventure Bike') {
    return 'overland-touring';
  }
  if (
    vehicle.bodyStyle === 'Performance Coupe' ||
    vehicle.bodyStyle === 'Superbike' ||
    vehicle.nurburgring !== null
  ) {
    return 'track-day-weapon';
  }
  return 'street-oem-plus';
}

export function getVehicleUpgradeRoadmap(
  vehicle: VehicleListing,
  customSteps: UpgradeRoadmapStepItem[] = []
): VehicleUpgradeRoadmap {
  const isBakkie = vehicle.bodyStyle === 'Bakkie 4x4';
  const isEv = vehicle.powertrainType === 'EV';
  const isHybrid = vehicle.powertrainType === 'HEV' || vehicle.powertrainType === 'PHEV';
  const isMoto = vehicle.category === 'motorbike';
  const isNa =
    vehicle.aspiration.toLowerCase().includes('naturally aspirated') ||
    vehicle.id === 'porsche-911-gt3-992' ||
    vehicle.id === 'suzuki-swift-sa';

  const s1Kw = isEv ? 0 : vehicle.aftermarketSupport.stage1GainKw ?? Math.round(vehicle.powerKw * (isNa ? 0.05 : 0.16));
  const s1Nm = isEv ? 0 : vehicle.aftermarketSupport.stage1GainNm ?? Math.round(vehicle.torqueNm * (isNa ? 0.05 : 0.18));
  const tuners = vehicle.aftermarketSupport.saTunersAndParts.slice(0, 2).join(' / ') || 'SA Specialist Workshop';

  // Stage 0: Foundation, Fluids, Alignment & Tyres (Always do before adding power!)
  const stage0Steps: UpgradeRoadmapStepItem[] = [
    {
      id: `${vehicle.id}-s0-fluids-pads`,
      stageId: 'stage-0',
      title: isBakkie
        ? 'Synthetic Diff/Transfer Oils + Heavy-Duty Tow Brake Pads'
        : 'Motul RBF 660 Brake Fluid + Fast-Road / Track-Capable Pads',
      category: 'Brakes & Tyres',
      estimatedCostZar: isMoto ? 4200 : isBakkie ? 6800 : 8500,
      powerGainKw: 0,
      torqueGainNm: 0,
      zeroTo100DeltaSec: 0,
      weightDeltaKg: 0,
      warrantyImpact: 'Warranty Safe (Consumable / Reversible)',
      saSupplierOrTunerNote: `Motul SA / Ferodo DS2500 or EBC Yellowstuff via ${tuners}`,
      recommendedForGoals: ['street-oem-plus', 'track-day-weapon', 'overland-touring'],
    },
    {
      id: `${vehicle.id}-s0-tyres-geo`,
      stageId: 'stage-0',
      title: isBakkie
        ? 'LT-Construction All-Terrain Tyres (BFGoodrich KO2 / Grabber AT3) & 4x4 Alignment'
        : isMoto
        ? 'Pirelli Diablo Supercorsa SP / Metzeler Karoo 4 & Sag Calibration'
        : 'UUHP Tyre Upgrade (Michelin Pilot Sport 5 / Conti SC7) & Fast-Road Camber/Toe Setup',
      category: 'Brakes & Tyres',
      estimatedCostZar: isMoto ? 9800 : isBakkie ? 19500 : 18800,
      powerGainKw: 0,
      torqueGainNm: 0,
      zeroTo100DeltaSec: isBakkie ? 0.05 : -0.18,
      weightDeltaKg: isBakkie ? 14 : -2,
      warrantyImpact: 'Warranty Safe (Consumable / Reversible)',
      saSupplierOrTunerNote: 'Tiger Wheel & Tyre / Hi-Q Motorsport laser 4-wheel alignment',
      recommendedForGoals: ['street-oem-plus', 'track-day-weapon', 'overland-touring'],
    },
  ];

  // Stage 1: OEM+ Calibration, Breathing & Brake Hose Upgrade
  const stage1Steps: UpgradeRoadmapStepItem[] = [
    ...(isEv
      ? [
          {
            id: `${vehicle.id}-s1-lightweight-forged`,
            stageId: 'stage-1' as const,
            title: 'Flow-Formed Lightweight Alloy Wheels (-2.8 kg/corner Unsprung Mass)',
            category: 'Aero, Weight & Overland' as const,
            estimatedCostZar: 28500,
            powerGainKw: 0,
            torqueGainNm: 0,
            zeroTo100DeltaSec: -0.14,
            weightDeltaKg: -11,
            warrantyImpact: 'Dealer Discretion (OEM+ Bolt-On)' as const,
            saSupplierOrTunerNote: 'rotiform / OZ Racing SA - improves EV wh/km & steering response',
            prerequisiteStageId: 'stage-0' as const,
            recommendedForGoals: ['street-oem-plus', 'track-day-weapon'] as UpgradeBuildGoalPreset[],
          },
        ]
      : [
          {
            id: `${vehicle.id}-s1-ecu-tcu`,
            stageId: 'stage-1' as const,
            title: isBakkie
              ? 'Stage 1 Towing & Altitude Turbodiesel ECU Calibration (950 ppm / 50 ppm Safe)'
              : isNa
              ? '98-RON Highveld Throttle & Ignition Calibration + High-Flow Panel Filter'
              : 'Stage 1 95-RON ECU & Gearbox (TCU/DSG) Torque-Limit Calibration',
            category: 'ECU & Powertrain' as const,
            estimatedCostZar: isMoto ? 11500 : isNa ? 12500 : 15900,
            powerGainKw: s1Kw,
            torqueGainNm: s1Nm,
            zeroTo100DeltaSec: isNa ? -0.12 : -0.42,
            weightDeltaKg: 0,
            warrantyImpact: 'Voids Powertrain Plan (Declare to SA Insurer)' as const,
            saSupplierOrTunerNote: `Dyno-verified for 1,750m Highveld air density via ${tuners}`,
            prerequisiteStageId: 'stage-0' as const,
            recommendedForGoals: ['street-oem-plus', 'track-day-weapon', 'overland-touring'] as UpgradeBuildGoalPreset[],
          },
        ]),
    {
      id: `${vehicle.id}-s1-braided-lines`,
      stageId: 'stage-1',
      title: isBakkie
        ? 'Snorkel Raised Air Intake & Diff Breather Extension Kit'
        : 'Stainless Braided Brake Lines + High-Flow Intake / Slip-On Acoustics',
      category: isBakkie ? 'Cooling & Exhaust' : 'Brakes & Tyres',
      estimatedCostZar: isBakkie ? 9400 : isMoto ? 16500 : 11200,
      powerGainKw: isBakkie ? 2 : isEv ? 0 : 4,
      torqueGainNm: isBakkie ? 8 : isEv ? 0 : 6,
      zeroTo100DeltaSec: -0.04,
      weightDeltaKg: isBakkie ? 5 : -3,
      warrantyImpact: 'Dealer Discretion (OEM+ Bolt-On)',
      saSupplierOrTunerNote: isBakkie
        ? 'Safari Snorkel / Ironman 4x4 SA'
        : `Goodridge braided lines & ${tuners}`,
      prerequisiteStageId: 'stage-0',
      recommendedForGoals: ['street-oem-plus', 'track-day-weapon', 'overland-touring'],
    },
  ];

  // Stage 2: Hardware, Thermal Management & Suspension Dynamics
  const s2Kw = isEv ? 0 : Math.max(5, Math.round(s1Kw * (isNa ? 0.65 : 0.48)));
  const s2Nm = isEv ? 0 : Math.max(8, Math.round(s1Nm * (isNa ? 0.6 : 0.42)));

  const stage2Steps: UpgradeRoadmapStepItem[] = [
    {
      id: `${vehicle.id}-s2-suspension`,
      stageId: 'stage-2',
      title: isBakkie
        ? '2-Inch Monotube Overland Suspension Lift (Old Man Emu BP-51 / Bilstein B6) + Leaf Pack'
        : isMoto
        ? 'Öhlins TTX GP Shock Spring Rate Match & Fork Cartridge Re-Valve'
        : 'Height & Rebound-Adjustable Coilovers (KW V3 / Bilstein B16) + Anti-Roll Bars',
      category: 'Suspension & Chassis',
      estimatedCostZar: isMoto ? 26500 : isBakkie ? 44500 : 42000,
      powerGainKw: 0,
      torqueGainNm: 0,
      zeroTo100DeltaSec: isBakkie ? 0 : -0.08,
      weightDeltaKg: isBakkie ? 18 : -4,
      warrantyImpact: 'Dealer Discretion (OEM+ Bolt-On)',
      saSupplierOrTunerNote: isBakkie
        ? '4x4 Mega World / ARB South Africa'
        : 'KW Automotive SA / Bilstein Official Importer',
      prerequisiteStageId: 'stage-1',
      recommendedForGoals: isBakkie
        ? ['overland-touring', 'street-oem-plus']
        : ['track-day-weapon', 'street-oem-plus'],
    },
    ...(isEv
      ? [
          {
            id: `${vehicle.id}-s2-two-piece-rotors`,
            stageId: 'stage-2' as const,
            title: '2-Piece Slotted Floating Front Brake Discs + Camber Top-Mounts',
            category: 'Brakes & Tyres' as const,
            estimatedCostZar: 31500,
            powerGainKw: 0,
            torqueGainNm: 0,
            zeroTo100DeltaSec: -0.05,
            weightDeltaKg: -7,
            warrantyImpact: 'Dealer Discretion (OEM+ Bolt-On)' as const,
            saSupplierOrTunerNote: 'AP Racing / Girodisc floating hats tame regenerative-to-friction heat spikes',
            prerequisiteStageId: 'stage-1' as const,
            recommendedForGoals: ['track-day-weapon', 'street-oem-plus'] as UpgradeBuildGoalPreset[],
          },
        ]
      : [
          {
            id: `${vehicle.id}-s2-cooling-downpipe`,
            stageId: 'stage-2' as const,
            title: isBakkie
              ? 'Upgraded Front-Mount Intercooler + Oil Catch-Can & Stainless Free-Flow Exhaust'
              : isNa
              ? 'Equal-Length Motorsport Headers / Titanium Centre Silencer + Stage 2 Map'
              : 'Bar-and-Plate Competition Intercooler + High-Flow Catted Downpipe & Stage 2 Map',
            category: 'Cooling & Exhaust' as const,
            estimatedCostZar: isMoto ? 34500 : isBakkie ? 27500 : 36800,
            powerGainKw: s2Kw,
            torqueGainNm: s2Nm,
            zeroTo100DeltaSec: isNa ? -0.1 : -0.26,
            weightDeltaKg: isMoto ? -6 : isNa ? -9 : -3,
            warrantyImpact: 'Voids Powertrain Plan (Declare to SA Insurer)' as const,
            saSupplierOrTunerNote: `Eliminates 35°C Gauteng summer heat-soak · Fitted by ${tuners}`,
            prerequisiteStageId: 'stage-1' as const,
            recommendedForGoals: ['track-day-weapon', 'overland-touring'] as UpgradeBuildGoalPreset[],
          },
        ]),
  ];

  // Stage 3: Track Weapon / Full Overland Halo Build
  const s3Kw = isEv || isHybrid ? 0 : isNa ? Math.round(vehicle.powerKw * 0.07) : Math.round(vehicle.powerKw * 0.28);
  const s3Nm = isEv || isHybrid ? 0 : isNa ? Math.round(vehicle.torqueNm * 0.06) : Math.round(vehicle.torqueNm * 0.24);

  const stage3Steps: UpgradeRoadmapStepItem[] = [
    {
      id: `${vehicle.id}-s3-halo-hardware`,
      stageId: 'stage-3',
      title: isBakkie
        ? 'Steel Replacement Winch Bullbar, Underbody Bash Plates, Long-Range 140L Tank & Dual-Battery LiFePO4'
        : isEv || isHybrid
        ? '6-Piston Monoblock Big Brake Kit + Aero Splitter/Diffuser & Forged Track Wheelset'
        : isMoto
        ? 'BST Carbon-Fibre Wheels (Made in Johannesburg!), Brembo GP4-RX Calipers & Full Titanium Exhaust'
        : isNa
        ? 'Motorsport Plated LSD / Shorter Final-Drive Crownwheel, Forged Wheels & 6-Pot Big Brake Kit'
        : 'Hybrid Ball-Bearing Turbocharger, Upgraded High-Pressure Fueling & 6-Piston Big Brake Kit',
      category: isBakkie ? 'Aero, Weight & Overland' : isEv ? 'Brakes & Tyres' : 'ECU & Powertrain',
      estimatedCostZar: isMoto ? 78000 : isBakkie ? 69500 : 88500,
      powerGainKw: isBakkie ? 0 : s3Kw,
      torqueGainNm: isBakkie ? 0 : s3Nm,
      zeroTo100DeltaSec: isBakkie ? 0.25 : isEv ? -0.1 : -0.38,
      weightDeltaKg: isBakkie ? 78 : isMoto ? -8 : -14,
      warrantyImpact: isBakkie
        ? 'Dealer Discretion (OEM+ Bolt-On)'
        : 'Voids Powertrain Plan (Declare to SA Insurer)',
      saSupplierOrTunerNote: isMoto
        ? 'Blackstone Tek (BST South Africa) carbon wheels + Race! South Africa'
        : isBakkie
        ? 'Front Runner / Alu-Cab Cape Town & National Luna Dual-Battery'
        : `Full dyno & corner-weight commissioning by ${tuners}`,
      prerequisiteStageId: 'stage-2',
      recommendedForGoals: isBakkie ? ['overland-touring'] : ['track-day-weapon'],
    },
  ];

  const baseStages: UpgradeStageDefinition[] = [
    {
      id: 'stage-0',
      stageNumber: 0,
      shortLabel: 'Stage 0 · Foundation',
      title: 'Stage 0: Stopping Power, Tyres & Geometry Foundation',
      engineeringObjective:
        'Secure thermal brake margin, fresh mechanical grip, and factory-true alignment before adding a single kilowatt.',
      recommendedOrderNote: 'Mandatory first step for every daily, track, or overland build.',
      steps: stage0Steps,
    },
    {
      id: 'stage-1',
      stageNumber: 1,
      shortLabel: 'Stage 1 · OEM+ Street',
      title: isEv
        ? 'Stage 1: Unsprung Mass Reduction & Pedal Feel'
        : 'Stage 1: OEM+ Software Calibration & Airflow',
      engineeringObjective:
        'Unlock safe Highveld efficiency and mid-range torque on stock hardware without sacrificing daily drivability.',
      recommendedOrderNote: 'Complete Stage 0 tyres and fluid before unlocking Stage 1 torque.',
      steps: stage1Steps,
    },
    {
      id: 'stage-2',
      stageNumber: 2,
      shortLabel: 'Stage 2 · Bolt-On & Chassis',
      title: isBakkie
        ? 'Stage 2: Monotube Overland Suspension & Intercooler Thermal Control'
        : 'Stage 2: Adjustable Damping, Intercooling & High-Flow Hardware',
      engineeringObjective:
        'Eliminate 35°C South African ambient heat-soak and control body pitch/roll with matched spring and damper rates.',
      recommendedOrderNote: 'Requires Stage 1 calibration and upgraded braking foundation.',
      steps: stage2Steps,
    },
    {
      id: 'stage-3',
      stageNumber: 3,
      shortLabel: 'Stage 3 · Halo Build',
      title: isBakkie
        ? 'Stage 3: Expedition Armour, Long-Range Fuel & LiFePO4 Power'
        : 'Stage 3: Dedicated Track / Halo Power & Big-Brake Architecture',
      engineeringObjective: isBakkie
        ? 'Self-sufficient cross-border expedition capability across Namib, Kgalagadi, and Lesotho.'
        : 'Maximum repeatable lap-time consistency and top-end output with reinforced braking and cooling.',
      recommendedOrderNote: 'Requires Stage 2 cooling and chassis upgrades to protect drivetrain.',
      steps: stage3Steps,
    },
  ];

  // Merge any user-created custom steps into their target stages
  const mergedStages = baseStages.map((stg) => ({
    ...stg,
    steps: [
      ...stg.steps,
      ...customSteps.filter((cs) => cs.stageId === stg.id),
    ],
  }));

  const stockLimitNote = vehicle.aftermarketSupport.forgedInternalsLimitHp
    ? `Stock internal bottom-end ceiling rated ~${vehicle.aftermarketSupport.forgedInternalsLimitHp} hp (${Math.round(
        vehicle.aftermarketSupport.forgedInternalsLimitHp / 1.34102
      )} kW); forged rods/clutch packs required above Stage 3.`
    : isEv
    ? 'Sealed HV inverter & single-speed reduction drive - focus upgrade budget on unsprung mass, floating rotors, and coilover kinematics.'
    : `SA Aftermarket Ecosystem: ${vehicle.aftermarketSupport.rating} (${tuners}).`;

  return {
    vehicleId: vehicle.id,
    architectureHeadline: `${vehicle.engineCode} · ${vehicle.platformInfo.platformCode} (${vehicle.drivetrain})`,
    stockSafeLimitNote: stockLimitNote,
    stages: mergedStages,
  };
}

const STAGE_ORDER_INDEX: Record<UpgradeStageId, number> = {
  'stage-0': 0,
  'stage-1': 1,
  'stage-2': 2,
  'stage-3': 3,
};

const WARRANTY_SEVERITY: Record<WarrantyImpactTier, number> = {
  'Warranty Safe (Consumable / Reversible)': 0,
  'Dealer Discretion (OEM+ Bolt-On)': 1,
  'Voids Powertrain Plan (Declare to SA Insurer)': 2,
};

export function computeUpgradeRoadmapTotals(
  vehicle: VehicleListing,
  roadmap: VehicleUpgradeRoadmap,
  completedStepIds: string[]
): UpgradeRoadmapComputedTotals {
  const completedSet = new Set(completedStepIds);
  const allSteps = roadmap.stages.flatMap((s) => s.steps);
  const selectedSteps = allSteps.filter((s) => completedSet.has(s.id));

  let totalInvestedZar = 0;
  let totalPowerGainKw = 0;
  let totalTorqueGainNm = 0;
  let totalZeroTo100Delta = 0;
  let totalWeightDeltaKg = 0;
  let highestActiveStage: UpgradeStageId | null = null;
  let highestWarrantyImpact: WarrantyImpactTier =
    'Warranty Safe (Consumable / Reversible)';

  for (const step of selectedSteps) {
    totalInvestedZar += step.estimatedCostZar;
    totalPowerGainKw += step.powerGainKw;
    totalTorqueGainNm += step.torqueGainNm;
    totalZeroTo100Delta += step.zeroTo100DeltaSec;
    totalWeightDeltaKg += step.weightDeltaKg;

    if (
      highestActiveStage === null ||
      STAGE_ORDER_INDEX[step.stageId] > STAGE_ORDER_INDEX[highestActiveStage]
    ) {
      highestActiveStage = step.stageId;
    }
    if (
      WARRANTY_SEVERITY[step.warrantyImpact] >
      WARRANTY_SEVERITY[highestWarrantyImpact]
    ) {
      highestWarrantyImpact = step.warrantyImpact;
    }
  }

  // Cap optimistic 0-100 improvement physically so traction limits are respected
  const clampedSprintDelta = Math.max(-1.45, Math.min(0.6, totalZeroTo100Delta));
  const projectedZeroTo100Sec = Number(
    Math.max(2.3, (vehicle.performance.zeroTo100Sec ?? 9.0) + clampedSprintDelta).toFixed(2)
  );
  const projectedKerbWeightKg = Math.max(
    160,
    Math.round((vehicle.performance.kerbWeightKg ?? 1450) + totalWeightDeltaKg)
  );

  // Check stage prerequisite ordering: warn if a higher stage has selected mods while an earlier prerequisite stage has 0 selected mods
  const stagesWithSelection = new Set(selectedSteps.map((s) => s.stageId));
  const dependencyWarnings: string[] = [];

  if (stagesWithSelection.has('stage-1') && !stagesWithSelection.has('stage-0')) {
    dependencyWarnings.push(
      'Stage 1 selected without Stage 0 foundation: upgrade brake fluid/pads and tyres first to handle increased speed and torque.'
    );
  }
  if (stagesWithSelection.has('stage-2') && !stagesWithSelection.has('stage-0')) {
    dependencyWarnings.push(
      'Stage 2 hardware selected without Stage 0 tyres & braking foundation.'
    );
  }
  if (stagesWithSelection.has('stage-3') && !stagesWithSelection.has('stage-2')) {
    dependencyWarnings.push(
      'Stage 3 halo hardware selected without Stage 2 thermal cooling & suspension support - risk of heat-soak or chassis instability.'
    );
  }

  return {
    selectedCount: selectedSteps.length,
    totalStepsCount: allSteps.length,
    totalInvestedZar,
    totalPowerGainKw,
    totalTorqueGainNm,
    projectedPowerKw: Number((vehicle.powerKw + totalPowerGainKw).toFixed(1)),
    projectedTorqueNm: Math.round(vehicle.torqueNm + totalTorqueGainNm),
    projectedZeroTo100Sec,
    projectedKerbWeightKg,
    highestActiveStage,
    highestWarrantyImpact,
    dependencyWarnings,
  };
}

export function validateCustomUpgradeInput(input: {
  title: string;
  stageId: UpgradeStageId;
  category: UpgradeSystemCategory;
  estimatedCostZar: number;
  powerGainKw: number;
  torqueGainNm: number;
  saSupplierOrTunerNote?: string;
}): { valid: boolean; error?: string; item?: UpgradeRoadmapStepItem } {
  const cleanTitle = input.title.trim();
  if (cleanTitle.length < 3) {
    return {
      valid: false,
      error: 'Enter an upgrade part or modification name (at least 3 characters).',
    };
  }
  if (!Number.isFinite(input.estimatedCostZar) || input.estimatedCostZar <= 0) {
    return {
      valid: false,
      error: 'Enter a valid positive SA cost estimate in ZAR.',
    };
  }
  const kw = Number.isFinite(input.powerGainKw) ? Math.max(0, Math.round(input.powerGainKw)) : 0;
  const nm = Number.isFinite(input.torqueGainNm) ? Math.max(0, Math.round(input.torqueGainNm)) : 0;

  return {
    valid: true,
    item: {
      id: `custom-upg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stageId: input.stageId,
      title: cleanTitle,
      category: input.category,
      estimatedCostZar: Math.round(input.estimatedCostZar),
      powerGainKw: kw,
      torqueGainNm: nm,
      zeroTo100DeltaSec: kw >= 25 ? -0.15 : kw >= 10 ? -0.06 : 0,
      weightDeltaKg: 0,
      warrantyImpact:
        kw > 0
          ? 'Voids Powertrain Plan (Declare to SA Insurer)'
          : 'Dealer Discretion (OEM+ Bolt-On)',
      saSupplierOrTunerNote:
        input.saSupplierOrTunerNote?.trim() || 'Custom SA Owner Build Item',
      recommendedForGoals: ['street-oem-plus', 'track-day-weapon', 'overland-touring'],
      isCustomUserStep: true,
    },
  };
}
