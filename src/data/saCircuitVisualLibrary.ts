import {
  TrimTyreComparisonProfile,
  TrimTyreOption,
  VehicleListing,
} from '../types/vehicle';
import { computeTyreMetricsBreakdown } from '../utils/calculations';

// ============================================================================
// 1. D3.js Tire Grip & Longevity Radar Chart Pure Logic
// ============================================================================

export type TyreRadarAxisKey =
  | 'dryGrip'
  | 'wetBraking'
  | 'lateralStability'
  | 'thermalFadeResistance'
  | 'treadLongevity'
  | 'wearCostEfficiency';

export interface TyreRadarAxisPoint {
  key: TyreRadarAxisKey;
  label: string;
  shortLabel: string;
  category: 'Grip & Handling' | 'Longevity & Value';
  factoryScore: number; // 0 to 10
  aftermarketScore: number; // 0 to 10
  delta: number; // aftermarketScore - factoryScore
  unitNote: string;
}

export interface TyreRadarComparisonResult {
  factoryTyre: TrimTyreOption;
  aftermarketTyre: TrimTyreOption;
  aftermarketOptions: TrimTyreOption[];
  axes: TyreRadarAxisPoint[];
  gripGainAvg: number;
  longevityDeltaAvg: number;
  summaryVerdict: string;
}

function clamp10(value: number): number {
  return Number(Math.min(10, Math.max(1.5, value)).toFixed(1));
}

function computeSingleTyreRadarScores(
  option: TrimTyreOption,
  isStaggered: boolean,
  isMotorbike: boolean
): Record<TyreRadarAxisKey, number> {
  const breakdown = computeTyreMetricsBreakdown(option, isStaggered, isMotorbike);
  const catLower = `${option.categoryLabel} ${option.model}`.toLowerCase();

  const isSemiSlick =
    catLower.includes('semi-slick') ||
    catLower.includes('cup 2') ||
    catLower.includes('trofeo') ||
    catLower.includes('potenza race') ||
    catLower.includes('ad09') ||
    catLower.includes('corsa') ||
    catLower.includes('supercorsa') ||
    catLower.includes('racetec');

  const isMaxPerf =
    catLower.includes('max performance') ||
    catLower.includes('uuhp') ||
    catLower.includes('pilot sport') ||
    catLower.includes('sportcontact') ||
    catLower.includes('p zero') ||
    catLower.includes('s005');

  const isAllTerrain =
    catLower.includes('all-terrain') ||
    catLower.includes('ko2') ||
    catLower.includes('grabber') ||
    catLower.includes('geolandar') ||
    catLower.includes('discoverer') ||
    catLower.includes('wildpeak') ||
    catLower.includes('karoo');

  const dryGrip = clamp10(breakdown.dryGripScore);
  const wetBraking = clamp10(breakdown.wetBrakingScore);

  const lateralStability = clamp10(
    option.performanceScore +
      (isSemiSlick ? 0.3 : isMaxPerf ? 0.15 : isAllTerrain ? -0.2 : 0) +
      (isStaggered ? 0.15 : 0)
  );

  const thermalFadeResistance = clamp10(
    option.performanceScore +
      (isSemiSlick ? 0.4 : isMaxPerf ? 0.1 : isAllTerrain ? 0.05 : -0.35)
  );

  const treadLongevity = clamp10(option.durabilityScore);

  // Normalize SA cost per 1,000 km onto a 1.5-10 efficiency scale (lower R/1000km -> higher score)
  // Typical range: R90/1000km (10/10) up to R1,400+/1000km (2.0/10)
  const rawCostEff = 10.4 - breakdown.costPer1000KmZar / 145;
  const wearCostEfficiency = clamp10(rawCostEff);

  return {
    dryGrip,
    wetBraking,
    lateralStability,
    thermalFadeResistance,
    treadLongevity,
    wearCostEfficiency,
  };
}

