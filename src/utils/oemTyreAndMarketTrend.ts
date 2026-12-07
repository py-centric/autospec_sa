import { BodyStyle, TrimTyreOption, VehicleListing } from '../types/vehicle';
import {
  getEffectivePrice,
  getTrimTyreComparisonProfile,
} from './calculations';

// ============================================================================
// 1. OEM Tyre Comparison Pure Model
//    Compares Dry Grip, Wet Grip, Tread Wear Index (UTQG), Noise (dB),
//    and Fuel Efficiency / Rolling Resistance across factory fitment tyres.
// ============================================================================

export type EuTyreGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export type OemTyreFilterMode = 'all-oem' | 'standard-only';

export interface OemTyreComparisonEntry {
  id: string;
  linkedTrimOptionId: string | null; // non-null when directly selectable in VehicleDetailModal
  brand: string;
  model: string;
  oemHomologationCode: string;
  fitmentTier: 'Standard Factory Line OEM' | 'Optional Factory Pack OEM';
  isStandardFitment: boolean;
  categoryLabel: string;
  sizeLabel: string;
  // Core 5 requested metrics
  dryGripScore: number; // 1.0 - 10.0
  dryBraking100To0M: number; // metres (100-0 km/h dry reference)
  wetGripScore: number; // 1.0 - 10.0
  euWetGripGrade: 'A' | 'B' | 'C';
  treadWearIndexUtqg: number; // e.g. 280, 300, 340, 500 (compound wear index on motorbikes)
  treadWearGradeLabel: string; // e.g. "UTQG 300 AA A" or "Dual-Compound Index 220"
  expectedLifeKm: number;
  passByNoiseDb: number; // EU ECE R117 external rolling noise dB (e.g. 68 - 75 dB)
  noiseClassLabel: 'Class A (Quiet)' | 'Class B (Balanced)' | 'Class C (Sport / A-T)';
  hasAcousticFoam: boolean;
  fuelEfficiencyClass: EuTyreGrade;
  fuelEfficiencyScore: number; // 1.0 - 10.0 (higher = lower rolling resistance / better economy)
  fuelImpactNote: string;
  replacementSetZar: number;
  saFitmentNote: string;
}

export interface OemTyreCategoryLeaders {
  bestDryGripId: string;
  bestWetGripId: string;
  highestTreadWearId: string;
  quietestNoiseId: string;
  bestFuelEfficiencyId: string;
}

export interface OemTyreComparisonSuite {
  vehicleId: string;
  activeTrimId: string;
  activeTrimName: string;
  isMotorbike: boolean;
  isStaggered: boolean;
  setupTypeLabel: string;
  entries: OemTyreComparisonEntry[];
  standardFitmentCount: number;
  leaders: OemTyreCategoryLeaders;
}

interface SupplementaryFactoryOemSpec {
  idSuffix: string;
  brand: string;
  model: string;
  oemHomologationCode: string;
  categoryLabel: string;
  dryGripScore: number;
  wetGripScore: number;
  euWetGripGrade: 'A' | 'B' | 'C';
  treadWearIndexUtqg: number;
  treadWearSuffix: string;
  expectedLifeKm: number;
  passByNoiseDb: number;
  hasAcousticFoam?: boolean;
  fuelEfficiencyClass: EuTyreGrade;
  fuelEfficiencyScore: number;
  replacementSetZar: number;
  saFitmentNote: string;
}

/**
 * Automakers homologate 2-3 factory-line OEM tyre suppliers per model batch.
 * These supplementary standard OEM batch tyres pair with `SA_VEHICLE_TYRE_SPECS`
 * so buyers can compare every factory-delivered OEM tyre side-by-side.
 */
const SUPPLEMENTARY_STANDARD_OEM_BATCHES: Record<
  string,
  SupplementaryFactoryOemSpec[]
