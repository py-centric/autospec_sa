import { BodyStyle, VehicleListing, VehicleTrim } from '../types/vehicle';
import {
  FeatureAvailability,
  getBuyerFeaturesSpecSheet,
} from '../data/saBuyerFeatures';
import {
  AirbagPositionBreakdown,
  getSafetyRegionAndAirbagSpec,
  ZaSpecMatchStatus,
} from '../data/saSafetyAndMaintenanceSpecs';
import {
  SegmentCabinBenchmark,
  VehicleCabinAndErgonomicsSpec,
} from '../data/saCabinAndErgonomicsSpecs';

// ============================================================================
// 1. Visual 'Size Slider' Pure Logic (Cabin Space vs Class / Segment Average)
// ============================================================================

export type SizeSliderAxisGroup = 'legroom' | 'headroom';

export type SizeSliderStanding =
  | 'Generous vs Class Avg'
  | 'Above Class Avg'
  | 'Matches Class Avg'
  | 'Slightly Tighter'
  | 'Compact vs Class Avg'
  | 'Not Applicable';

export interface CabinSizeSliderTrack {
  id: 'front-legroom' | 'rear-legroom' | 'front-headroom' | 'rear-headroom';
  label: string;
  rowLabel: 'Front Row' | 'Rear Row';
  axisGroup: SizeSliderAxisGroup;
  applicable: boolean;
  notApplicableReason?: string;
  minScaleMm: number;
  maxScaleMm: number;
  vehicleMm: number;
  classAvgMm: number;
  deltaMm: number;
  deltaPct: number;
  vehicleTrackPct: number;
  classAvgTrackPct: number;
  standingLabel: SizeSliderStanding;
}

export interface CabinClassSizeSliderSummary {
  benchmarkLabel: string;
  isSegmentBenchmark: boolean;
  tracks: CabinSizeSliderTrack[];
  applicableCount: number;
  compositeSpaceIndexPct: number; // 100 = exact class average
  compositeSpaceDeltaMm: number; // average mm delta across applicable legroom + headroom tracks
  compositeStandingLabel:
    | 'Roomier Than Class Average'
    | 'Matches Class Average'
    | 'More Compact Than Class Average';
}

function clampPct(pct: number): number {
  if (!Number.isFinite(pct)) return 50;
  return Math.min(96, Math.max(4, Number(pct.toFixed(1))));
}

function buildSingleSpaceSliderTrack(params: {
  id: CabinSizeSliderTrack['id'];
  label: string;
  rowLabel: CabinSizeSliderTrack['rowLabel'];
  axisGroup: SizeSliderAxisGroup;
  applicable: boolean;
  notApplicableReason?: string;
  vehicleMm: number;
  classAvgMm: number;
  halfSpanMm: number;
}): CabinSizeSliderTrack {
  const {
    id,
    label,
    rowLabel,
    axisGroup,
    applicable,
    notApplicableReason,
    vehicleMm,
    classAvgMm,
    halfSpanMm,
  } = params;

  if (!applicable || vehicleMm <= 0 || classAvgMm <= 0) {
    return {
      id,
      label,
      rowLabel,
      axisGroup,
      applicable: false,
      notApplicableReason: notApplicableReason ?? 'Not Applicable',
      minScaleMm: 0,
      maxScaleMm: 0,
      vehicleMm: Math.max(0, vehicleMm),
      classAvgMm: Math.max(0, classAvgMm),
      deltaMm: 0,
      deltaPct: 0,
      vehicleTrackPct: 0,
      classAvgTrackPct: 50,
      standingLabel: 'Not Applicable',
    };
  }

  const rawMin = Math.min(classAvgMm - halfSpanMm, vehicleMm - 18);
  const rawMax = Math.max(classAvgMm + halfSpanMm, vehicleMm + 18);
  const minScaleMm = Math.max(100, Math.floor(rawMin / 5) * 5);
  const maxScaleMm = Math.max(minScaleMm + 40, Math.ceil(rawMax / 5) * 5);
  const span = maxScaleMm - minScaleMm;

  const vehicleTrackPct = clampPct(((vehicleMm - minScaleMm) / span) * 100);
  const classAvgTrackPct = clampPct(((classAvgMm - minScaleMm) / span) * 100);
  const deltaMm = Math.round(vehicleMm - classAvgMm);
  const deltaPct = Number(((deltaMm / classAvgMm) * 100).toFixed(1));

  const generousCutoff = axisGroup === 'legroom' ? 20 : 14;
  const aboveCutoff = 5;

  let standingLabel: SizeSliderStanding = 'Matches Class Avg';
  if (deltaMm >= generousCutoff) {
    standingLabel = 'Generous vs Class Avg';
  } else if (deltaMm > aboveCutoff) {
    standingLabel = 'Above Class Avg';
  } else if (deltaMm <= -generousCutoff) {
    standingLabel = 'Compact vs Class Avg';
  } else if (deltaMm < -aboveCutoff) {
    standingLabel = 'Slightly Tighter';
  }

  return {
    id,
    label,
    rowLabel,
    axisGroup,
    applicable: true,
    minScaleMm,
    maxScaleMm,
    vehicleMm,
    classAvgMm,
    deltaMm,
    deltaPct,
    vehicleTrackPct,
    classAvgTrackPct,
    standingLabel,
  };
}