export function computeFactoryVsAftermarketTyreRadar(
  vehicle: VehicleListing,
  trimTyreProfile: TrimTyreComparisonProfile,
  selectedAftermarketOptionId?: string | null
): TyreRadarComparisonResult {
  const isMotorbike = vehicle.category === 'motorbike';
  const options = trimTyreProfile.options;

  const factoryTyre: TrimTyreOption =
    options.find((opt) => opt.tier === 'Standard OEM') ?? options[0];

  const rawAftermarketOptions = options.filter((opt) => opt.id !== factoryTyre.id);

  // If a profile only has 1 option, synthesize a realistic SA aftermarket upgrade option so radar comparison always has two distinct polygons
  const aftermarketOptions: TrimTyreOption[] =
    rawAftermarketOptions.length > 0
      ? rawAftermarketOptions
      : [
          {
            id: `${factoryTyre.id}-aftermarket-ps5`,
            tier: 'Optional Factory / SA Upgrade',
            brand: 'Michelin',
            model:
              vehicle.bodyStyle === 'Bakkie 4x4'
                ? 'BFGoodrich All-Terrain T/A KO2'
                : 'Pilot Sport 5 (SA Performance Upgrade)',
            categoryLabel:
              vehicle.bodyStyle === 'Bakkie 4x4'
                ? 'Heavy-Duty Overland A/T'
                : 'Max Performance Summer',
            setupType: factoryTyre.setupType,
            frontSize: factoryTyre.frontSize,
            rearSize: factoryTyre.rearSize,
            performanceScore: clamp10(factoryTyre.performanceScore + 0.7),
            performanceSummary: 'Upgraded aftermarket compound for sharper dry/wet grip',
            durabilityScore: clamp10(factoryTyre.durabilityScore - 0.3),
            expectedLifeKm: Math.max(15000, Math.round(factoryTyre.expectedLifeKm * 0.92)),
            durabilitySummary: 'High-grip aftermarket compound',
            avgReplacementSet4Zar: Math.round(factoryTyre.avgReplacementSet4Zar * 1.18),
            saAvailabilityNote: 'Available across Tiger Wheel & Tyre and Supa Quick SA',
          },
        ];

  const aftermarketTyre: TrimTyreOption =
    (selectedAftermarketOptionId
      ? aftermarketOptions.find((opt) => opt.id === selectedAftermarketOptionId)
      : undefined) ?? aftermarketOptions[0];

  const factoryScores = computeSingleTyreRadarScores(
    factoryTyre,
    trimTyreProfile.isStaggered,
    isMotorbike
  );
  const aftermarketScores = computeSingleTyreRadarScores(
    aftermarketTyre,
    trimTyreProfile.isStaggered,
    isMotorbike
  );

  const factoryBreakdown = computeTyreMetricsBreakdown(
    factoryTyre,
    trimTyreProfile.isStaggered,
    isMotorbike
  );
  const aftermarketBreakdown = computeTyreMetricsBreakdown(
    aftermarketTyre,
    trimTyreProfile.isStaggered,
    isMotorbike
  );

  const axes: TyreRadarAxisPoint[] = [
    {
      key: 'dryGrip',
      label: 'Dry Apex Grip',
      shortLabel: 'Dry Grip',
      category: 'Grip & Handling',
      factoryScore: factoryScores.dryGrip,
      aftermarketScore: aftermarketScores.dryGrip,
      delta: Number((aftermarketScores.dryGrip - factoryScores.dryGrip).toFixed(1)),
      unitNote: 'Peak dry longitudinal & cornering friction on warm SA tarmac',
    },
    {
      key: 'wetBraking',
      label: 'Wet Braking & Hydroplane',
      shortLabel: 'Wet Braking',
      category: 'Grip & Handling',
      factoryScore: factoryScores.wetBraking,
      aftermarketScore: aftermarketScores.wetBraking,
      delta: Number((aftermarketScores.wetBraking - factoryScores.wetBraking).toFixed(1)),
      unitNote: '100-0 km/h wet stopping & Highveld cloudburst evacuation',
    },
    {
      key: 'lateralStability',
      label: 'Lateral G & Turn-In',
      shortLabel: 'Lateral G',
      category: 'Grip & Handling',
      factoryScore: factoryScores.lateralStability,
      aftermarketScore: aftermarketScores.lateralStability,
      delta: Number(
        (aftermarketScores.lateralStability - factoryScores.lateralStability).toFixed(1)
      ),
      unitNote: 'Sidewall stiffness and mid-corner lateral stability under load',
    },
    {
      key: 'thermalFadeResistance',
      label: 'Thermal & Track Endurance',
      shortLabel: 'Thermal Endurance',
      category: 'Grip & Handling',
      factoryScore: factoryScores.thermalFadeResistance,
      aftermarketScore: aftermarketScores.thermalFadeResistance,
      delta: Number(
        (
          aftermarketScores.thermalFadeResistance -
          factoryScores.thermalFadeResistance
        ).toFixed(1)
      ),
      unitNote: 'Resistance to compound overheating across repeated hot laps',
    },
    {
      key: 'treadLongevity',
      label: 'Treadwear Longevity',
      shortLabel: 'Tread Life',
      category: 'Longevity & Value',
      factoryScore: factoryScores.treadLongevity,
      aftermarketScore: aftermarketScores.treadLongevity,
      delta: Number(
        (aftermarketScores.treadLongevity - factoryScores.treadLongevity).toFixed(1)
      ),
      unitNote: `OEM ~${factoryTyre.expectedLifeKm.toLocaleString()} km vs Aftermarket ~${aftermarketTyre.expectedLifeKm.toLocaleString()} km`,
    },
    {
      key: 'wearCostEfficiency',
      label: 'SA Wear Cost Efficiency',
      shortLabel: 'Cost Efficiency',
      category: 'Longevity & Value',
      factoryScore: factoryScores.wearCostEfficiency,
      aftermarketScore: aftermarketScores.wearCostEfficiency,
      delta: Number(
        (aftermarketScores.wearCostEfficiency - factoryScores.wearCostEfficiency).toFixed(1)
      ),
      unitNote: `OEM R ${factoryBreakdown.costPer1000KmZar}/1k km vs Aftermarket R ${aftermarketBreakdown.costPer1000KmZar}/1k km`,
    },
  ];

  const gripAxes = axes.filter((a) => a.category === 'Grip & Handling');
  const longevityAxes = axes.filter((a) => a.category === 'Longevity & Value');

  const gripGainAvg = Number(
    (gripAxes.reduce((acc, a) => acc + a.delta, 0) / gripAxes.length).toFixed(2)
  );
  const longevityDeltaAvg = Number(
    (longevityAxes.reduce((acc, a) => acc + a.delta, 0) / longevityAxes.length).toFixed(2)
  );

  const summaryVerdict =
    gripGainAvg > 0.25 && longevityDeltaAvg < -0.3
      ? `${aftermarketTyre.brand} ${aftermarketTyre.model} trades tread longevity (${longevityDeltaAvg > 0 ? '+' : ''}${longevityDeltaAvg} pts) for a +${gripGainAvg} pt surge in dry/track grip & thermal stability.`
      : gripGainAvg > 0 && longevityDeltaAvg >= -0.3
      ? `${aftermarketTyre.brand} ${aftermarketTyre.model} delivers an all-round upgrade (+${gripGainAvg} pts grip) while maintaining strong SA road longevity (${aftermarketTyre.expectedLifeKm.toLocaleString()} km).`
      : `${aftermarketTyre.brand} ${aftermarketTyre.model} shifts the balance toward specialized durability and wet-weather touring compared to the factory ${factoryTyre.brand} ${factoryTyre.model}.`;

  return {
    factoryTyre,
    aftermarketTyre,
    aftermarketOptions,
    axes,
    gripGainAvg,
    longevityDeltaAvg,
    summaryVerdict,
  };
}

// ============================================================================
// 2. Global Circuit Registry Visual Reference Library & 3D Elevation Profiles
// ============================================================================

export interface Circuit3DSplinePoint {
  x: number; // normalized -100 to +100
  z: number; // normalized -100 to +100
  elevationM: number; // real-world elevation above circuit datum or ASL
  sector: 1 | 2 | 3;
  cornerName?: string;
  targetSpeedKmh: number;
  targetGear: number;
}

export interface CircuitCornerHighlight {
  number: string;
  name: string;
  elevationM: number;
  speedKmh: number;
  gear: number;
  note: string;
}

export interface CircuitVisualReference {
  circuitId: string;
  circuitName: string;
  aliases: string[];
  country: string;
  region: 'International' | 'South Africa';
  trackLengthKm: number;
  cornersCount: number;
  direction: 'Clockwise' | 'Anti-Clockwise';
  fiaGrade: string;
  lowestElevationM: number;
  highestElevationM: number;
  elevationDeltaM: number;
  maxGradientPct: number;
  schematicImageUrl: string | null;
  architecturalSummary: string;
  surfaceAndElevationNote: string;
  signatureCorners: CircuitCornerHighlight[];
  spline3D: Circuit3DSplinePoint[];
}