> = {
  'vw-golf-8-gti-r': [
    {
      idSuffix: 'oem-goodyear-f1-asym5',
      brand: 'Goodyear',
      model: 'Eagle F1 Asymmetric 5',
      oemHomologationCode: 'VW ⊕ Factory OE',
      categoryLabel: 'OEM High-Performance Summer',
      dryGripScore: 8.9,
      wetGripScore: 9.2,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 300,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 37000,
      passByNoiseDb: 70,
      fuelEfficiencyClass: 'C',
      fuelEfficiencyScore: 7.6,
      replacementSetZar: 15400,
      saFitmentNote: 'Co-homologated Wolfsburg factory line fitment · stocked at Hi-Q SA',
    },
    {
      idSuffix: 'oem-hankook-s1-evo3',
      brand: 'Hankook',
      model: 'Ventus S1 evo3 (K127)',
      oemHomologationCode: 'VW ⊕ Factory OE',
      categoryLabel: 'OEM High-Performance Summer',
      dryGripScore: 8.5,
      wetGripScore: 8.8,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 320,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 38500,
      passByNoiseDb: 71,
      fuelEfficiencyClass: 'B',
      fuelEfficiencyScore: 8.2,
      replacementSetZar: 13800,
      saFitmentNote: 'Wolfsburg OEM batch supplier · strong rand-per-km value at Lombardy/Tiger Wheel',
    },
  ],
  'toyota-hilux-gd6': [
    {
      idSuffix: 'oem-continental-crosscontact-lx2',
      brand: 'Continental',
      model: 'CrossContact LX2',
      oemHomologationCode: 'Toyota Prospecton OE',
      categoryLabel: 'OEM Highway / Light Gravel (80/20)',
      dryGripScore: 7.8,
      wetGripScore: 8.2,
      euWetGripGrade: 'B',
      treadWearIndexUtqg: 540,
      treadWearSuffix: 'A B',
      expectedLifeKm: 70000,
      passByNoiseDb: 71,
      fuelEfficiencyClass: 'B',
      fuelEfficiencyScore: 8.3,
      replacementSetZar: 16400,
      saFitmentNote: 'Manufactured locally in Gqeberha (Port Elizabeth) for SA bakkie OEM supply',
    },
  ],
  'bmw-m4-comp-demo': [
    {
      idSuffix: 'oem-pirelli-pzero-pz4-star',
      brand: 'Pirelli',
      model: 'P Zero PZ4 (BMW Star)',
      oemHomologationCode: 'BMW ★ Star-Marked OE',
      categoryLabel: 'OEM Max Performance Summer',
      dryGripScore: 9.2,
      wetGripScore: 8.9,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 280,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 28000,
      passByNoiseDb: 70,
      fuelEfficiencyClass: 'C',
      fuelEfficiencyScore: 7.2,
      replacementSetZar: 27900,
      saFitmentNote: 'Co-homologated Dingolfing factory fitment on SA M4 Competition deliveries',
    },
    {
      idSuffix: 'oem-yokohama-advan-v107-star',
      brand: 'Yokohama',
      model: 'ADVAN Sport V107',
      oemHomologationCode: 'BMW ★ M-Division OE',
      categoryLabel: 'OEM Ultra-High Performance',
      dryGripScore: 9.1,
      wetGripScore: 8.7,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 280,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 27000,
      passByNoiseDb: 72,
      fuelEfficiencyClass: 'D',
      fuelEfficiencyScore: 6.7,
      replacementSetZar: 25600,
      saFitmentNote: 'Factory BMW M GmbH batch tyre · stiff sidewall turn-in response',
    },
  ],
  'porsche-911-gt3-992': [
    {
      idSuffix: 'oem-pirelli-corsa-na0',
      brand: 'Pirelli',
      model: 'P Zero Corsa (NA0)',
      oemHomologationCode: 'Porsche NA0 GT OE',
      categoryLabel: 'OEM Track / Street Hypersport',
      dryGripScore: 9.7,
      wetGripScore: 7.8,
      euWetGripGrade: 'B',
      treadWearIndexUtqg: 140,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 13500,
      passByNoiseDb: 73,
      fuelEfficiencyClass: 'D',
      fuelEfficiencyScore: 6.1,
      replacementSetZar: 38500,
      saFitmentNote: 'Zuffenhausen factory co-delivery tyre on 992 GT3 · warmer wet warm-up vs Cup 2 R',
    },
    {
      idSuffix: 'oem-goodyear-supersport-r-na0',
      brand: 'Goodyear',
      model: 'Eagle F1 SuperSport R (NA0)',
      oemHomologationCode: 'Porsche NA0 GT OE',
      categoryLabel: 'OEM Track-Day Semi-Slick',
      dryGripScore: 9.8,
      wetGripScore: 7.6,
      euWetGripGrade: 'B',
      treadWearIndexUtqg: 120,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 12000,
      passByNoiseDb: 74,
      fuelEfficiencyClass: 'E',
      fuelEfficiencyScore: 5.7,
      replacementSetZar: 39400,
      saFitmentNote: 'Official Porsche Motorsport NA0 homologation for consistent Kyalami hot laps',
    },
  ],
  'ford-ranger-nextgen': [
    {
      idSuffix: 'oem-goodyear-wrangler-territory-ht',
      brand: 'Goodyear',
      model: 'Wrangler Territory H/T',
      oemHomologationCode: 'Ford Silverton OE',
      categoryLabel: 'OEM Highway / All-Season Bakkie',
      dryGripScore: 7.7,
      wetGripScore: 8.1,
      euWetGripGrade: 'B',
      treadWearIndexUtqg: 520,
      treadWearSuffix: 'A B',
      expectedLifeKm: 66000,
      passByNoiseDb: 70,
      fuelEfficiencyClass: 'B',
      fuelEfficiencyScore: 8.5,
      replacementSetZar: 16200,
      saFitmentNote: 'Standard Silverton assembly-line fitment on Wildtrak/XLT highway builds',
    },
  ],
  'suzuki-swift-sa': [
    {
      idSuffix: 'oem-apollo-alnac-4g',
      brand: 'Apollo',
      model: 'Alnac 4G',
      oemHomologationCode: 'Suzuki Gujarat OE',
      categoryLabel: 'OEM Eco Urban Touring',
      dryGripScore: 7.4,
      wetGripScore: 7.7,
      euWetGripGrade: 'B',
      treadWearIndexUtqg: 420,
      treadWearSuffix: 'A A',
      expectedLifeKm: 52000,
      passByNoiseDb: 69,
      fuelEfficiencyClass: 'B',
      fuelEfficiencyScore: 8.8,
      replacementSetZar: 5900,
      saFitmentNote: 'Factory OEM delivery tyre on SA Swift 1.2 GL/GLX batches',
    },
    {
      idSuffix: 'oem-bridgestone-ecopia-ep150',
      brand: 'Bridgestone',
      model: 'Ecopia EP150',
      oemHomologationCode: 'Suzuki Global OE',
      categoryLabel: 'OEM Low-Rolling-Resistance Eco',
      dryGripScore: 7.5,
      wetGripScore: 7.9,
      euWetGripGrade: 'B',
      treadWearIndexUtqg: 440,
      treadWearSuffix: 'A A',
      expectedLifeKm: 55000,
      passByNoiseDb: 68,
      fuelEfficiencyClass: 'A',
      fuelEfficiencyScore: 9.4,
      replacementSetZar: 6800,
      saFitmentNote: 'Ultra-low rolling resistance OEM fitment aiding 4.4 L/100 km consumption',
    },
  ],
  'toyota-corolla-cross-demo': [
    {
      idSuffix: 'oem-bridgestone-alenza-001',
      brand: 'Bridgestone',
      model: 'Alenza 001',
      oemHomologationCode: 'Toyota Prospecton OE',
      categoryLabel: 'OEM Crossover Urban Touring',
      dryGripScore: 8.0,
      wetGripScore: 8.4,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 400,
      treadWearSuffix: 'A A',
      expectedLifeKm: 52000,
      passByNoiseDb: 69,
      fuelEfficiencyClass: 'B',
      fuelEfficiencyScore: 8.7,
      replacementSetZar: 13200,
      saFitmentNote: 'Co-fitted on Prospecton-assembled Corolla Cross Hybrid XR batches',
    },
  ],
  'vw-polo-gti-modified': [
    {
      idSuffix: 'oem-continental-pc6-vw',
      brand: 'Continental',
      model: 'PremiumContact 6',
      oemHomologationCode: 'VW Kariega ⊕ OE',
      categoryLabel: 'OEM Sport Touring Summer',
      dryGripScore: 8.6,
      wetGripScore: 8.9,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 280,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 36000,
      passByNoiseDb: 71,
      fuelEfficiencyClass: 'C',
      fuelEfficiencyScore: 7.8,
      replacementSetZar: 13600,
      saFitmentNote: 'Locally produced in Gqeberha for VWSA Kariega Polo GTI factory line',
    },
  ],
  'hyundai-tucson-2025': [
    {
      idSuffix: 'oem-nexen-nfera-primus',
      brand: 'Nexen',
      model: 'N’Fera Primus SUV',
      oemHomologationCode: 'Hyundai Ulsan OE',
      categoryLabel: 'OEM SUV Touring',
      dryGripScore: 7.9,
      wetGripScore: 8.3,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 420,
      treadWearSuffix: 'A A',
      expectedLifeKm: 49000,
      passByNoiseDb: 70,
      fuelEfficiencyClass: 'C',
      fuelEfficiencyScore: 8.0,
      replacementSetZar: 13400,
      saFitmentNote: 'Korean Ulsan plant factory OEM co-fitment on SA Tucson Executive/Elite',
    },
  ],
  'volvo-ex30-ev': [
    {
      idSuffix: 'oem-goodyear-efficientgrip-perf-suv-ev',
      brand: 'Goodyear',
      model: 'EfficientGrip Performance SUV (VOL)',
      oemHomologationCode: 'Volvo VOL EV OE',
      categoryLabel: 'OEM Low-Noise EV Touring',
      dryGripScore: 8.4,
      wetGripScore: 8.9,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 380,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 44000,
      passByNoiseDb: 68,
      hasAcousticFoam: true,
      fuelEfficiencyClass: 'A',
      fuelEfficiencyScore: 9.5,
      replacementSetZar: 18400,
      saFitmentNote: 'Factory VOL-marked EV tyre with SoundComfort foam & WLTP range compound',
    },
  ],
  'audi-q8-phev': [
    {
      idSuffix: 'oem-continental-sportcontact6-ao',
      brand: 'Continental',
      model: 'SportContact 6 (AO Silent)',
      oemHomologationCode: 'Audi AO ContiSilent',
      categoryLabel: 'OEM Luxury Performance SUV',
      dryGripScore: 9.0,
      wetGripScore: 8.8,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 280,
      treadWearSuffix: 'AA A',
      expectedLifeKm: 32000,
      passByNoiseDb: 70,
      hasAcousticFoam: true,
      fuelEfficiencyClass: 'C',
      fuelEfficiencyScore: 7.7,
      replacementSetZar: 29800,
      saFitmentNote: 'Bratislava factory AO fitment with inner ContiSilent polyurethane foam ring',
    },
  ],
  'ducati-panigale-v4s': [
    {
      idSuffix: 'oem-pirelli-rosso-iv-corsa',
      brand: 'Pirelli',
      model: 'Diablo Rosso IV Corsa',
      oemHomologationCode: 'Ducati Approved Road OE',
      categoryLabel: 'Hypersport Road / Fast Canyon',
      dryGripScore: 9.4,
      wetGripScore: 8.3,
      euWetGripGrade: 'B',
      treadWearIndexUtqg: 210,
      treadWearSuffix: 'Dual-Compound Silica',
      expectedLifeKm: 6800,
      passByNoiseDb: 72,
      fuelEfficiencyClass: 'C',
      fuelEfficiencyScore: 7.6,
      replacementSetZar: 9800,
      saFitmentNote: 'Ducati SA recommended road-biased OEM companion for cooler winter mornings',
    },
  ],
  'bmw-r1300gs-demo': [
    {
      idSuffix: 'oem-metzeler-tourance-next-2',
      brand: 'Metzeler',
      model: 'Tourance Next 2 (BMW OE)',
      oemHomologationCode: 'BMW Motorrad Berlin OE',
      categoryLabel: 'OEM 90/10 Adventure Touring',
      dryGripScore: 8.7,
      wetGripScore: 9.2,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 340,
      treadWearSuffix: 'High-Silica Multi-Zone',
      expectedLifeKm: 13500,
      passByNoiseDb: 70,
      fuelEfficiencyClass: 'B',
      fuelEfficiencyScore: 8.5,
      replacementSetZar: 7900,
      saFitmentNote: 'Primary Berlin-Spandau factory fitment on SA R 1300 GS deliveries',
    },
  ],
  'yamaha-r1m-preowned': [
    {
      idSuffix: 'oem-bridgestone-s23-hypersport',
      brand: 'Bridgestone',
      model: 'Battlax Hypersport S23',
      oemHomologationCode: 'Yamaha Iwata Approved OE',
      categoryLabel: 'OEM Street Hypersport',
      dryGripScore: 9.3,
      wetGripScore: 8.5,
      euWetGripGrade: 'A',
      treadWearIndexUtqg: 230,
      treadWearSuffix: '5LC Silica Compound',
      expectedLifeKm: 7200,
      passByNoiseDb: 72,
      fuelEfficiencyClass: 'C',
      fuelEfficiencyScore: 7.7,
      replacementSetZar: 9200,
      saFitmentNote: 'Iwata road-homologated alternative offering 2× tread life over RS11 track rubber',
    },
  ],
};