export function buildCabinClassSizeSliders(
  spec: VehicleCabinAndErgonomicsSpec,
  benchmark: SegmentCabinBenchmark
): CabinClassSizeSliderSummary {
  const { cabin } = spec;
  const isTwoWheeler = cabin.isTwoWheeler;

  const tracks: CabinSizeSliderTrack[] = [
    buildSingleSpaceSliderTrack({
      id: 'front-legroom',
      label: isTwoWheeler ? 'Rider Saddle-to-Peg Legroom' : 'Front Legroom',
      rowLabel: 'Front Row',
      axisGroup: 'legroom',
      applicable: cabin.frontLegroomMm > 0 && benchmark.frontLegroomMm > 0,
      notApplicableReason: 'N/A',
      vehicleMm: cabin.frontLegroomMm,
      classAvgMm: benchmark.frontLegroomMm,
      halfSpanMm: isTwoWheeler ? 85 : 95,
    }),
    buildSingleSpaceSliderTrack({
      id: 'rear-legroom',
      label: isTwoWheeler ? 'Pillion Peg Legroom' : 'Rear Legroom',
      rowLabel: 'Rear Row',
      axisGroup: 'legroom',
      applicable:
        cabin.hasRearRow &&
        benchmark.hasRearRow &&
        cabin.rearLegroomMm > 0 &&
        benchmark.rearLegroomMm > 0,
      notApplicableReason: isTwoWheeler
        ? 'Solo Rider Saddle (No Pillion)'
        : 'Strict 2-Seater Cabin (No Rear Row)',
      vehicleMm: cabin.rearLegroomMm,
      classAvgMm: benchmark.rearLegroomMm,
      halfSpanMm: 120,
    }),
    buildSingleSpaceSliderTrack({
      id: 'front-headroom',
      label: 'Front Headroom',
      rowLabel: 'Front Row',
      axisGroup: 'headroom',
      applicable:
        !isTwoWheeler &&
        !benchmark.isTwoWheeler &&
        cabin.frontHeadroomMm > 0 &&
        benchmark.frontHeadroomMm > 0,
      notApplicableReason: 'Open-Air Motorcycle Cockpit',
      vehicleMm: cabin.frontHeadroomMm,
      classAvgMm: benchmark.frontHeadroomMm,
      halfSpanMm: 60,
    }),
    buildSingleSpaceSliderTrack({
      id: 'rear-headroom',
      label: 'Rear Headroom',
      rowLabel: 'Rear Row',
      axisGroup: 'headroom',
      applicable:
        !isTwoWheeler &&
        !benchmark.isTwoWheeler &&
        cabin.hasRearRow &&
        benchmark.hasRearRow &&
        cabin.rearHeadroomMm > 0 &&
        benchmark.rearHeadroomMm > 0,
      notApplicableReason: isTwoWheeler
        ? 'Open-Air Motorcycle Cockpit'
        : 'Strict 2-Seater Cabin (No Rear Row)',
      vehicleMm: cabin.rearHeadroomMm,
      classAvgMm: benchmark.rearHeadroomMm,
      halfSpanMm: 65,
    }),
  ];

  const activeTracks = tracks.filter((t) => t.applicable);
  const applicableCount = activeTracks.length;

  const compositeSpaceDeltaMm =
    applicableCount > 0
      ? Math.round(
          activeTracks.reduce((acc, t) => acc + t.deltaMm, 0) / applicableCount
        )
      : 0;

  const compositeSpaceIndexPct =
    applicableCount > 0
      ? Number(
          (
            activeTracks.reduce(
              (acc, t) => acc + (t.vehicleMm / t.classAvgMm) * 100,
              0
            ) / applicableCount
          ).toFixed(1)
        )
      : 100;

  const compositeStandingLabel: CabinClassSizeSliderSummary['compositeStandingLabel'] =
    compositeSpaceDeltaMm > 5
      ? 'Roomier Than Class Average'
      : compositeSpaceDeltaMm < -5
      ? 'More Compact Than Class Average'
      : 'Matches Class Average';

  return {
    benchmarkLabel: benchmark.label,
    isSegmentBenchmark: benchmark.id.startsWith('segment:'),
    tracks,
    applicableCount,
    compositeSpaceIndexPct,
    compositeSpaceDeltaMm,
    compositeStandingLabel,
  };
}

// ============================================================================
// 2. Dynamic Safety, Occupancy Safety Ratings & Trim-Resolved ADAS Comparison
// ============================================================================

export interface OccupancySafetyPillar {
  id: 'adult-occupant' | 'child-occupant' | 'pedestrian-vru' | 'safety-assist';
  label: string;
  shortLabel: string;
  weightPct: number;
  vehicleScorePct: number;
  benchmarkScorePct: number;
  deltaPct: number;
  standing: 'Above Benchmark' | 'Matches Benchmark' | 'Below Benchmark';
  protocolSummary: string;
}

export interface OccupantRestraintMetadata {
  isofixAnchorsLabel: string;
  frontPassengerAirbagDeactivation: string;
  farSideProtectionLabel: string;
  pretensionersAndLoadLimitersLabel: string;
}

export interface SpecificAdasFeatureComparison {
  id:
    | 'aeb-forward-collision'
    | 'adaptive-cruise-control'
    | 'lane-keep-centering'
    | 'blind-spot-cross-traffic'
    | 'camera-360-park-braking'
    | 'matrix-lighting-driver-alert';
  label: string;
  availability: FeatureAvailability;
  pointsAwarded: number; // 100 = Standard, 50 = Optional, 0 = Not Available
  hardwareAndProtocolNote: string;
  classNormLabel: string;
}

export interface SafetyComparativeGauge {
  id: 'occupancy-composite' | 'airbag-restraints' | 'adas-equipage';
  label: string;
  vehicleDisplayValue: string;
  benchmarkDisplayValue: string;
  deltaDisplayValue: string;
  vehicleGaugePct: number; // 0..100 visual bar scale
  benchmarkGaugePct: number; // 0..100 visual benchmark marker
  standing: 'Above Benchmark' | 'Matches Benchmark' | 'Below Benchmark';
}