export const SA_CIRCUIT_VISUAL_LIBRARY: CircuitVisualReference[] = [
  {
    circuitId: 'road-america',
    circuitName: 'Road America',
    aliases: ['Road America', 'Elkhart Lake'],
    country: 'USA (Wisconsin)',
    region: 'International',
    trackLengthKm: 6.515,
    cornersCount: 14,
    direction: 'Clockwise',
    fiaGrade: 'FIA Grade 2',
    lowestElevationM: 288,
    highestElevationM: 341,
    elevationDeltaM: 53,
    maxGradientPct: 12.0,
    schematicImageUrl: './src/assets/images/road_america_schematic_1796512953742.jpg',
    architecturalSummary:
      'Ultra-fast 6.515 km natural-terrain road course through the Kettle Moraine glacial hills, combining three long full-throttle straights with heavy downhill braking zones and the flat-out Carousel & Kink.',
    surfaceAndElevationNote:
      '53 m total elevation change; full-repave high-grip granite asphalt rewards high-horsepower aero stability and fade-free 6-piston brakes into Turn 5 and Canada Corner.',
    signatureCorners: [
      {
        number: 'T1',
        name: 'Turn 1 Crest',
        elevationM: 341,
        speedKmh: 162,
        gear: 4,
        note: 'High-speed 90° right after uphill front straight climb',
      },
      {
        number: 'T5',
        name: 'Moraine Sweep Bottom',
        elevationM: 294,
        speedKmh: 92,
        gear: 2,
        note: 'Hardest braking zone from 265 km/h down a 10% gradient',
      },
      {
        number: 'T9-T10',
        name: 'The Carousel',
        elevationM: 308,
        speedKmh: 178,
        gear: 4,
        note: 'Long sustained 1.25G right-hand radius testing front tyre thermal stability',
      },
      {
        number: 'T11',
        name: 'The Kink',
        elevationM: 301,
        speedKmh: 224,
        gear: 5,
        note: 'Blind high-commitment right kink taken at over 220 km/h',
      },
      {
        number: 'T12',
        name: 'Canada Corner',
        elevationM: 288,
        speedKmh: 105,
        gear: 2,
        note: 'Lowest elevation point in Kettle Bottoms before the uphill climb to T14',
      },
    ],
    spline3D: [
      { x: -75, z: -48, elevationM: 336, sector: 1, cornerName: 'Start / Finish', targetSpeedKmh: 268, targetGear: 6 },
      { x: 45, z: -48, elevationM: 341, sector: 1, cornerName: 'T1 Crest', targetSpeedKmh: 162, targetGear: 4 },
      { x: 58, z: -20, elevationM: 332, sector: 1, cornerName: 'T3 Right', targetSpeedKmh: 138, targetGear: 3 },
      { x: 10, z: -18, elevationM: 312, sector: 1, cornerName: 'Moraine Sweep', targetSpeedKmh: 256, targetGear: 5 },
      { x: -62, z: -15, elevationM: 294, sector: 1, cornerName: 'T5 Hairpin', targetSpeedKmh: 92, targetGear: 2 },
      { x: -55, z: 8, elevationM: 318, sector: 2, cornerName: 'T6 Blind Crest', targetSpeedKmh: 118, targetGear: 3 },
      { x: -25, z: 14, elevationM: 314, sector: 2, cornerName: 'T7 Hurry Downs', targetSpeedKmh: 168, targetGear: 4 },
      { x: -22, z: 42, elevationM: 302, sector: 2, cornerName: 'T8 90-Left', targetSpeedKmh: 112, targetGear: 3 },
      { x: 24, z: 56, elevationM: 308, sector: 2, cornerName: 'T9-10 Carousel', targetSpeedKmh: 178, targetGear: 4 },
      { x: 68, z: 32, elevationM: 301, sector: 2, cornerName: 'T11 The Kink', targetSpeedKmh: 224, targetGear: 5 },
      { x: 82, z: 2, elevationM: 288, sector: 3, cornerName: 'T12 Canada Corner', targetSpeedKmh: 105, targetGear: 2 },
      { x: 38, z: -2, elevationM: 309, sector: 3, cornerName: 'T13 Bill Mitchell', targetSpeedKmh: 185, targetGear: 4 },
      { x: -65, z: -5, elevationM: 322, sector: 3, cornerName: 'T14 Uphill Entry', targetSpeedKmh: 124, targetGear: 3 },
    ],
  },
  {
    circuitId: 'mount-panorama-bathurst',
    circuitName: 'Mount Panorama (Bathurst)',
    aliases: ['Mount Panorama (Bathurst)', 'Mount Panorama', 'Bathurst'],
    country: 'Australia (NSW)',
    region: 'International',
    trackLengthKm: 6.213,
    cornersCount: 23,
    direction: 'Anti-Clockwise',
    fiaGrade: 'FIA Grade 3',
    lowestElevationM: 696,
    highestElevationM: 870,
    elevationDeltaM: 174,
    maxGradientPct: 16.0,
    schematicImageUrl: './src/assets/images/bathurst_schematic_1796512955507.jpg',
    architecturalSummary:
      'Legendary 6.213 km mountain sanctuary featuring a brutal 174 m vertical climb up Mountain Straight, Concrete-lined blind crests across Skyline, The Esses, and The Dipper, followed by a 295+ km/h plunge down Conrod Straight.',
    surfaceAndElevationNote:
      'Steepest 16% (1-in-6) gradient at The Cutting and -16% drop through The Dipper; demands immediate damper rebound control and zero brake fade on the Conrod descent.',
    signatureCorners: [
      {
        number: 'T1',
        name: 'Hell Corner',
        elevationM: 696,
        speedKmh: 104,
        gear: 2,
        note: '90° left launching cars onto the 174m climb up Mountain Straight',
      },
      {
        number: 'T4',
        name: 'The Cutting',
        elevationM: 768,
        speedKmh: 96,
        gear: 2,
        note: '16% uphill hairpin carved into rock walls',
      },
      {
        number: 'T10',
        name: 'McPhillamy Park & Skyline',
        elevationM: 870,
        speedKmh: 196,
        gear: 4,
        note: 'Blind crest at 870m summit before plunging into the Esses',
      },
      {
        number: 'T14',
        name: 'The Dipper',
        elevationM: 822,
        speedKmh: 112,
        gear: 2,
        note: 'Iconic 3D corkscrew compression drop between concrete walls',
      },
      {
        number: 'T20-T22',
        name: 'The Chase',
        elevationM: 712,
        speedKmh: 245,
        gear: 5,
        note: 'Fastest corner in touring-car racing at the foot of Conrod Straight',
      },
    ],
    spline3D: [
      { x: -45, z: 58, elevationM: 698, sector: 1, cornerName: 'Pit Straight', targetSpeedKmh: 235, targetGear: 5 },
      { x: -72, z: 52, elevationM: 696, sector: 1, cornerName: 'T1 Hell Corner', targetSpeedKmh: 104, targetGear: 2 },
      { x: -68, z: -15, elevationM: 742, sector: 1, cornerName: 'T2 Griffin Bend', targetSpeedKmh: 132, targetGear: 3 },
      { x: -52, z: -48, elevationM: 768, sector: 1, cornerName: 'T4 The Cutting', targetSpeedKmh: 96, targetGear: 2 },
      { x: -12, z: -64, elevationM: 828, sector: 2, cornerName: 'T8 Reid Park', targetSpeedKmh: 165, targetGear: 4 },
      { x: 35, z: -62, elevationM: 870, sector: 2, cornerName: 'T10 Skyline Summit', targetSpeedKmh: 196, targetGear: 4 },
      { x: 64, z: -42, elevationM: 842, sector: 2, cornerName: 'T12 The Esses', targetSpeedKmh: 148, targetGear: 3 },
      { x: 74, z: -18, elevationM: 822, sector: 2, cornerName: 'T14 The Dipper', targetSpeedKmh: 112, targetGear: 2 },
      { x: 68, z: 8, elevationM: 785, sector: 2, cornerName: 'T18 Forrests Elbow', targetSpeedKmh: 88, targetGear: 2 },
      { x: 38, z: 32, elevationM: 745, sector: 3, cornerName: 'Conrod Straight Crest', targetSpeedKmh: 292, targetGear: 6 },
      { x: 8, z: 48, elevationM: 712, sector: 3, cornerName: 'T21 The Chase', targetSpeedKmh: 154, targetGear: 3 },
      { x: -18, z: 58, elevationM: 701, sector: 3, cornerName: 'T23 Murrays Corner', targetSpeedKmh: 98, targetGear: 2 },
    ],
  },
  {
    circuitId: 'brands-hatch-gp',
    circuitName: 'Brands Hatch GP',
    aliases: ['Brands Hatch GP', 'Brands Hatch', 'Brands Hatch Indy'],
    country: 'United Kingdom (Kent)',
    region: 'International',
    trackLengthKm: 3.916,
    cornersCount: 9,
    direction: 'Clockwise',
    fiaGrade: 'FIA Grade 2',
    lowestElevationM: 109,
    highestElevationM: 145,
    elevationDeltaM: 36,
    maxGradientPct: 11.2,
    schematicImageUrl: './src/assets/images/brands_hatch_schematic_1796512956787.jpg',
    architecturalSummary:
      'Classic British natural amphitheatre and woodland GP loop famous for the blind off-camber plunge through Paddock Hill Bend and fast 4th/5th-gear single-line corners through Hawthorn, Westfield, and Dingle Dell.',
    surfaceAndElevationNote:
      '36 m vertical relief; Paddock Hill Bend drops sharply at -11% right at turn-in before compressing hard at the bottom, severely testing front suspension travel and ABS calibration.',
    signatureCorners: [
      {
        number: 'T1',
        name: 'Paddock Hill Bend',
        elevationM: 142,
        speedKmh: 158,
        gear: 4,
        note: 'Blind off-camber roller-coaster right-hander dropping 18m into a compression',
      },
      {
        number: 'T2',
        name: 'Druids Hairpin',
        elevationM: 145,
        speedKmh: 76,
        gear: 2,
        note: 'Uphill braking zone into the highest elevation point on the Indy loop',
      },
      {
        number: 'T4',
        name: 'Surtees',
        elevationM: 116,
        speedKmh: 164,
        gear: 4,
        note: 'Fast tightening left feeding onto the high-speed Pilgrim’s Drop woodland section',
      },
      {
        number: 'T5',
        name: 'Hawthorn Bend',
        elevationM: 138,
        speedKmh: 188,
        gear: 4,
        note: 'Heavy braking after Pilgrim’s Drop into a fast commitment right',
      },
      {
        number: 'T7',
        name: 'Sheene Curve (Dingle Dell)',
        elevationM: 121,
        speedKmh: 174,
        gear: 4,
        note: 'Blind crest out of the Dingle Dell dip with zero runoff on exit kerbs',
      },
    ],
    spline3D: [
      { x: -65, z: -22, elevationM: 139, sector: 1, cornerName: 'Brabham Straight', targetSpeedKmh: 228, targetGear: 5 },
      { x: -42, z: -48, elevationM: 142, sector: 1, cornerName: 'T1 Paddock Hill Bend', targetSpeedKmh: 158, targetGear: 4 },
      { x: -12, z: -56, elevationM: 122, sector: 1, cornerName: 'Hailwood Hill', targetSpeedKmh: 194, targetGear: 4 },
      { x: 5, z: -38, elevationM: 145, sector: 1, cornerName: 'T2 Druids Hairpin', targetSpeedKmh: 76, targetGear: 2 },
      { x: -24, z: -12, elevationM: 112, sector: 1, cornerName: 'T3 Graham Hill Bend', targetSpeedKmh: 132, targetGear: 3 },
      { x: -8, z: 18, elevationM: 116, sector: 2, cornerName: 'T4 Surtees', targetSpeedKmh: 164, targetGear: 4 },
      { x: 45, z: 32, elevationM: 128, sector: 2, cornerName: 'Pilgrims Drop', targetSpeedKmh: 242, targetGear: 5 },
      { x: 76, z: 18, elevationM: 138, sector: 2, cornerName: 'T5 Hawthorn Bend', targetSpeedKmh: 188, targetGear: 4 },
      { x: 68, z: -18, elevationM: 126, sector: 3, cornerName: 'T6 Westfield Bend', targetSpeedKmh: 152, targetGear: 3 },
      { x: 32, z: -15, elevationM: 121, sector: 3, cornerName: 'T7 Sheene Curve', targetSpeedKmh: 174, targetGear: 4 },
      { x: 8, z: 2, elevationM: 114, sector: 3, cornerName: 'T8 Stirlings Bend', targetSpeedKmh: 118, targetGear: 3 },
      { x: -48, z: 12, elevationM: 132, sector: 3, cornerName: 'T9 Clark Curve', targetSpeedKmh: 162, targetGear: 4 },
    ],
  },
  {
    circuitId: 'kyalami-gp',
    circuitName: 'Kyalami Grand Prix Circuit',
    aliases: ['Kyalami Grand Prix Circuit', 'Kyalami GP', 'Kyalami'],
    country: 'South Africa (Midrand, Gauteng)',
    region: 'South Africa',
    trackLengthKm: 4.522,
    cornersCount: 16,
    direction: 'Anti-Clockwise',
    fiaGrade: 'FIA Grade 2',
    lowestElevationM: 1482,
    highestElevationM: 1526,
    elevationDeltaM: 44,
    maxGradientPct: 9.4,
    schematicImageUrl: './src/assets/images/kyalami_schematic_1796512957694.jpg',
    architecturalSummary:
      'South Africa’s flagship FIA Grade 2 circuit at ~1,500 m Highveld altitude. Combines a 265+ km/h downhill plunge into Crowthorne with technical climbing through Barbecue, Sunset, Clubhouse, The Esses, and the blind downhill Mine Shaft.',
    surfaceAndElevationNote:
      '44 m elevation delta at ~840 hPa barometric air pressure (~15% thinner air than sea level); turbo & EV powertrains maintain strong boost down the downhill main straight and through The Mine Shaft.',
    signatureCorners: [
      {
        number: 'T1',
        name: 'Crowthorne Corner',
        elevationM: 1482,
        speedKmh: 108,
        gear: 2,
        note: 'Downhill braking from 260+ km/h at the lowest point of the circuit',
      },
      {
        number: 'T4',
        name: 'Barbecue Bend',
        elevationM: 1504,
        speedKmh: 154,
        gear: 3,
        note: 'Cambered uphill right-hander leading into Sunset',
      },
      {
        number: 'T5',
        name: 'Sunset Bend',
        elevationM: 1516,
        speedKmh: 166,
        gear: 4,
        note: 'Long double-apex right loading left-side tyres at over 1.3G',
      },
      {
        number: 'T11',
        name: 'Leeukop & The Crocodiles',
        elevationM: 1526,
        speedKmh: 94,
        gear: 2,
        note: 'Summit hairpin overlooking Sandton before plunging into the Mine Shaft',
      },
      {
        number: 'T12-T13',
        name: 'The Mine Shaft & Cheetah',
        elevationM: 1502,
        speedKmh: 218,
        gear: 5,
        note: 'Steep blind downhill kink requiring total high-speed aero confidence',
      },
    ],
    spline3D: [
      { x: -15, z: 54, elevationM: 1501, sector: 1, cornerName: 'Main Straight', targetSpeedKmh: 262, targetGear: 6 },
      { x: -68, z: 42, elevationM: 1482, sector: 1, cornerName: 'T1 Crowthorne', targetSpeedKmh: 108, targetGear: 2 },
      { x: -72, z: 12, elevationM: 1492, sector: 1, cornerName: 'T2-T3 Jukskei Sweep', targetSpeedKmh: 186, targetGear: 4 },
      { x: -45, z: -18, elevationM: 1504, sector: 1, cornerName: 'T4 Barbecue Bend', targetSpeedKmh: 154, targetGear: 3 },
      { x: -12, z: -48, elevationM: 1516, sector: 2, cornerName: 'T5 Sunset Bend', targetSpeedKmh: 166, targetGear: 4 },
      { x: 18, z: -22, elevationM: 1512, sector: 2, cornerName: 'T6 Clubhouse', targetSpeedKmh: 96, targetGear: 2 },
      { x: 38, z: -46, elevationM: 1521, sector: 2, cornerName: 'T7-T10 The Esses', targetSpeedKmh: 142, targetGear: 3 },
      { x: 72, z: -38, elevationM: 1526, sector: 2, cornerName: 'T11 Leeukop Summit', targetSpeedKmh: 94, targetGear: 2 },
      { x: 64, z: 5, elevationM: 1502, sector: 3, cornerName: 'T12 The Mine Shaft', targetSpeedKmh: 218, targetGear: 5 },
      { x: 48, z: 32, elevationM: 1491, sector: 3, cornerName: 'T13 Cheetah', targetSpeedKmh: 128, targetGear: 3 },
      { x: 24, z: 48, elevationM: 1498, sector: 3, cornerName: 'T15-16 Ingwe & Last Corner', targetSpeedKmh: 102, targetGear: 2 },
    ],
  },
  {
    circuitId: 'zwartkops-raceway',
    circuitName: 'Zwartkops Raceway',
    aliases: ['Zwartkops Raceway', 'Zwartkops'],
    country: 'South Africa (Centurion, Gauteng)',
    region: 'South Africa',
    trackLengthKm: 2.4,
    cornersCount: 8,
    direction: 'Clockwise',
    fiaGrade: 'MSA National Grade',
    lowestElevationM: 1428,
    highestElevationM: 1456,
    elevationDeltaM: 28,
    maxGradientPct: 8.5,
    schematicImageUrl: './src/assets/images/zwartkops_schematic_1796512957903.jpg',
    architecturalSummary:
      'Gauteng’s premier 2.400 km club and CAR Magazine / SpeedWeek handling circuit in Centurion. Features rapid elevation drops from the Turn 5 Tabletop down into Turn 6 and relentless heavy braking into Hairpins T2, T5, and T8.',
    surfaceAndElevationNote:
      '28 m elevation delta packed into 2.4 km; short straights and three 2nd-gear hairpins put intense thermal stress on brake pads and front-axle traction out of T5 and T8.',
    signatureCorners: [
      {
        number: 'T1',
        name: 'Fast Right Sweep',
        elevationM: 1435,
        speedKmh: 168,
        gear: 4,
        note: 'Committed 4th-gear entry setting up the downhill trail-brake into Turn 2',
      },
      {
        number: 'T2',
        name: 'Bottom Hairpin',
        elevationM: 1428,
        speedKmh: 78,
        gear: 2,
        note: 'Tight right hairpin where LSD/AWD traction dictates back-straight speed',
      },
      {
        number: 'T4',
        name: 'Uphill Kink to Tabletop',
        elevationM: 1448,
        speedKmh: 175,
        gear: 4,
        note: 'Steep climb up to the highest point of the circuit',
      },
      {
        number: 'T5',
        name: 'Tabletop Hairpin',
        elevationM: 1456,
        speedKmh: 72,
        gear: 2,
        note: 'Crest braking zone at 1,456 m ASL before dropping down into T6-T7',
      },
      {
        number: 'T8',
        name: 'Pit Entry Hairpin',
        elevationM: 1434,
        speedKmh: 82,
        gear: 2,
        note: 'Late-apex corner leading onto the start/finish line',
      },
    ],
    spline3D: [
      { x: -55, z: 38, elevationM: 1434, sector: 1, cornerName: 'Start / Finish', targetSpeedKmh: 196, targetGear: 4 },
      { x: -68, z: -18, elevationM: 1435, sector: 1, cornerName: 'T1 Fast Sweep', targetSpeedKmh: 168, targetGear: 4 },
      { x: -32, z: -48, elevationM: 1428, sector: 1, cornerName: 'T2 Bottom Hairpin', targetSpeedKmh: 78, targetGear: 2 },
      { x: -18, z: -12, elevationM: 1436, sector: 2, cornerName: 'T3 Left Kink', targetSpeedKmh: 152, targetGear: 3 },
      { x: 24, z: -42, elevationM: 1448, sector: 2, cornerName: 'T4 Uphill Climb', targetSpeedKmh: 175, targetGear: 4 },
      { x: 68, z: -32, elevationM: 1456, sector: 2, cornerName: 'T5 Tabletop Hairpin', targetSpeedKmh: 72, targetGear: 2 },
      { x: 58, z: 14, elevationM: 1442, sector: 3, cornerName: 'T6 Downhill Sweep', targetSpeedKmh: 148, targetGear: 3 },
      { x: 32, z: 42, elevationM: 1436, sector: 3, cornerName: 'T7 Fast Right', targetSpeedKmh: 162, targetGear: 4 },
      { x: -12, z: 45, elevationM: 1434, sector: 3, cornerName: 'T8 Final Hairpin', targetSpeedKmh: 82, targetGear: 2 },
    ],
  },
  {
    circuitId: 'nurburgring-nordschleife',
    circuitName: 'Nürburgring Nordschleife',
    aliases: ['Nürburgring Nordschleife', 'Nordschleife', 'Nurburgring'],
    country: 'Germany (Eifel)',
    region: 'International',
    trackLengthKm: 20.832,
    cornersCount: 73,
    direction: 'Clockwise',
    fiaGrade: 'FIA Grade 3 (Nordschleife)',
    lowestElevationM: 320,
    highestElevationM: 620,
    elevationDeltaM: 300,
    maxGradientPct: 17.0,
    schematicImageUrl: null,
    architecturalSummary:
      'The 20.832 km “Green Hell” through the Eifel mountains - the global OEM engineering benchmark with 300 m of elevation relief, blind crests at Quiddelbacher Höhe, 260+ km/h compression in Fuchsröhre, and the 2.1 km Döttinger Höhe blast.',
    surfaceAndElevationNote:
      '300 m elevation change from Breidscheid bridge (320 m) to Hohe Acht (620 m) with 17% gradients and cambered concrete banking inside the Caracciola-Karussell.',
    signatureCorners: [
      {
        number: 'S1',
        name: 'Flugplatz & Schwedenkreuz',
        elevationM: 562,
        speedKmh: 248,
        gear: 5,
        note: 'High-speed double crest testing front-axle lift and aero balance',
      },
      {
        number: 'S1',
        name: 'Fuchsröhre Compression',
        elevationM: 432,
        speedKmh: 262,
        gear: 6,
        note: 'Steep downhill tube compressing suspension at over 2.2G vertical load',
      },
      {
        number: 'S2',
        name: 'Breidscheid Bridge (Lowest)',
        elevationM: 320,
        speedKmh: 112,
        gear: 3,
        note: '320 m ASL nadir before the relentless 300 m climb to Hohe Acht',
      },
      {
        number: 'S2',
        name: 'Caracciola-Karussell',
        elevationM: 585,
        speedKmh: 84,
        gear: 2,
        note: '210° banked concrete bowl near the Hohe Acht 620 m summit',
      },
      {
        number: 'S3',
        name: 'Döttinger Höhe',
        elevationM: 598,
        speedKmh: 288,
        gear: 6,
        note: '2.135 km uphill full-throttle Vmax straight back to Antoniusbuche',
      },
    ],
    spline3D: [
      { x: -35, z: 62, elevationM: 612, sector: 1, cornerName: 'Antoniusbuche / T13', targetSpeedKmh: 245, targetGear: 5 },
      { x: -68, z: 48, elevationM: 575, sector: 1, cornerName: 'Hatzenbach', targetSpeedKmh: 165, targetGear: 4 },
      { x: -78, z: 12, elevationM: 562, sector: 1, cornerName: 'Flugplatz / Schwedenkreuz', targetSpeedKmh: 248, targetGear: 5 },
      { x: -64, z: -28, elevationM: 432, sector: 1, cornerName: 'Fuchsröhre Compression', targetSpeedKmh: 262, targetGear: 6 },
      { x: -45, z: -56, elevationM: 458, sector: 1, cornerName: 'Adenauer Forst', targetSpeedKmh: 88, targetGear: 2 },
      { x: -15, z: -72, elevationM: 365, sector: 2, cornerName: 'Kallenhard / Wehrseifen', targetSpeedKmh: 118, targetGear: 3 },
      { x: 18, z: -76, elevationM: 320, sector: 2, cornerName: 'Breidscheid (320m Low)', targetSpeedKmh: 112, targetGear: 3 },
      { x: 52, z: -58, elevationM: 465, sector: 2, cornerName: 'Bergwerk / Kesselchen', targetSpeedKmh: 238, targetGear: 5 },
      { x: 68, z: -24, elevationM: 585, sector: 2, cornerName: 'Caracciola-Karussell', targetSpeedKmh: 84, targetGear: 2 },
      { x: 82, z: -2, elevationM: 620, sector: 2, cornerName: 'Hohe Acht (620m Peak)', targetSpeedKmh: 146, targetGear: 3 },
      { x: 74, z: 34, elevationM: 542, sector: 3, cornerName: 'Brünnchen & Pflanzgarten', targetSpeedKmh: 192, targetGear: 4 },
      { x: 42, z: 54, elevationM: 558, sector: 3, cornerName: 'Schwalbenschwanz / Galgenkopf', targetSpeedKmh: 158, targetGear: 4 },
      { x: 4, z: 58, elevationM: 598, sector: 3, cornerName: 'Döttinger Höhe Vmax', targetSpeedKmh: 288, targetGear: 6 },
    ],
  },
  {
    circuitId: 'laguna-seca',
    circuitName: 'WeatherTech Raceway Laguna Seca',
    aliases: ['WeatherTech Raceway Laguna Seca', 'Laguna Seca'],
    country: 'USA (California)',
    region: 'International',
    trackLengthKm: 3.602,
    cornersCount: 11,
    direction: 'Anti-Clockwise',
    fiaGrade: 'FIA Grade 2',
    lowestElevationM: 242,
    highestElevationM: 297,
    elevationDeltaM: 55,
    maxGradientPct: 18.0,
    schematicImageUrl: null,
    architecturalSummary:
      'Iconic Monterey hillside circuit defined by the steep uphill approach to the blind Turn 8/8A Corkscrew, which drops 18 metres (5.5 storeys) in just 135 metres of track.',
    surfaceAndElevationNote:
      '55 m total elevation change with an 18% downhill plunge inside the Corkscrew and high-G sweeping drop through Rainey Curve (Turn 9).',
    signatureCorners: [
      {
        number: 'T2',
        name: 'Andretti Hairpin',
        elevationM: 242,
        speedKmh: 82,
        gear: 2,
        note: 'Double-apex left hairpin after the fast blind Turn 1 crest',
      },
      {
        number: 'T6',
        name: 'Rahal Straight Approach',
        elevationM: 262,
        speedKmh: 174,
        gear: 4,
        note: 'Cambered dip at the base of the steep Rahal Straight climb',
      },
      {
        number: 'T8-8A',
        name: 'The Corkscrew',
        elevationM: 297,
        speedKmh: 86,
        gear: 2,
        note: 'Blind crest left-right dropping 18m at an 18% gradient',
      },
      {
        number: 'T9',
        name: 'Rainey Curve',
        elevationM: 268,
        speedKmh: 162,
        gear: 4,
        note: 'Fast downhill sweeping left with heavy mid-corner compression',
      },
    ],
    spline3D: [
      { x: -45, z: 48, elevationM: 256, sector: 1, cornerName: 'T1 Crest', targetSpeedKmh: 215, targetGear: 5 },
      { x: -72, z: 22, elevationM: 242, sector: 1, cornerName: 'T2 Andretti Hairpin', targetSpeedKmh: 82, targetGear: 2 },
      { x: -42, z: -12, elevationM: 246, sector: 1, cornerName: 'T3-T4 Flats', targetSpeedKmh: 158, targetGear: 3 },
      { x: -58, z: -48, elevationM: 252, sector: 2, cornerName: 'T5 Left', targetSpeedKmh: 118, targetGear: 3 },
      { x: -8, z: -62, elevationM: 262, sector: 2, cornerName: 'T6 Dip', targetSpeedKmh: 174, targetGear: 4 },
      { x: 54, z: -46, elevationM: 297, sector: 2, cornerName: 'T8 The Corkscrew (Peak)', targetSpeedKmh: 86, targetGear: 2 },
      { x: 64, z: -8, elevationM: 268, sector: 3, cornerName: 'T9 Rainey Curve', targetSpeedKmh: 162, targetGear: 4 },
      { x: 42, z: 28, elevationM: 254, sector: 3, cornerName: 'T10 Banked Right', targetSpeedKmh: 142, targetGear: 3 },
      { x: 2, z: 54, elevationM: 248, sector: 3, cornerName: 'T11 Hairpin', targetSpeedKmh: 68, targetGear: 2 },
    ],
  },
];