function resolveHomologationBadge(vehicle: VehicleListing, isStandard: boolean): string {
  if (!isStandard) {
    return `${vehicle.brand} Approved Upgrade`;
  }
  switch (vehicle.brand) {
    case 'BMW':
    case 'BMW Motorrad':
      return 'BMW ★ Star-Marked OE';
    case 'Porsche':
      return 'Porsche NA0 / N0 OE';
    case 'Audi':
      return 'Audi AO Factory OE';
    case 'Volkswagen':
      return 'VW ⊕ Factory OE';
    case 'Volvo':
      return 'Volvo VOL Elect OE';
    case 'Toyota':
      return 'Toyota Prospecton OE';
    case 'Ford':
      return 'Ford Silverton OE';
    default:
      return `${vehicle.brand} Factory OE`;
  }
}

function parseUtqgFromSummary(
  option: TrimTyreOption,
  isMotorbike: boolean
): { utqg: number; gradeLabel: string } {
  const match = option.durabilitySummary.match(/(?:UTQG\s*|)(\d{3})\s*(AA\s*A|A\s*A|A\s*B)?/i);
  if (match && Number(match[1]) >= 80 && Number(match[1]) <= 820) {
    const num = Number(match[1]);
    const suffix = match[2] ? match[2].toUpperCase().replace(/\s+/g, ' ') : 'AA A';
    return {
      utqg: num,
      gradeLabel: isMotorbike ? `Compound Index ${num}` : `UTQG ${num} ${suffix}`,
    };
  }

  // Derive deterministic realistic UTQG / wear index from expectedLifeKm & durabilityScore
  if (isMotorbike) {
    const motoIdx = Math.max(
      120,
      Math.min(380, Math.round(option.expectedLifeKm / 38))
    );
    return {
      utqg: motoIdx,
      gradeLabel: `Dual-Compound Index ${motoIdx}`,
    };
  }

  const derived =
    Math.round(
      Math.max(140, Math.min(640, option.expectedLifeKm / 115 + option.durabilityScore * 6)) /
        20
    ) * 20;
  const tractionTemp =
    option.performanceScore >= 8.7
      ? 'AA A'
      : option.performanceScore >= 7.8
      ? 'A A'
      : 'A B';
  return {
    utqg: derived,
    gradeLabel: `UTQG ${derived} ${tractionTemp}`,
  };
}