export interface VehicleSafetyAndOccupancyEvaluation {
  vehicleId: string;
  isMotorbike: boolean;
  activeTrimId: string;
  activeTrimName: string;
  benchmarkLabel: string;
  isRivalVehicleComparison: boolean;
  // NCAP Headline
  ratingAgency: string;
  testedRegion: string;
  testYear: number;
  stars: number;
  benchmarkStars: number;
  zaSpecMatchStatus: ZaSpecMatchStatus;
  zaDifferenceSummary: string;
  // Airbags
  zaAirbagCount: number;
  testedAirbagCount: number;
  benchmarkAirbagCount: number;
  deltaAirbagsVsBenchmark: number;
  airbagPositions: AirbagPositionBreakdown[];
  // Occupancy Safety Ratings
  occupancyPillars: OccupancySafetyPillar[];
  compositeOccupancyPct: number;
  benchmarkCompositeOccupancyPct: number;
  deltaCompositeOccupancyPct: number;
  restraintMetadata: OccupantRestraintMetadata;
  // Trim-Dynamic ADAS Suite
  adasFeatures: SpecificAdasFeatureComparison[];
  standardAdasCount: number;
  optionalAdasCount: number;
  unavailableAdasCount: number;
  adasEquipageScorePct: number;
  benchmarkAdasScorePct: number;
  deltaAdasScorePct: number;
  // Comparative Visual Indicators
  comparativeGauges: SafetyComparativeGauge[];
  overallSafetyStanding:
    | 'Class-Leading Safety Suite'
    | 'Above Class Average'
    | 'Matches Class Average'
    | 'Below Class Average - Check Trim/Options';
  overallSafetySummary: string;
}

interface SegmentSafetyBenchmarkSpec {
  stars: number;
  airbags: number;
  adultPct: number;
  childPct: number;
  pedestrianPct: number;
  safetyAssistPct: number;
  adasScorePct: number;
}

const SA_SEGMENT_SAFETY_BENCHMARKS: Record<BodyStyle, SegmentSafetyBenchmarkSpec> = {
  Hatchback: {
    stars: 4.0,
    airbags: 4.5,
    adultPct: 79,
    childPct: 75,
    pedestrianPct: 68,
    safetyAssistPct: 64,
    adasScorePct: 48,
  },
  'Hot Hatch': {
    stars: 4.3,
    airbags: 6.3,
    adultPct: 83,
    childPct: 79,
    pedestrianPct: 70,
    safetyAssistPct: 71,
    adasScorePct: 58,
  },
  'SUV / Crossover': {
    stars: 4.8,
    airbags: 6.7,
    adultPct: 87,
    childPct: 86,
    pedestrianPct: 76,
    safetyAssistPct: 77,
    adasScorePct: 74,
  },
  'Bakkie 4x4': {
    stars: 4.7,
    airbags: 6.8,
    adultPct: 88,
    childPct: 86,
    pedestrianPct: 78,
    safetyAssistPct: 76,
    adasScorePct: 62,
  },
  'Performance Coupe': {
    stars: 4.9,
    airbags: 6.2,
    adultPct: 92,
    childPct: 82,
    pedestrianPct: 80,
    safetyAssistPct: 75,
    adasScorePct: 64,
  },
  'Executive Sedan': {
    stars: 5.0,
    airbags: 7.0,
    adultPct: 91,
    childPct: 87,
    pedestrianPct: 81,
    safetyAssistPct: 82,
    adasScorePct: 80,
  },
  Superbike: {
    stars: 0,
    airbags: 0,
    adultPct: 88, // Active IMU Cornering ABS & Slip Control Index
    childPct: 0,
    pedestrianPct: 74, // ECE R78 Stopping Distance & Visibility Index
    safetyAssistPct: 84, // 6-Axis IMU Intervention Index
    adasScorePct: 55,
  },
  'Adventure Bike': {
    stars: 0,
    airbags: 0,
    adultPct: 90,
    childPct: 0,
    pedestrianPct: 78,
    safetyAssistPct: 86,
    adasScorePct: 68,
  },
  'Naked Sport': {
    stars: 0,
    airbags: 0,
    adultPct: 85,
    childPct: 0,
    pedestrianPct: 74,
    safetyAssistPct: 80,
    adasScorePct: 52,
  },
};

function availabilityToPoints(av: FeatureAvailability): number {
  if (av === 'Standard') return 100;
  if (av === 'Optional') return 50;
  return 0;
}

function classifyDeltaStanding(
  delta: number,
  tolerance: number
): 'Above Benchmark' | 'Matches Benchmark' | 'Below Benchmark' {
  if (delta > tolerance) return 'Above Benchmark';
  if (delta < -tolerance) return 'Below Benchmark';
  return 'Matches Benchmark';
}