export function getCircuitVisualReference(circuitNameOrId: string): CircuitVisualReference {
  const norm = circuitNameOrId.trim().toLowerCase();
  const exact = SA_CIRCUIT_VISUAL_LIBRARY.find(
    (c) =>
      c.circuitId.toLowerCase() === norm ||
      c.circuitName.toLowerCase() === norm ||
      c.aliases.some((a) => a.toLowerCase() === norm || norm.includes(a.toLowerCase()))
  );
  if (exact) return exact;

  // Deterministic procedural fallback for any additional circuit (e.g. Hockenheim, VIR, Silverstone, Killarney)
  const isSa =
    norm.includes('killarney') ||
    norm.includes('gerotek') ||
    norm.includes('dezzi') ||
    norm.includes('phakisa') ||
    norm.includes('aldo');

  return {
    circuitId: norm.replace(/[^a-z0-9]+/g, '-'),
    circuitName: circuitNameOrId,
    aliases: [circuitNameOrId],
    country: isSa ? 'South Africa' : 'International',
    region: isSa ? 'South Africa' : 'International',
    trackLengthKm: isSa ? 3.267 : 4.574,
    cornersCount: isSa ? 9 : 17,
    direction: 'Clockwise',
    fiaGrade: isSa ? 'MSA National / FIA Grade 3' : 'FIA Grade 1 / 2',
    lowestElevationM: isSa ? 18 : 98,
    highestElevationM: isSa ? 32 : 134,
    elevationDeltaM: isSa ? 14 : 36,
    maxGradientPct: isSa ? 4.2 : 7.5,
    schematicImageUrl: null,
    architecturalSummary: `${circuitNameOrId} high-speed validation circuit combining technical low-speed traction hairpins with high-load aero sweepers and heavy threshold braking zones.`,
    surfaceAndElevationNote:
      'Laser-surveyed FIA tarmac profile with multi-sector elevation transitions and painted apex kerbing.',
    signatureCorners: [
      {
        number: 'T1',
        name: 'Turn 1 Braking Zone',
        elevationM: isSa ? 22 : 108,
        speedKmh: 124,
        gear: 3,
        note: 'High-speed entry after the main start/finish straight',
      },
      {
        number: 'T6',
        name: 'Back Straight Hairpin',
        elevationM: isSa ? 18 : 98,
        speedKmh: 76,
        gear: 2,
        note: 'Peak longitudinal deceleration zone testing ABS and brake thermal stability',
      },
      {
        number: 'T11',
        name: 'High-G Technical Sweeper',
        elevationM: isSa ? 32 : 134,
        speedKmh: 182,
        gear: 4,
        note: 'Sustained lateral acceleration corner testing tyre shoulder rigidity',
      },
    ],
    spline3D: [
      { x: -60, z: 45, elevationM: 110, sector: 1, cornerName: 'Start / Finish', targetSpeedKmh: 248, targetGear: 5 },
      { x: -72, z: -20, elevationM: 118, sector: 1, cornerName: 'T1 Fast Entry', targetSpeedKmh: 145, targetGear: 3 },
      { x: -35, z: -55, elevationM: 126, sector: 1, cornerName: 'T3 Infield', targetSpeedKmh: 112, targetGear: 3 },
      { x: 25, z: -58, elevationM: 134, sector: 2, cornerName: 'T6 Hairpin Peak', targetSpeedKmh: 76, targetGear: 2 },
      { x: 72, z: -22, elevationM: 116, sector: 2, cornerName: 'T9 Fast Sweep', targetSpeedKmh: 212, targetGear: 5 },
      { x: 64, z: 32, elevationM: 98, sector: 3, cornerName: 'T12 Stadium Complex', targetSpeedKmh: 104, targetGear: 2 },
      { x: 8, z: 48, elevationM: 105, sector: 3, cornerName: 'Final Corner', targetSpeedKmh: 138, targetGear: 3 },
    ],
  };
}