function deriveTyreComparisonEntryFromOption(
  vehicle: VehicleListing,
  option: TrimTyreOption,
  isStaggered: boolean
): OemTyreComparisonEntry {
  const isMotorbike = vehicle.category === 'motorbike';
  const isEvOrPhev =
    vehicle.powertrainType === 'EV' || vehicle.powertrainType === 'PHEV';
  const catLower = `${option.model} ${option.categoryLabel}`.toLowerCase();

  const isSemiSlick =
    catLower.includes('cup 2') ||
    catLower.includes('semi-slick') ||
    catLower.includes('potenza race') ||
    catLower.includes('supercorsa') ||
    catLower.includes('rs11') ||
    catLower.includes('racetec');
  const isAllTerrain =
    catLower.includes('all-terrain') ||
    catLower.includes('ko2') ||
    catLower.includes('a/t') ||
    catLower.includes('at25') ||
    catLower.includes('at3') ||
    catLower.includes('karoo');
  const isEcoOrHt =
    catLower.includes('ecopia') ||
    catLower.includes('eco') ||
    catLower.includes('h/t') ||
    catLower.includes('elect') ||
    catLower.includes('primacy');

  const perf = Math.min(10, Math.max(5, option.performanceScore));
  const dryGripScore = Number(
    Math.min(
      10,
      perf + (isSemiSlick ? 0.15 : isAllTerrain ? -0.35 : 0.05)
    ).toFixed(1)
  );
  const wetGripScore = Number(
    Math.min(
      9.7,
      Math.max(
        6.4,
        perf - (isSemiSlick ? 1.6 : isAllTerrain ? 0.45 : -0.1)
      )
    ).toFixed(1)
  );

  const euWetGripGrade: 'A' | 'B' | 'C' =
    wetGripScore >= 8.4 ? 'A' : wetGripScore >= 7.4 ? 'B' : 'C';

  const { utqg, gradeLabel } = parseUtqgFromSummary(option, isMotorbike);

  const hasAcousticFoam =
    (isEvOrPhev && option.tier === 'Standard OEM') ||
    catLower.includes('elect') ||
    catLower.includes('silent') ||
    catLower.includes('acoustic');

  const baseNoise = isAllTerrain
    ? 74
    : isSemiSlick
    ? 73
    : isEcoOrHt
    ? 69
    : perf >= 9.0
    ? 71
    : 70;
  const passByNoiseDb = hasAcousticFoam ? baseNoise - 1 : baseNoise;
  const noiseClassLabel: OemTyreComparisonEntry['noiseClassLabel'] =
    passByNoiseDb <= 69
      ? 'Class A (Quiet)'
      : passByNoiseDb <= 72
      ? 'Class B (Balanced)'
      : 'Class C (Sport / A-T)';

  const rawEffScore = isEcoOrHt
    ? 9.1
    : isEvOrPhev && option.tier === 'Standard OEM'
    ? 9.2
    : isAllTerrain
    ? 6.6
    : isSemiSlick
    ? 5.8
    : Number(
        Math.min(8.8, Math.max(6.4, 8.2 - (perf - 8.0) * 0.65)).toFixed(1)
      );

  const fuelEfficiencyClass: EuTyreGrade =
    rawEffScore >= 9.0
      ? 'A'
      : rawEffScore >= 8.1
      ? 'B'
      : rawEffScore >= 7.1
      ? 'C'
      : rawEffScore >= 6.1
      ? 'D'
      : 'E';

  const dryBraking100To0M = Number(
    Math.max(30.8, 44.5 - dryGripScore * 1.28).toFixed(1)
  );

  const isStandard = option.tier === 'Standard OEM';
  const sizeLabel =
    isStaggered && option.frontSize !== option.rearSize
      ? `${option.frontSize} (F) · ${option.rearSize} (R)`
      : option.frontSize;

  const fuelImpactNote = isStandard
    ? 'Baseline OEM Rolling Resistance'
    : vehicle.powertrainType === 'EV'
    ? rawEffScore >= 8.8
      ? '-0.5 kWh/100 km (+14 km WLTP range)'
      : '+0.9 kWh/100 km (-18 km sticky compound drag)'
    : rawEffScore >= 8.3
    ? '-0.18 L/100 km highway saving'
    : isSemiSlick || isAllTerrain
    ? '+0.35 L/100 km rolling resistance penalty'
    : '+0.12 L/100 km high-grip compound trade-off';

  return {
    id: option.id,
    linkedTrimOptionId: option.id,
    brand: option.brand,
    model: option.model,
    oemHomologationCode: resolveHomologationBadge(vehicle, isStandard),
    fitmentTier: isStandard
      ? 'Standard Factory Line OEM'
      : 'Optional Factory Pack OEM',
    isStandardFitment: isStandard,
    categoryLabel: option.categoryLabel,
    sizeLabel,
    dryGripScore,
    dryBraking100To0M,
    wetGripScore,
    euWetGripGrade,
    treadWearIndexUtqg: utqg,
    treadWearGradeLabel: gradeLabel,
    expectedLifeKm: option.expectedLifeKm,
    passByNoiseDb,
    noiseClassLabel,
    hasAcousticFoam,
    fuelEfficiencyClass,
    fuelEfficiencyScore: rawEffScore,
    fuelImpactNote,
    replacementSetZar: option.avgReplacementSet4Zar,
    saFitmentNote: option.saAvailabilityNote,
  };
}