function resolveAutonomousEmergencyBraking(
  vehicle: VehicleListing,
  trim: VehicleTrim
): [FeatureAvailability, string] {
  if (vehicle.category === 'motorbike') {
    if (vehicle.id === 'bmw-r1300gs-demo') {
      return [
        'Standard',
        'Front Collision Warning (FCW) with automated brake-pressure intervention + Full Integral Cornering ABS Pro',
      ];
    }
    return [
      'Standard',
      '6-Axis IMU Cornering ABS (Bosch EVO / Yamaha BC2) prevents front tuck under mid-corner emergency braking',
    ];
  }

  switch (vehicle.id) {
    case 'vw-golf-8-gti-r': {
      const isR = trim.id === 'golf-8-r' || trim.name.toLowerCase().includes(' r ');
      return isR
        ? [
            'Standard',
            'Front Assist Autonomous Emergency Braking (AEB) with pedestrian & cyclist monitoring standard on SA Golf R',
          ]
        : [
            'Optional',
            'Front Assist AEB bundled inside the IQ.Drive Package on SA Golf 8 GTI (verify option code on used units)',
          ];
    }
    case 'toyota-hilux-gd6': {
      const hasTss = trim.id !== 'hilux-raider';
      return hasTss
        ? [
            'Standard',
            'Toyota Safety Sense Pre-Collision System (PCS) forward radar/camera AEB standard on Legend RS & GR-Sport III',
          ]
        : [
            'Not Available',
            'Omitted on Raider 2.8 GD-6 trim in ZA (standard ABS, Brake Assist & Trailer Sway Control fitted)',
          ];
    }
    case 'ford-ranger-nextgen': {
      const hasFullAdas = trim.id !== 'ranger-xlt-20';
      return hasFullAdas
        ? [
            'Standard',
            'Pre-Collision Assist AEB with Junction Intersection Braking, Pedestrian Detection & Post-Collision Braking',
          ]
        : [
            'Optional',
            'Post-Collision Braking standard; radar Pre-Collision AEB optional via Ford Upgrade Pack on SA XLT',
          ];
    }
    case 'bmw-m4-comp-demo':
      return [
        'Standard',
        'Front Collision Warning with City Braking intervention & active pop-up pedestrian bonnet actuators',
      ];
    case 'porsche-911-gt3-992':
      return [
        'Standard',
        'Porsche Warn and Brake Assist (camera-based forward collision warning & autonomous emergency braking)',
      ];
    case 'suzuki-swift-sa':
      return [
        'Not Available',
        'Indian-sourced ZA Swift 1.2 omits European Dual Sensor Brake Support II (AEB); standard ESP & ABS/EBD fitted',
      ];
    case 'toyota-corolla-cross-demo': {
      const isXr = trim.id === 'cc-xr-hybrid-demo';
      return isXr
        ? [
            'Standard',
            'Toyota Safety Sense Pre-Collision AEB standard on Durban-built XR Hybrid & GR-Sport',
          ]
        : [
            'Not Available',
            'Pre-Collision AEB reserved for XR & GR-Sport trims in South Africa (omitted on Xi & XS)',
          ];
    }
    case 'vw-polo-gti-modified':
      return [
        'Optional',
        'Front Assist AEB with City Emergency Braking optional via SA IQ.Drive Safety Package on Kariega-built Polo GTI',
      ];
    case 'hyundai-tucson-2025': {
      const isNLine = trim.id === 'tucson-nline-awd';
      return isNLine
        ? [
            'Standard',
            'Hyundai SmartSense Forward Collision-Avoidance Assist (FCA) with car, pedestrian & cyclist AEB',
          ]
        : [
            'Not Available',
            'Forward Collision AEB fitted on Elite & N-Line AWD; omitted on entry SA Tucson trims',
          ];
    }
    case 'volvo-ex30-ev':
      return [
        'Standard',
        'Safe Space Technology Intersection Auto-Brake, Vehicle/Pedestrian/Cyclist/Scooter AEB standard across every SA trim',
      ];
    case 'audi-q8-phev':
      return [
        'Standard',
        'Audi Pre Sense Front & Pre Sense Basic autonomous emergency braking with belt tensioning & window close',
      ];
    default: {
      const hasAebInList = vehicle.safetySA.standardSafetyFeatures.some((f) =>
        /aeb|pre-collision|pre sense|autonomous|collision/i.test(f)
      );
      return hasAebInList
        ? ['Standard', 'Factory forward collision warning & Autonomous Emergency Braking (AEB)']
        : ['Optional', 'Trim-dependent forward collision mitigation (verify ZA build sheet)'];
    }
  }
}

function buildRestraintMetadata(
  vehicle: VehicleListing,
  zaAirbagCount: number,
  airbagPositions: AirbagPositionBreakdown[]
): OccupantRestraintMetadata {
  if (vehicle.category === 'motorbike') {
    return {
      isofixAnchorsLabel: 'Not Applicable (2-Wheel Motorcycle Saddle)',
      frontPassengerAirbagDeactivation:
        '0 Chassis Airbags · Compatible with autonomous wireless D-Air / Tech-Air rider vests',
      farSideProtectionLabel: '6-Axis IMU Highside & Low-Side Slip Prevention',
      pretensionersAndLoadLimitersLabel:
        'FIM / ECE 22.06 Helmet & CE Level-2 Armour Recommended',
    };
  }

  const hasCentreBag = airbagPositions.some((p) =>
    /centre|center|far-side|inner/i.test(p.position)
  );
  const hasKneeBag = airbagPositions.some((p) => /knee/i.test(p.position));

  if (vehicle.id === 'porsche-911-gt3-992') {
    return {
      isofixAnchorsLabel:
        'Strict 2-Seater GT Cockpit (No Rear Seats · Optional Front Passenger ISOFIX Prep)',
      frontPassengerAirbagDeactivation:
        'Key-operated front passenger airbag cutoff switch inside glovebox flank',
      farSideProtectionLabel:
        'POSIP Door-Beams + Upward-Deploying Door Head Airbags (Optional Clubsport Half-Cage)',
      pretensionersAndLoadLimitersLabel:
        'Pyrotechnic 3-point belt pretensioners (6-point Schroth harness mounts on Clubsport)',
    };
  }

  const hasFrontIsofixToo =
    vehicle.id === 'vw-golf-8-gti-r' ||
    vehicle.id === 'audi-q8-phev' ||
    vehicle.id === 'volvo-ex30-ev';

  return {
    isofixAnchorsLabel: hasFrontIsofixToo
      ? '3× i-Size / ISOFIX Points (2× Outer Rear + Top-Tether & 1× Front Passenger)'
      : '2× Outer Rear ISOFIX + Top-Tether Child Restraint Anchors',
    frontPassengerAirbagDeactivation:
      'Manual / Automatic Front-Passenger Airbag Cutoff Switch for Rear-Facing Infant CRS',
    farSideProtectionLabel: hasCentreBag
      ? 'Equipped - Front Centre Far-Side Interaction Airbag Prevents Occupant Head Clash'
      : hasKneeBag
      ? `Driver Knee Airbag Fitted (${zaAirbagCount} Total Airbags · No Front-Centre Far-Side Bag on ZA Spec)`
      : `${zaAirbagCount}-Airbag Curtain & Thorax Envelope (No Front-Centre Far-Side Bag on ZA Spec)`,
    pretensionersAndLoadLimitersLabel:
      'Dual Front & Outer-Rear Pyrotechnic Seatbelt Pretensioners with Adaptive Force Limiters',
  };
}