// ============================================================================
// 3. Photorealistic 3D Vehicle Studio Blueprint Generator
// ============================================================================

export type Vehicle3DArchetype =
  | 'hot-hatch'
  | 'performance-coupe'
  | 'bakkie-4x4'
  | 'suv-crossover'
  | 'superbike';

export interface Vehicle3DPaintPreset {
  id: string;
  name: string;
  hex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
}

export interface Vehicle3DBlueprint {
  archetype: Vehicle3DArchetype;
  archetypeLabel: string;
  lengthM: number;
  widthM: number;
  heightM: number;
  wheelbaseM: number;
  groundClearanceMm: number;
  wheelRadiusM: number;
  tireWidthFrontM: number;
  tireWidthRearM: number;
  hasRearWing: boolean;
  hasRoofRails: boolean;
  hasBullbarOrBashPlate: boolean;
  caliperColorHex: string;
  drlColorHex: string;
  paintPresets: Vehicle3DPaintPreset[];
}

export function getVehicle3DBlueprint(vehicle: VehicleListing): Vehicle3DBlueprint {
  const isMoto = vehicle.category === 'motorbike';
  const style = vehicle.bodyStyle;

  let archetype: Vehicle3DArchetype = 'hot-hatch';
  let archetypeLabel = 'Hot Hatch / Fastback';
  if (isMoto) {
    archetype = 'superbike';
    archetypeLabel = `${vehicle.bodyStyle} Motorcycle`;
  } else if (style === 'Bakkie 4x4') {
    archetype = 'bakkie-4x4';
    archetypeLabel = 'Double-Cab 4x4 Bakkie';
  } else if (style === 'Performance Coupe') {
    archetype = 'performance-coupe';
    archetypeLabel = 'GT / Track Performance Coupe';
  } else if (style === 'SUV / Crossover') {
    archetype = 'suv-crossover';
    archetypeLabel = 'SUV / Crossover';
  }

  const brandLower = vehicle.brand.toLowerCase();
  const modelLower = vehicle.model.toLowerCase();

  const paintPresets: Vehicle3DPaintPreset[] =
    brandLower.includes('bmw')
      ? [
          { id: 'isle-of-man-green', name: 'Isle of Man Green Metallic', hex: '#0F4D3A', metalness: 0.72, roughness: 0.2, clearcoat: 1.0 },
          { id: 'sao-paulo-yellow', name: 'São Paulo Yellow', hex: '#D4D925', metalness: 0.25, roughness: 0.16, clearcoat: 1.0 },
          { id: 'brooklyn-grey', name: 'M Brooklyn Grey Metallic', hex: '#6E747C', metalness: 0.65, roughness: 0.22, clearcoat: 1.0 },
          { id: 'toronto-red', name: 'Toronto Red Metallic', hex: '#B8231D', metalness: 0.7, roughness: 0.18, clearcoat: 1.0 },
        ]
      : brandLower.includes('porsche')
      ? [
          { id: 'shark-blue', name: 'Shark Blue (Porsche GT)', hex: '#0072CE', metalness: 0.35, roughness: 0.15, clearcoat: 1.0 },
          { id: 'gt-silver', name: 'GT Silver Metallic', hex: '#9EA4AD', metalness: 0.84, roughness: 0.18, clearcoat: 1.0 },
          { id: 'guards-red', name: 'Guards Red', hex: '#C91F16', metalness: 0.28, roughness: 0.15, clearcoat: 1.0 },
          { id: 'python-green', name: 'Python Green', hex: '#1B8F3A', metalness: 0.32, roughness: 0.16, clearcoat: 1.0 },
        ]
      : brandLower.includes('volkswagen')
      ? [
          { id: 'kings-red', name: 'Kings Red Metallic (GTI)', hex: '#B51F24', metalness: 0.68, roughness: 0.19, clearcoat: 1.0 },
          { id: 'lapiz-blue', name: 'Lapiz Blue Metallic (R)', hex: '#143B8C', metalness: 0.74, roughness: 0.18, clearcoat: 1.0 },
          { id: 'oryx-white', name: 'Oryx White Mother-of-Pearl', hex: '#E8ECEF', metalness: 0.38, roughness: 0.16, clearcoat: 1.0 },
          { id: 'moonstone-grey', name: 'Moonstone Grey', hex: '#5D636A', metalness: 0.3, roughness: 0.22, clearcoat: 1.0 },
        ]
      : brandLower.includes('toyota')
      ? [
          { id: 'oxide-bronze', name: 'Oxide Bronze Metallic', hex: '#6E5E49', metalness: 0.68, roughness: 0.22, clearcoat: 1.0 },
          { id: 'emotional-red', name: 'GR Feverish Red', hex: '#B81D24', metalness: 0.64, roughness: 0.18, clearcoat: 1.0 },
          { id: 'glacier-white', name: 'Glacier Pearl White', hex: '#EAEEF2', metalness: 0.32, roughness: 0.18, clearcoat: 1.0 },
          { id: 'chromium-silver', name: 'Chromium Silver Metallic', hex: '#8F969E', metalness: 0.78, roughness: 0.2, clearcoat: 1.0 },
        ]
      : brandLower.includes('ford')
      ? [
          { id: 'code-orange', name: 'Code Orange (Raptor Spec)', hex: '#D94B1A', metalness: 0.52, roughness: 0.18, clearcoat: 1.0 },
          { id: 'conquer-grey', name: 'Conquer Grey', hex: '#5C646D', metalness: 0.42, roughness: 0.21, clearcoat: 1.0 },
          { id: 'blue-lightning', name: 'Blue Lightning Metallic', hex: '#14499E', metalness: 0.72, roughness: 0.19, clearcoat: 1.0 },
          { id: 'shadow-black', name: 'Agate Shadow Black', hex: '#181B20', metalness: 0.75, roughness: 0.16, clearcoat: 1.0 },
        ]
      : [
          { id: 'crimson-metallic', name: 'Highveld Crimson Metallic', hex: '#C93B2B', metalness: 0.7, roughness: 0.18, clearcoat: 1.0 },
          { id: 'cobalt-blue', name: 'Atlantic Cobalt Blue', hex: '#174A96', metalness: 0.72, roughness: 0.19, clearcoat: 1.0 },
          { id: 'titanium-silver', name: 'Titanium Liquid Silver', hex: '#949BA3', metalness: 0.82, roughness: 0.18, clearcoat: 1.0 },
          { id: 'obsidian-black', name: 'Obsidian Pearl Black', hex: '#1A1E24', metalness: 0.76, roughness: 0.16, clearcoat: 1.0 },
        ];

  if (archetype === 'bakkie-4x4') {
    return {
      archetype,
      archetypeLabel,
      lengthM: 5.36,
      widthM: 1.92,
      heightM: 1.88,
      wheelbaseM: 3.22,
      groundClearanceMm: 272,
      wheelRadiusM: 0.42,
      tireWidthFrontM: 0.275,
      tireWidthRearM: 0.275,
      hasRearWing: false,
      hasRoofRails: true,
      hasBullbarOrBashPlate: true,
      caliperColorHex: '#C93B2B',
      drlColorHex: '#F59E0B',
      paintPresets,
    };
  }

  if (archetype === 'performance-coupe') {
    return {
      archetype,
      archetypeLabel,
      lengthM: 4.72,
      widthM: 1.9,
      heightM: 1.32,
      wheelbaseM: 2.76,
      groundClearanceMm: 108,
      wheelRadiusM: 0.36,
      tireWidthFrontM: 0.265,
      tireWidthRearM: 0.315,
      hasRearWing: modelLower.includes('gt3') || modelLower.includes('m4') || vehicle.powerKw >= 350,
      hasRoofRails: false,
      hasBullbarOrBashPlate: false,
      caliperColorHex: brandLower.includes('porsche') ? '#EAB308' : '#C93B2B',
      drlColorHex: '#E0F2FE',
      paintPresets,
    };
  }

  if (archetype === 'suv-crossover') {
    return {
      archetype,
      archetypeLabel,
      lengthM: 4.54,
      widthM: 1.85,
      heightM: 1.64,
      wheelbaseM: 2.68,
      groundClearanceMm: 185,
      wheelRadiusM: 0.37,
      tireWidthFrontM: 0.235,
      tireWidthRearM: 0.235,
      hasRearWing: false,
      hasRoofRails: true,
      hasBullbarOrBashPlate: false,
      caliperColorHex: '#64748B',
      drlColorHex: '#E0F2FE',
      paintPresets,
    };
  }

  if (archetype === 'superbike') {
    return {
      archetype,
      archetypeLabel,
      lengthM: 2.1,
      widthM: 0.84,
      heightM: 1.18,
      wheelbaseM: 1.46,
      groundClearanceMm: 140,
      wheelRadiusM: 0.31,
      tireWidthFrontM: 0.12,
      tireWidthRearM: 0.2,
      hasRearWing: true,
      hasRoofRails: false,
      hasBullbarOrBashPlate: false,
      caliperColorHex: '#EAB308',
      drlColorHex: '#E0F2FE',
      paintPresets,
    };
  }

  // Default: hot-hatch
  return {
    archetype: 'hot-hatch',
    archetypeLabel,
    lengthM: 4.29,
    widthM: 1.79,
    heightM: 1.44,
    wheelbaseM: 2.63,
    groundClearanceMm: 128,
    wheelRadiusM: 0.34,
    tireWidthFrontM: 0.235,
    tireWidthRearM: 0.235,
    hasRearWing: true,
    hasRoofRails: false,
    hasBullbarOrBashPlate: false,
    caliperColorHex: '#C93B2B',
    drlColorHex: '#E0F2FE',
    paintPresets,
  };
}