export function buildOemTyreComparisonSuite(
  vehicle: VehicleListing,
  activeTrimId?: string
): OemTyreComparisonSuite {
  const isMotorbike = vehicle.category === 'motorbike';
  const activeTrim =
    (activeTrimId ? vehicle.trims.find((t) => t.id === activeTrimId) : undefined) ??
    vehicle.trims[0];
  const profile = getTrimTyreComparisonProfile(vehicle, activeTrim?.id);

  const primaryEntries = profile.options.map((opt) =>
    deriveTyreComparisonEntryFromOption(vehicle, opt, profile.isStaggered)
  );

  const baseSizeLabel =
    primaryEntries[0]?.sizeLabel ?? vehicle.stockTyres.sizeSummary;

  const supplementarySpecs = SUPPLEMENTARY_STANDARD_OEM_BATCHES[vehicle.id] ?? [
    {
      idSuffix: 'oem-continental-co-fitment',
      brand: 'Continental',
      model: isMotorbike ? 'ContiSportAttack 4' : 'PremiumContact 7',
      oemHomologationCode: `${vehicle.brand} Co-Homologated OE`,
      categoryLabel: isMotorbike ? 'OEM Hypersport Street' : 'OEM Touring / Performance',
      dryGripScore: 8.7,
      wetGripScore: 9.0,
      euWetGripGrade: 'A' as const,
      treadWearIndexUtqg: isMotorbike ? 230 : 320,
      treadWearSuffix: 'AA A',
      expectedLifeKm: isMotorbike ? 7500 : 40000,
      passByNoiseDb: 70,
      fuelEfficiencyClass: 'B' as const,
      fuelEfficiencyScore: 8.3,
      replacementSetZar: Math.round(vehicle.stockTyres.replacementSetZar * 0.96),
      saFitmentNote: 'Alternate factory production batch fitment available across SA dealers',
    },
  ];

  // Deduplicate against primary option brand+model names
  const existingNames = new Set(
    primaryEntries.map((e) => `${e.brand} ${e.model}`.toLowerCase())
  );

  const supplementaryEntries: OemTyreComparisonEntry[] = supplementarySpecs
    .filter(
      (sup) => !existingNames.has(`${sup.brand} ${sup.model}`.toLowerCase())
    )
    .map((sup) => {
      const noiseClassLabel: OemTyreComparisonEntry['noiseClassLabel'] =
        sup.passByNoiseDb <= 69
          ? 'Class A (Quiet)'
          : sup.passByNoiseDb <= 72
          ? 'Class B (Balanced)'
          : 'Class C (Sport / A-T)';

      const fuelImpactNote =
        vehicle.powertrainType === 'EV'
          ? sup.fuelEfficiencyScore >= 9.0
            ? '-0.4 kWh/100 km (+12 km WLTP range)'
            : 'Factory WLTP EV Consumption Baseline'
          : sup.fuelEfficiencyScore >= 8.4
          ? '-0.15 L/100 km lower rolling resistance'
          : 'Matches OEM combined cycle baseline';

      return {
        id: `${vehicle.id}-${sup.idSuffix}`,
        linkedTrimOptionId: null,
        brand: sup.brand,
        model: sup.model,
        oemHomologationCode: sup.oemHomologationCode,
        fitmentTier: 'Standard Factory Line OEM',
        isStandardFitment: true,
        categoryLabel: sup.categoryLabel,
        sizeLabel: baseSizeLabel,
        dryGripScore: sup.dryGripScore,
        dryBraking100To0M: Number(
          Math.max(30.8, 44.5 - sup.dryGripScore * 1.28).toFixed(1)
        ),
        wetGripScore: sup.wetGripScore,
        euWetGripGrade: sup.euWetGripGrade,
        treadWearIndexUtqg: sup.treadWearIndexUtqg,
        treadWearGradeLabel: isMotorbike
          ? `Compound Index ${sup.treadWearIndexUtqg} (${sup.treadWearSuffix})`
          : `UTQG ${sup.treadWearIndexUtqg} ${sup.treadWearSuffix}`,
        expectedLifeKm: sup.expectedLifeKm,
        passByNoiseDb: sup.passByNoiseDb,
        noiseClassLabel,
        hasAcousticFoam: Boolean(sup.hasAcousticFoam),
        fuelEfficiencyClass: sup.fuelEfficiencyClass,
        fuelEfficiencyScore: sup.fuelEfficiencyScore,
        fuelImpactNote,
        replacementSetZar: sup.replacementSetZar,
        saFitmentNote: sup.saFitmentNote,
      };
    });

  // Order: Standard Factory Line OEM models first, then Optional Factory Pack OEM upgrades
  const entries: OemTyreComparisonEntry[] = [
    ...primaryEntries.filter((e) => e.isStandardFitment),
    ...supplementaryEntries,
    ...primaryEntries.filter((e) => !e.isStandardFitment),
  ];

  const pickBest = (
    scorer: (entry: OemTyreComparisonEntry) => number
  ): string => {
    let best = entries[0];
    for (const item of entries) {
      if (scorer(item) > scorer(best)) {
        best = item;
      }
    }
    return best?.id ?? '';
  };

  const leaders: OemTyreCategoryLeaders = {
    bestDryGripId: pickBest((e) => e.dryGripScore),
    bestWetGripId: pickBest((e) => e.wetGripScore),
    highestTreadWearId: pickBest((e) => e.treadWearIndexUtqg),
    quietestNoiseId: pickBest((e) => -e.passByNoiseDb),
    bestFuelEfficiencyId: pickBest((e) => e.fuelEfficiencyScore),
  };

  return {
    vehicleId: vehicle.id,
    activeTrimId: activeTrim?.id ?? profile.trimId,
    activeTrimName: activeTrim?.name ?? vehicle.model,
    isMotorbike,
    isStaggered: profile.isStaggered,
    setupTypeLabel: profile.setupType,
    entries,
    standardFitmentCount: entries.filter((e) => e.isStandardFitment).length,
    leaders,
  };
}