function computeRawVehicleSafetyMetrics(
  vehicle: VehicleListing,
  activeTrimId?: string
) {
  const isMotorbike = vehicle.category === 'motorbike';
  const safetySpec = getSafetyRegionAndAirbagSpec(vehicle);
  const activeTrim =
    (activeTrimId ? vehicle.trims.find((t) => t.id === activeTrimId) : undefined) ??
    vehicle.trims[0];
  const buyerFeatures = getBuyerFeaturesSpecSheet(vehicle, activeTrim?.id);
  const segDefault =
    SA_SEGMENT_SAFETY_BENCHMARKS[vehicle.bodyStyle] ??
    SA_SEGMENT_SAFETY_BENCHMARKS['SUV / Crossover'];

  const findFeature = (carId: string, motoId?: string) =>
    buyerFeatures.items.find((i) => i.id === (isMotorbike && motoId ? motoId : carId));

  const [aebAvailability, aebNote] = resolveAutonomousEmergencyBraking(
    vehicle,
    activeTrim
  );
  const accItem = findFeature('adaptive-cruise-control', 'acc');
  const laneItem = findFeature('center-lane-keep', 'center-lane-keep');
  const blindSpotItem = findFeature('blind-spot-monitor', 'blind-spot');
  const cam360Item = findFeature('camera-360');
  const matrixItem = findFeature('matrix-headlights');

  const adasFeatures: SpecificAdasFeatureComparison[] = isMotorbike
    ? [
        {
          id: 'aeb-forward-collision',
          label:
            vehicle.id === 'bmw-r1300gs-demo'
              ? 'Cornering ABS Pro & Radar Front Collision Warning'
              : '6-Axis IMU Cornering ABS & Emergency Brake Control',
          availability: aebAvailability,
          pointsAwarded: availabilityToPoints(aebAvailability),
          hardwareAndProtocolNote: aebNote,
          classNormLabel: 'Standard across modern 1000cc+ motorcycles',
        },
        {
          id: 'adaptive-cruise-control',
          label: 'Radar Adaptive Cruise Control (ACC)',
          availability: accItem?.availability ?? 'Not Available',
          pointsAwarded: availabilityToPoints(accItem?.availability ?? 'Not Available'),
          hardwareAndProtocolNote:
            accItem?.detail ?? 'Electronic ride-by-wire throttle without front radar',
          classNormLabel: 'Equipped on flagship Adventure tourers; omitted on Superbikes',
        },
        {
          id: 'lane-keep-centering',
          label: '6-Axis IMU Lean Traction, Slide & Wheelie Control',
          availability: 'Standard',
          pointsAwarded: 100,
          hardwareAndProtocolNote:
            'Lean-angle-sensitive traction, slide & front-wheel lift intervention (replaces car lane-steering)',
          classNormLabel: 'Standard on flagship SA Superbikes & Adventure bikes',
        },
        {
          id: 'blind-spot-cross-traffic',
          label: 'Rear Radar Blind-Spot & Lane-Change Warning',
          availability: blindSpotItem?.availability ?? 'Not Available',
          pointsAwarded: availabilityToPoints(
            blindSpotItem?.availability ?? 'Not Available'
          ),
          hardwareAndProtocolNote:
            blindSpotItem?.detail ?? 'Convex mirrors only (no rear blind-spot radar)',
          classNormLabel: 'Emerging on flagship radar-equipped Adventure tourers',
        },
        {
          id: 'camera-360-park-braking',
          label: 'Hill-Start Control & Dynamic Brake Light',
          availability: vehicle.id === 'bmw-r1300gs-demo' ? 'Standard' : 'Optional',
          pointsAwarded: vehicle.id === 'bmw-r1300gs-demo' ? 100 : 50,
          hardwareAndProtocolNote:
            vehicle.id === 'bmw-r1300gs-demo'
              ? 'Hill Start Control Pro + emergency hazard brake-light strobing standard'
              : 'Emergency deceleration brake-flash logic; manual rear brake hill hold',
          classNormLabel: 'Standard on Adventure bikes; track-focused on Superbikes',
        },
        {
          id: 'matrix-lighting-driver-alert',
          label: 'Cornering LED Matrix / Adaptive Bending Headlight',
          availability:
            vehicle.id === 'bmw-r1300gs-demo' ? 'Standard' : 'Not Available',
          pointsAwarded: vehicle.id === 'bmw-r1300gs-demo' ? 100 : 0,
          hardwareAndProtocolNote:
            vehicle.id === 'bmw-r1300gs-demo'
              ? 'Matrix LED Headlight Pro tilts beam into apexes based on lean IMU'
              : 'High-intensity projector LED headlight with DRL signature',
          classNormLabel: 'Equipped on touring flagships',
        },
      ]
    : [
        {
          id: 'aeb-forward-collision',
          label: 'Autonomous Emergency Braking (AEB / Forward Collision)',
          availability: aebAvailability,
          pointsAwarded: availabilityToPoints(aebAvailability),
          hardwareAndProtocolNote: aebNote,
          classNormLabel: 'Expected Standard on 5-Star NCAP trims',
        },
        {
          id: 'adaptive-cruise-control',
          label: 'Adaptive Cruise Control (ACC with Distance / Stop & Go)',
          availability: accItem?.availability ?? 'Optional',
          pointsAwarded: availabilityToPoints(accItem?.availability ?? 'Optional'),
          hardwareAndProtocolNote:
            accItem?.detail ?? 'Radar/camera adaptive speed & following-gap control',
          classNormLabel: 'Standard on upper SUV/Exec trims · Optional on Hot Hatches',
        },
        {
          id: 'lane-keep-centering',
          label: 'Active Lane Keep & Lane Centering Assist',
          availability: laneItem?.availability ?? 'Not Available',
          pointsAwarded: availabilityToPoints(laneItem?.availability ?? 'Not Available'),
          hardwareAndProtocolNote:
            laneItem?.detail ?? 'Active steering torque keeps vehicle centered in lane',
          classNormLabel: 'Level 2 highway travel assist benchmark',
        },
        {
          id: 'blind-spot-cross-traffic',
          label: 'Blind-Spot Monitoring & Rear Cross-Traffic Alert',
          availability: blindSpotItem?.availability ?? 'Optional',
          pointsAwarded: availabilityToPoints(
            blindSpotItem?.availability ?? 'Optional'
          ),
          hardwareAndProtocolNote:
            blindSpotItem?.detail ?? 'Rear-quarter radar warns of adjacent-lane vehicles',
          classNormLabel: 'High-value urban & N1 multi-lane safety aid',
        },
        {
          id: 'camera-360-park-braking',
          label:
            cam360Item?.availability === 'Standard'
              ? '360° Surround-View Camera & PDC Manoeuvre Braking'
              : '360° Surround Camera (Reverse Cam + PDC Baseline)',
          availability:
            cam360Item?.availability === 'Not Available'
              ? vehicle.id === 'suzuki-swift-sa'
                ? 'Not Available'
                : 'Optional'
              : cam360Item?.availability ?? 'Optional',
          pointsAwarded:
            cam360Item?.availability === 'Standard'
              ? 100
              : cam360Item?.availability === 'Optional'
              ? 65
              : vehicle.id === 'suzuki-swift-sa'
              ? 25 // Rear camera + rear sensors on GLX, no 360 or auto-brake
              : 45, // HD Reverse camera + Front/Rear PDC standard, no 360 overhead
          hardwareAndProtocolNote:
            cam360Item?.detail ?? 'Reversing camera & ultrasonic Park Distance Control',
          classNormLabel: '360° standard on flagship SUVs/Bakkies; Reverse Cam on Hatches',
        },
        {
          id: 'matrix-lighting-driver-alert',
          label: 'Matrix / Adaptive Glare-Free LED & Driver Fatigue Alert',
          availability: matrixItem?.availability ?? 'Optional',
          pointsAwarded: availabilityToPoints(matrixItem?.availability ?? 'Optional'),
          hardwareAndProtocolNote:
            matrixItem?.detail ?? 'Auto high-beam LED headlights & steering fatigue monitor',
          classNormLabel: 'Vital for unlit South African national & rural roads',
        },
      ];

  const standardAdasCount = adasFeatures.filter(
    (f) => f.availability === 'Standard'
  ).length;
  const optionalAdasCount = adasFeatures.filter(
    (f) => f.availability === 'Optional'
  ).length;
  const unavailableAdasCount = adasFeatures.filter(
    (f) => f.availability === 'Not Available'
  ).length;

  const adasEquipageScorePct = Math.round(
    adasFeatures.reduce((sum, f) => sum + f.pointsAwarded, 0) / adasFeatures.length
  );

  // Resolve Occupancy Safety Ratings (ensuring deterministic numbers for all 4 pillars)
  const adultPct = isMotorbike
    ? vehicle.id === 'bmw-r1300gs-demo'
      ? 93
      : 90
    : safetySpec.adultScorePct ?? segDefault.adultPct;

  const childPct = isMotorbike
    ? 0
    : safetySpec.childScorePct ?? segDefault.childPct;

  const pedestrianPct = isMotorbike
    ? vehicle.id === 'bmw-r1300gs-demo'
      ? 84
      : 76
    : safetySpec.pedestrianScorePct ?? segDefault.pedestrianPct;

  const safetyAssistPct = isMotorbike
    ? vehicle.id === 'bmw-r1300gs-demo'
      ? 92
      : 85
    : safetySpec.safetyAssistScorePct ?? segDefault.safetyAssistPct;

  const compositeOccupancyPct = isMotorbike
    ? Math.round(adultPct * 0.45 + pedestrianPct * 0.2 + safetyAssistPct * 0.35)
    : Math.round(
        adultPct * 0.4 +
          childPct * 0.3 +
          pedestrianPct * 0.15 +
          safetyAssistPct * 0.15
      );

  return {
    isMotorbike,
    safetySpec,
    activeTrim,
    segDefault,
    adasFeatures,
    standardAdasCount,
    optionalAdasCount,
    unavailableAdasCount,
    adasEquipageScorePct,
    adultPct,
    childPct,
    pedestrianPct,
    safetyAssistPct,
    compositeOccupancyPct,
  };
}