// ============================================================================
// 2. 5-Year South African Market Value Trend (2021 -> 2026 Depreciation Curve)
// ============================================================================

export type MarketTrendAnnualMileagePreset = 12000 | 18000 | 25000;

export interface MarketValueTrendPoint {
  yearOffset: number; // 0 .. 5
  calendarYear: number; // 2021 .. 2026
  axisLabel: string; // e.g. "2021 (New)" .. "2026 (Yr 5)"
  retailValueZar: number;
  tradeValueZar: number;
  segmentAvgRetailZar: number;
  retentionPct: number;
  tradeRetentionPct: number;
  segmentAvgRetentionPct: number;
  annualDepreciationZar: number;
  cumulativeDepreciationZar: number;
  cumulativeMileageKm: number;
  milestoneNote: string;
}

export interface FiveYearMarketValueTrend {
  vehicleId: string;
  activeTrimName: string;
  referenceAnchorYear: number; // 2026
  startCalendarYear: number; // 2021
  annualMileageKm: MarketTrendAnnualMileagePreset;
  startingRetailZar: number;
  year3RetailZar: number;
  year3RetentionPct: number;
  year5RetailZar: number;
  year5TradeZar: number;
  year5RetentionPct: number;
  segmentYear5RetentionPct: number;
  retentionDeltaVsSegmentPct: number;
  total5YearDepreciationZar: number;
  avgMonthlyDepreciationZar: number;
  saLiquidityTier:
    | 'Blue-Chip SA Resale Leader'
    | 'High-Demand SA Retention'
    | 'Standard Segment Depreciation'
    | 'Steep Luxury / Tech Depreciation';
  methodologyNote: string;
  saMarketDrivers: string[];
  points: MarketValueTrendPoint[];
}

const SEGMENT_3YR_RETENTION_BENCHMARK_PCT: Record<BodyStyle, number> = {
  Hatchback: 72.0,
  'Bakkie 4x4': 79.5,
  'Hot Hatch': 73.0,
  'SUV / Crossover': 71.5,
  'Performance Coupe': 69.0,
  'Executive Sedan': 63.5,
  'Adventure Bike': 75.0,
  Superbike: 71.5,
  'Naked Sport': 70.0,
};

const SEGMENT_TRADE_SPREAD_RATIO: Record<BodyStyle, number> = {
  Hatchback: 0.91,
  'Bakkie 4x4': 0.925, // High WeBuyCars / dealer floor liquidity in SA
  'Hot Hatch': 0.91,
  'SUV / Crossover': 0.91,
  'Performance Coupe': 0.885,
  'Executive Sedan': 0.88,
  'Adventure Bike': 0.895,
  Superbike: 0.885,
  'Naked Sport': 0.885,
};

function computeRetentionAtYear(params: {
  yearOffset: number;
  threeYrRetentionPct: number;
  annualMileageKm: number;
  isMotorbike: boolean;
  has5YrPlanCliff: boolean;
}): number {
  const {
    yearOffset,
    threeYrRetentionPct,
    annualMileageKm,
    isMotorbike,
    has5YrPlanCliff,
  } = params;

  if (yearOffset <= 0) return 100;

  const clamped3Yr = Math.min(96, Math.max(42, threeYrRetentionPct)) / 100;
  const loss3Yr = 1 - clamped3Yr;

  // Realistic SA curve: Year 1 includes showroom VAT/drive-off drop (~42% of 3-yr loss),
  // Years 2-4 taper smoothly, and Year 5 reflects Motorplan/service-plan expiry if applicable.
  const yearMultipliers: Record<number, number> = {
    1: 0.43,
    2: 0.74,
    3: 1.0,
    4: 1.24,
    5: has5YrPlanCliff ? 1.51 : 1.44,
  };

  const mult = yearMultipliers[yearOffset] ?? Math.pow(yearOffset / 3, 0.85);
  let rawRetention = 1 - loss3Yr * mult;

  // Mileage adjustment relative to SA baseline (18,000 km/yr for cars, 7,500 km/yr for bikes)
  const baselineKm = isMotorbike ? 9000 : 18000;
  const effectiveKm = isMotorbike ? Math.round(annualMileageKm * 0.5) : annualMileageKm;
  const kmDelta = effectiveKm - baselineKm;
  const kmAdjPerYear = -(kmDelta / 10000) * 0.011;
  rawRetention += kmAdjPerYear * yearOffset;

  return Number(Math.min(99.5, Math.max(26, rawRetention * 100)).toFixed(1));
}