export function evaluateVehicleSafetyAndOccupancy(
  vehicle: VehicleListing,
  activeTrimId?: string,
  comparisonRivalVehicle?: VehicleListing | null
): VehicleSafetyAndOccupancyEvaluation {
  const current = computeRawVehicleSafetyMetrics(vehicle, activeTrimId);
  const {
    isMotorbike,
    safetySpec,
    activeTrim,
    segDefault,
    adasFeatures,
    standardAdasCount,
    optionalAdasCount,
    unavailableAdasCount,
    adasEquipageScorePct,
    adultPct,
    childPct,
    pedestrianPct,
    safetyAssistPct,
    compositeOccupancyPct,
  } = current;

  const rivalMetrics =
    comparisonRivalVehicle && comparisonRivalVehicle.id !== vehicle.id
      ? computeRawVehicleSafetyMetrics(
          comparisonRivalVehicle,
          comparisonRivalVehicle.trims[0]?.id
        )
      : null;

  const benchmarkLabel = rivalMetrics
    ? `${comparisonRivalVehicle!.year} ${comparisonRivalVehicle!.brand} ${comparisonRivalVehicle!.model}`
    : `${vehicle.bodyStyle} Class Average`;

  const benchmarkStars = rivalMetrics
    ? rivalMetrics.safetySpec.stars
    : segDefault.stars;
  const benchmarkAirbagCount = rivalMetrics
    ? rivalMetrics.safetySpec.zaMarketSpec.airbagCount
    : segDefault.airbags;

  const benchAdultPct = rivalMetrics ? rivalMetrics.adultPct : segDefault.adultPct;
  const benchChildPct = rivalMetrics ? rivalMetrics.childPct : segDefault.childPct;
  const benchPedestrianPct = rivalMetrics
    ? rivalMetrics.pedestrianPct
    : segDefault.pedestrianPct;
  const benchSafetyAssistPct = rivalMetrics
    ? rivalMetrics.safetyAssistPct
    : segDefault.safetyAssistPct;

  const benchmarkCompositeOccupancyPct = rivalMetrics
    ? rivalMetrics.compositeOccupancyPct
    : isMotorbike
    ? Math.round(
        benchAdultPct * 0.45 +
          benchPedestrianPct * 0.2 +
          benchSafetyAssistPct * 0.35
      )
    : Math.round(
        benchAdultPct * 0.4 +
          benchChildPct * 0.3 +
          benchPedestrianPct * 0.15 +
          benchSafetyAssistPct * 0.15
      );

  const benchmarkAdasScorePct = rivalMetrics
    ? rivalMetrics.adasEquipageScorePct
    : segDefault.adasScorePct;

  const occupancyPillars: OccupancySafetyPillar[] = isMotorbike
    ? [
        {
          id: 'adult-occupant',
          label: 'Rider Cornering & Stability Envelope',
          shortLabel: 'Rider Stability',
          weightPct: 45,
          vehicleScorePct: adultPct,
          benchmarkScorePct: benchAdultPct,
          deltaPct: adultPct - benchAdultPct,
          standing: classifyDeltaStanding(adultPct - benchAdultPct, 2),
          protocolSummary:
            '6-Axis IMU lean-sensitive Cornering ABS, highside slip mitigation & chassis anti-dive control.',
        },
        {
          id: 'pedestrian-vru',
          label: 'ECE R78 Emergency Stopping & Conspicuity',
          shortLabel: 'Braking & Visibility',
          weightPct: 20,
          vehicleScorePct: pedestrianPct,
          benchmarkScorePct: benchPedestrianPct,
          deltaPct: pedestrianPct - benchPedestrianPct,
          standing: classifyDeltaStanding(pedestrianPct - benchPedestrianPct, 2),
          protocolSummary:
            'Radial monobloc brake deceleration stability, DRL signature & emergency brake-flash hazard signaling.',
        },
        {
          id: 'safety-assist',
          label: 'Active Rider Electronics & Radar Intervention',
          shortLabel: 'Rider Assist',
          weightPct: 35,
          vehicleScorePct: safetyAssistPct,
          benchmarkScorePct: benchSafetyAssistPct,
          deltaPct: safetyAssistPct - benchSafetyAssistPct,
          standing: classifyDeltaStanding(safetyAssistPct - benchSafetyAssistPct, 2),
          protocolSummary:
            'Traction/slide/wheelie control algorithms, engine-brake regulation & optional front/rear collision radar.',
        },
      ]
    : [
        {
          id: 'adult-occupant',
          label: 'Adult Occupant Protection',
          shortLabel: 'Adult Occupant',
          weightPct: 40,
          vehicleScorePct: adultPct,
          benchmarkScorePct: benchAdultPct,
          deltaPct: adultPct - benchAdultPct,
          standing: classifyDeltaStanding(adultPct - benchAdultPct, 2),
          protocolSummary:
            '50 km/h MPDB frontal offset, full-width rigid barrier, 60 km/h side mobile barrier, 32 km/h oblique pole & whiplash.',
        },
        {
          id: 'child-occupant',
          label: 'Child Occupant Protection',
          shortLabel: 'Child Occupant',
          weightPct: 30,
          vehicleScorePct: childPct,
          benchmarkScorePct: benchChildPct,
          deltaPct: childPct - benchChildPct,
          standing: classifyDeltaStanding(childPct - benchChildPct, 2),
          protocolSummary:
            '6-year & 10-year Q-dummy frontal/lateral crash telemetry, ISOFIX / i-Size CRS fitment audit & passenger airbag cutoff.',
        },
        {
          id: 'pedestrian-vru',
          label: 'Vulnerable Road User (Pedestrian & Cyclist)',
          shortLabel: 'Pedestrian / VRU',
          weightPct: 15,
          vehicleScorePct: pedestrianPct,
          benchmarkScorePct: benchPedestrianPct,
          deltaPct: pedestrianPct - benchPedestrianPct,
          standing: classifyDeltaStanding(pedestrianPct - benchPedestrianPct, 2),
          protocolSummary:
            'Bonnet/windscreen headform impact attenuation, bumper leg/pelvis energy absorption & cyclist/pedestrian AEB response.',
        },
        {
          id: 'safety-assist',
          label: 'NCAP Safety Assist Protocol',
          shortLabel: 'Safety Assist',
          weightPct: 15,
          vehicleScorePct: safetyAssistPct,
          benchmarkScorePct: benchSafetyAssistPct,
          deltaPct: safetyAssistPct - benchSafetyAssistPct,
          standing: classifyDeltaStanding(safetyAssistPct - benchSafetyAssistPct, 2),
          protocolSummary:
            'Car-to-car AEB junction/highway scenarios, Emergency Lane Keeping, occupant seatbelt monitoring & speed assistance.',
        },
      ];

  const zaAirbagCount = safetySpec.zaMarketSpec.airbagCount;
  const testedAirbagCount = safetySpec.testedVersionSpec.airbagCount;
  const deltaAirbagsVsBenchmark = Number(
    (zaAirbagCount - benchmarkAirbagCount).toFixed(1)
  );
  const deltaCompositeOccupancyPct =
    compositeOccupancyPct - benchmarkCompositeOccupancyPct;
  const deltaAdasScorePct = adasEquipageScorePct - benchmarkAdasScorePct;

  // 3 Comparative Visual Indicator Gauges
  const airbagScaleMax = 9;
  const comparativeGauges: SafetyComparativeGauge[] = [
    {
      id: 'occupancy-composite',
      label: isMotorbike
        ? 'Active Rider Protection Index'
        : 'Composite Occupancy Safety Rating',
      vehicleDisplayValue: `${compositeOccupancyPct}%`,
      benchmarkDisplayValue: `${benchmarkCompositeOccupancyPct}%`,
      deltaDisplayValue: `${deltaCompositeOccupancyPct > 0 ? '+' : ''}${deltaCompositeOccupancyPct}%`,
      vehicleGaugePct: Math.min(100, Math.max(5, compositeOccupancyPct)),
      benchmarkGaugePct: Math.min(100, Math.max(5, benchmarkCompositeOccupancyPct)),
      standing: classifyDeltaStanding(deltaCompositeOccupancyPct, 2),
    },
    {
      id: 'airbag-restraints',
      label: isMotorbike
        ? 'Rider Wireless Airbag Vest Readiness'
        : 'ZA Cabin Airbag Restraint Count',
      vehicleDisplayValue: isMotorbike
        ? '0 Chassis · Vest Ready'
        : `${zaAirbagCount} Airbags`,
      benchmarkDisplayValue: isMotorbike
        ? '0 Chassis (Moto Class)'
        : `${benchmarkAirbagCount.toFixed(1)} Airbags`,
      deltaDisplayValue: isMotorbike
        ? 'ECE Standard'
        : `${deltaAirbagsVsBenchmark > 0 ? '+' : ''}${deltaAirbagsVsBenchmark.toFixed(1)} Bags`,
      vehicleGaugePct: isMotorbike
        ? 100
        : Math.min(100, Math.max(8, Math.round((zaAirbagCount / airbagScaleMax) * 100))),
      benchmarkGaugePct: isMotorbike
        ? 100
        : Math.min(
            100,
            Math.max(8, Math.round((benchmarkAirbagCount / airbagScaleMax) * 100))
          ),
      standing: isMotorbike
        ? 'Matches Benchmark'
        : classifyDeltaStanding(deltaAirbagsVsBenchmark, 0.35),
    },
    {
      id: 'adas-equipage',
      label: `Trim ADAS Suite (${activeTrim?.name ?? 'Selected Trim'})`,
      vehicleDisplayValue: `${adasEquipageScorePct}% (${standardAdasCount}/${adasFeatures.length} Std)`,
      benchmarkDisplayValue: `${benchmarkAdasScorePct}%`,
      deltaDisplayValue: `${deltaAdasScorePct > 0 ? '+' : ''}${deltaAdasScorePct}%`,
      vehicleGaugePct: Math.min(100, Math.max(5, adasEquipageScorePct)),
      benchmarkGaugePct: Math.min(100, Math.max(5, benchmarkAdasScorePct)),
      standing: classifyDeltaStanding(deltaAdasScorePct, 4),
    },
  ];

  // Overall Safety Standing Verdict
  const combinedDelta =
    deltaCompositeOccupancyPct * 0.5 +
    deltaAdasScorePct * 0.35 +
    (isMotorbike ? 0 : deltaAirbagsVsBenchmark * 6);

  let overallSafetyStanding: VehicleSafetyAndOccupancyEvaluation['overallSafetyStanding'] =
    'Matches Class Average';
  if (!isMotorbike && safetySpec.stars > 0 && safetySpec.stars < 4) {
    overallSafetyStanding = 'Below Class Average - Check Trim/Options';
  } else if (combinedDelta >= 8 && adasEquipageScorePct >= 75) {
    overallSafetyStanding = 'Class-Leading Safety Suite';
  } else if (combinedDelta > 3) {
    overallSafetyStanding = 'Above Class Average';
  } else if (combinedDelta < -4 || adasEquipageScorePct < 45) {
    overallSafetyStanding = 'Below Class Average - Check Trim/Options';
  }

  const overallSafetySummary = isMotorbike
    ? `${vehicle.brand} ${vehicle.model} (${activeTrim?.name ?? 'SA Spec'}) scores ${compositeOccupancyPct}% on active IMU rider protection and ${adasEquipageScorePct}% on electronic rider assistance (${standardAdasCount}/${adasFeatures.length} systems standard) vs ${benchmarkLabel}.`
    : `${vehicle.brand} ${vehicle.model} (${activeTrim?.name ?? 'SA Spec'}) combines a ${safetySpec.stars}-Star ${safetySpec.ratingAgency} structural basis (${adultPct}% Adult · ${childPct}% Child occupancy) with ${zaAirbagCount} ZA showroom airbags and ${standardAdasCount}/${adasFeatures.length} standard ADAS systems (${adasEquipageScorePct}% vs ${benchmarkAdasScorePct}% ${benchmarkLabel}).`;

  return {
    vehicleId: vehicle.id,
    isMotorbike,
    activeTrimId: activeTrim?.id ?? 'default',
    activeTrimName: activeTrim?.name ?? vehicle.model,
    benchmarkLabel,
    isRivalVehicleComparison: Boolean(rivalMetrics),
    ratingAgency: safetySpec.ratingAgency,
    testedRegion: safetySpec.testedRegion,
    testYear: safetySpec.testYear,
    stars: safetySpec.stars,
    benchmarkStars,
    zaSpecMatchStatus: safetySpec.zaSpecMatchStatus,
    zaDifferenceSummary: safetySpec.zaDifferenceSummary,
    zaAirbagCount,
    testedAirbagCount,
    benchmarkAirbagCount,
    deltaAirbagsVsBenchmark,
    airbagPositions: safetySpec.airbagPositions,
    occupancyPillars,
    compositeOccupancyPct,
    benchmarkCompositeOccupancyPct,
    deltaCompositeOccupancyPct,
    restraintMetadata: buildRestraintMetadata(
      vehicle,
      zaAirbagCount,
      safetySpec.airbagPositions
    ),
    adasFeatures,
    standardAdasCount,
    optionalAdasCount,
    unavailableAdasCount,
    adasEquipageScorePct,
    benchmarkAdasScorePct,
    deltaAdasScorePct,
    comparativeGauges,
    overallSafetyStanding,
    overallSafetySummary,
  };
}