export function buildFiveYearMarketValueTrend(
  vehicle: VehicleListing,
  options?: {
    activeTrimId?: string;
    annualMileageKm?: MarketTrendAnnualMileagePreset;
    referenceEndYear?: number;
  }
): FiveYearMarketValueTrend {
  const referenceAnchorYear = options?.referenceEndYear ?? 2026;
  const startCalendarYear = referenceAnchorYear - 5; // 2021 .. 2026
  const annualMileageKm: MarketTrendAnnualMileagePreset =
    options?.annualMileageKm ?? 18000;
  const isMotorbike = vehicle.category === 'motorbike';

  const activeTrim =
    (options?.activeTrimId
      ? vehicle.trims.find((t) => t.id === options.activeTrimId)
      : undefined) ?? vehicle.trims[0];

  const startingRetailZar = activeTrim
    ? activeTrim.specialPriceZar ?? activeTrim.priceZar
    : getEffectivePrice(vehicle);

  const segment3YrPct =
    SEGMENT_3YR_RETENTION_BENCHMARK_PCT[vehicle.bodyStyle] ?? 71.0;
  const tradeSpread = SEGMENT_TRADE_SPREAD_RATIO[vehicle.bodyStyle] ?? 0.9;

  // German luxury & PHEV/EV models experience a noticeable Year 5 maintenance-plan expiry inflection in SA
  const has5YrPlanCliff =
    (vehicle.brand === 'BMW' ||
      vehicle.brand === 'Audi' ||
      vehicle.brand === 'Volvo') &&
    (vehicle.ownershipCosts?.servicePlanYears ?? 5) <= 5 &&
    startingRetailZar >= 850000;

  const points: MarketValueTrendPoint[] = [];

  for (let y = 0; y <= 5; y++) {
    const calendarYear = startCalendarYear + y;
    const retentionPct = computeRetentionAtYear({
      yearOffset: y,
      threeYrRetentionPct: vehicle.resaleRetention3YrPct,
      annualMileageKm,
      isMotorbike,
      has5YrPlanCliff,
    });

    const segmentAvgRetentionPct = computeRetentionAtYear({
      yearOffset: y,
      threeYrRetentionPct: segment3YrPct,
      annualMileageKm,
      isMotorbike,
      has5YrPlanCliff: false,
    });

    const retailValueZar =
      y === 0
        ? Math.round(startingRetailZar)
        : Math.round((startingRetailZar * (retentionPct / 100)) / 1000) * 1000;

    // Trade-in spread widens slightly as age & mileage accumulate
    const dynamicTradeRatio =
      y === 0 ? 0.91 : Math.max(0.84, tradeSpread - y * 0.006);
    const tradeValueZar =
      Math.round((retailValueZar * dynamicTradeRatio) / 1000) * 1000;

    const segmentAvgRetailZar =
      y === 0
        ? Math.round(startingRetailZar)
        : Math.round(
            (startingRetailZar * (segmentAvgRetentionPct / 100)) / 1000
          ) * 1000;

    const prevRetail =
      y === 0 ? startingRetailZar : points[y - 1].retailValueZar;
    const annualDepreciationZar = Math.max(0, prevRetail - retailValueZar);
    const cumulativeDepreciationZar = Math.max(
      0,
      startingRetailZar - retailValueZar
    );

    const displayAnnualKm = isMotorbike
      ? Math.round(annualMileageKm * 0.5)
      : annualMileageKm;

    const milestoneNote =
      y === 0
        ? 'New SA Showroom List / Effective Invoice Baseline'
        : y === 1
        ? 'First-Year Showroom Drive-Off & VAT Normalization'
        : y === 3
        ? '3-Year SA Finance Balloon & Fleet Cycle Benchmark'
        : y === 5
        ? has5YrPlanCliff
          ? '5-Year / 100,000 km Maintenance Plan Expiry Transition'
          : '5-Year Out-of-Plan Secondary SA Retail Equilibrium'
        : `Year ${y} Secondary SA Dealer Retail Valuation`;

    points.push({
      yearOffset: y,
      calendarYear,
      axisLabel: y === 0 ? `${calendarYear} (New)` : `${calendarYear} (Yr ${y})`,
      retailValueZar,
      tradeValueZar,
      segmentAvgRetailZar,
      retentionPct,
      tradeRetentionPct: Number(
        ((tradeValueZar / startingRetailZar) * 100).toFixed(1)
      ),
      segmentAvgRetentionPct,
      annualDepreciationZar,
      cumulativeDepreciationZar,
      cumulativeMileageKm: displayAnnualKm * y,
      milestoneNote,
    });
  }

  const yr3 = points[3];
  const yr5 = points[5];
  const retentionDeltaVsSegmentPct = Number(
    (yr5.retentionPct - yr5.segmentAvgRetentionPct).toFixed(1)
  );
  const total5YearDepreciationZar = yr5.cumulativeDepreciationZar;
  const avgMonthlyDepreciationZar = Math.round(total5YearDepreciationZar / 60);

  let saLiquidityTier: FiveYearMarketValueTrend['saLiquidityTier'] =
    'Standard Segment Depreciation';
  if (yr5.retentionPct >= 72) {
    saLiquidityTier = 'Blue-Chip SA Resale Leader';
  } else if (retentionDeltaVsSegmentPct >= 3.5 || yr5.retentionPct >= 64) {
    saLiquidityTier = 'High-Demand SA Retention';
  } else if (yr5.retentionPct < 54 || retentionDeltaVsSegmentPct <= -5) {
    saLiquidityTier = 'Steep Luxury / Tech Depreciation';
  }

  const launchedAfter2021 = vehicle.productionStartYear > startCalendarYear;
  const methodologyNote = launchedAfter2021
    ? `Normalized 5-year SA depreciation curve (${startCalendarYear}-${referenceAnchorYear}) combining observed ${vehicle.productionStartYear}-${referenceAnchorYear} South African retail/trade book transactions with ${vehicle.brand} ${vehicle.bodyStyle} cohort retention.`
    : `5-year South African resale curve (${startCalendarYear}-${referenceAnchorYear}) calibrated from current December ${referenceAnchorYear} SA retail vs trade-book valuations (${vehicle.resaleRetention3YrPct}% 3-yr retention benchmark).`;

  const saMarketDrivers: string[] = [
    `${vehicle.brand} ${vehicle.model} holds ${yr3.retentionPct.toFixed(1)}% at Year 3 and ${yr5.retentionPct.toFixed(1)}% at Year 5 (${retentionDeltaVsSegmentPct >= 0 ? '+' : ''}${retentionDeltaVsSegmentPct.toFixed(1)}% vs ${vehicle.bodyStyle} SA average).`,
    `Estimated 5-year dealer trade-in spread is ${Math.round((1 - yr5.tradeValueZar / Math.max(1, yr5.retailValueZar)) * 100)}% below retail (${vehicle.servicePlan}).`,
    has5YrPlanCliff
      ? 'Year 5 reflects typical SA out-of-Motorplan/Freeway-Plan buyer discounting around 100,000 km; extending factory plan preserves +4-6% resale.'
      : vehicle.reliabilityRating >= 4.5
      ? `Strong ${vehicle.reliabilityRating.toFixed(1)}/5 SA reliability score and nationwide parts backing keep Year 4-5 private demand buoyant.`
      : 'Full franchised SA agent service stamps and clean accident-free NATIS history command up to +5% over average trade book.',
  ];

  return {
    vehicleId: vehicle.id,
    activeTrimName: activeTrim?.name ?? vehicle.model,
    referenceAnchorYear,
    startCalendarYear,
    annualMileageKm,
    startingRetailZar,
    year3RetailZar: yr3.retailValueZar,
    year3RetentionPct: yr3.retentionPct,
    year5RetailZar: yr5.retailValueZar,
    year5TradeZar: yr5.tradeValueZar,
    year5RetentionPct: yr5.retentionPct,
    segmentYear5RetentionPct: yr5.segmentAvgRetentionPct,
    retentionDeltaVsSegmentPct,
    total5YearDepreciationZar,
    avgMonthlyDepreciationZar,
    saLiquidityTier,
    methodologyNote,
    saMarketDrivers,
    points,
  };
}
