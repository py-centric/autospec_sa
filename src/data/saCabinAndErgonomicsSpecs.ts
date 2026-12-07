import { BodyStyle, VehicleListing } from '../types/vehicle';
import { UnitSystemConfig } from './saChassisAndDrivabilitySpecs';

// ============================================================================
// Cabin Size Measurements, Sitting Position & Seat / Steering Axes of Freedom
// ============================================================================

export type SittingPostureArchetype =
  | 'Low-Slung Sports Cockpit'
  | 'Athletic Hot-Hatch Position'
  | 'Balanced Crossover / Sedan Chair'
  | 'Commanding Ladder-Frame 4x4 Perch'
  | 'Superbike Committed Race Tuck'
  | 'Adventure Upright Stand-Ready Ergonomics';

export interface AxisOfFreedomSpec {
  id: string;
  axisName: string;
  kinematicPlane: string;
  rangeLabel: string;
  rangeNumericMmOrDeg: number;
  rangeUnit: 'mm' | 'deg';
  actuation: 'Electric Memory' | 'Electric' | 'Pneumatic' | 'Manual Mechanical' | 'Tool-Adjustable';
  equipped: boolean;
  engineeringNote: string;
}

export interface CabinMeasurementEnvelope {
  isTwoWheeler: boolean;
  seatingCapacityLabel: string;
  // Front row (or Rider cockpit envelope on motorbikes)
  frontHeadroomMm: number; // null-safe: 0 for open-air motorbike
  frontLegroomMm: number; // peg-to-saddle hip-knee distance on motorbikes
  frontShoulderRoomMm: number; // handlebar outer span on motorbikes
  frontHipRoomMm: number;
  // Rear row (0 when strict 2-seater coupe or motorbike)
  hasRearRow: boolean;
  rearHeadroomMm: number;
  rearLegroomMm: number;
  rearShoulderRoomMm: number;
  rearHipRoomMm: number;
  // Overall cabin / cargo envelope
  interiorCabinWidthMm: number;
  sillToRoofInteriorHeightMm: number;
  cargoSeatsUpLitres: number;
  cargoSeatsFoldedLitres: number;
  frunkOrSecondaryLitres?: number;
  loadbinDimensionsNote?: string;
  totalPassengerVolumeLitres: number;
  sunroofHeadroomPenaltyMm: number;
}

export interface SittingPositionGeometry {
  archetype: SittingPostureArchetype;
  hPointFromGroundMm: number; // Hip-point height above road surface (saddle height on bikes)
  hPointToHeelVerticalDropMm: number; // Vertical drop from hip point to heel point (higher = more upright chair; lower = legs-out coupe)
  seatCushionBaseAngleDeg: number;
  referenceBackrestAngleDeg: number; // Torso angle from vertical (or forward lean angle on bikes)
  pedalBoxAndDeadPedalNote: string;
  visibilityAndSightlineNote: string;
}

export interface DriverSeatKinematicsSpec {
  seatArchitectureName: string;
  totalWaysCount: number; // e.g. 14-Way, 18-Way, 8-Way, 6-Way
  adjustmentSummary: string;
  hasMemoryPresets: boolean;
  memorySlotsCount: number;
  axes: AxisOfFreedomSpec[];
}

export interface SteeringWheelKinematicsSpec {
  controlTypeLabel: 'Steering Wheel & Column' | 'Handlebar / Clip-On Triple Clamp';
  adjustmentMechanism: string;
  telescopicReachRangeMm: number; // Fore-aft axial travel
  tiltRakeRangeMm: number; // Vertical linear travel at rim
  tiltRakeAngleDeg: number; // Angular tilt sweep
  wheelDiameterMm: number; // Or handlebar width mm on motorbikes
  rimCrossSectionNote: string;
  columnLateralOffsetMm: number; // 0 = dead-centre to driver sternum
  turnsLockToLock: number; // Or steering head lock-to-lock sweep deg on bikes
  axes: AxisOfFreedomSpec[];
}

export interface PedalBoxGeometrySpec {
  pedalConfiguration:
    | '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)'
    | '3-Pedal Manual (Dead-Pedal + Clutch + Brake + Throttle)'
    | 'Motorcycle Rearsets (Left Gear Shift + Right Rear Brake)';
  hasClutchPedal: boolean;
  throttleMountType:
    | 'Floor-Hinged Organ Pedal'
    | 'Top-Suspended Pendulum Pedal'
    | 'Ride-by-Wire Rotary Twistgrip';
  brakeToThrottleCenterPitchMm: number;
  clutchToBrakeCenterPitchMm: number | null;
  brakeOverThrottleStepHeightMm: number;
  deadPedalWidthMm: number;
  deadPedalAngleDeg: number;
  heelAndToeOrLeftFootBrakingRating:
    | 'Motorsport Flush Heel-and-Toe / Left-Foot Ready'
    | 'Sport Left-Foot Braking Friendly'
    | 'Commuter Safe-Step Spacing'
    | 'GP-Shift / Quickshifter Rearsets';
  pedalSurfaceMaterial: string;
}

export type SoundAuthenticityClassification =
  | 'No Fake Engine Noise - 100% Pure Mechanical Acoustics'
  | 'Pumped-In Fake Engine Noise (Cabin Speakers / ASD)'
  | 'Pumped-In Fake Engine Noise (Firewall Soundaktor Actuator)'
  | 'Silent EV Cabin - No Fake Combustion Noise (External Pedestrian AVAS Only)';

export interface CabinNoiseAndSoundAuthenticitySpec {
  idleDba: number;
  urban60KmhDba: number;
  coarseTar100KmhDba: number;
  highway120KmhDba: number;
  fullThrottlePeakDba: number;
  segmentAvg120KmhDba: number;
  acousticGlazingAndInsulationNote: string;
  dominantNoiseSourceAt120Kmh: string;
  hasPumpedInFakeEngineNoise: boolean;
  soundAuthenticityClassification: SoundAuthenticityClassification;
  syntheticSoundSystemName: string;
  canDisableFakeSound: boolean;
  disableOrControlMethod: string;
}

export interface VehicleCabinAndErgonomicsSpec {
  vehicleId: string;
  cabin: CabinMeasurementEnvelope;
  sittingPosition: SittingPositionGeometry;
  driverSeat: DriverSeatKinematicsSpec;
  steering: SteeringWheelKinematicsSpec;
  pedalBox: PedalBoxGeometrySpec;
  acoustics: CabinNoiseAndSoundAuthenticitySpec;
}

export interface SegmentCabinBenchmark {
  id: string;
  label: string;
  bodyStyle?: BodyStyle;
  isTwoWheeler: boolean;
  hasRearRow: boolean;
  frontHeadroomMm: number;
  rearHeadroomMm: number;
  frontLegroomMm: number;
  rearLegroomMm: number;
  frontShoulderRoomMm: number;
  rearShoulderRoomMm: number;
  interiorCabinWidthMm: number;
  cargoSeatsUpLitres: number;
  cargoSeatsFoldedLitres: number;
  avgHighway120KmhDba: number;
}

export interface CabinDimensionComparisonRow {
  id: string;
  label: string;
  unitKind: 'length-mm' | 'volume-litres';
  vehicleValue: number;
  benchmarkValue: number;
  applicable: boolean;
  deltaValue: number;
  deltaPct: number;
  comparisonVerdict:
    | 'Above Benchmark'
    | 'Matches Benchmark'
    | 'Below Benchmark'
    | 'Not Applicable';
}

export interface DriverErgonomicFitEvaluation {
  driverHeightCm: number;
  wearingTrackHelmet: boolean;
  effectiveCrownSittingHeightMm: number;
  availableHeadroomMm: number;
  headroomClearanceMarginMm: number;
  requiredLegReachMm: number;
  legroomMarginMm: number;
  rearKneeClearanceBehindDriverMm: number | null;
  steeringReachFitLabel: 'Optimal Telescopic Reach' | 'Near Full Column Extension' | 'Compact Rider Triangle';
  verdictStatus: 'Optimal Fit' | 'Snug / Helmet Watch' | 'Tight Clearance';
  verdictSummary: string;
}

export function formatCabinLengthUnit(
  valueMm: number,
  unitSystem: UnitSystemConfig
): string {
  if (valueMm <= 0) return 'Open Cockpit';
  if (unitSystem.speedDistanceUnit === 'imperial') {
    const inches = valueMm / 25.4;
    return `${inches.toFixed(1)} in`;
  }
  return `${Math.round(valueMm).toLocaleString()} mm`;
}

export function formatCargoVolumeUnit(
  litres: number,
  unitSystem: UnitSystemConfig
): string {
  if (litres <= 0) return '0 L (Optional Panniers)';
  if (unitSystem.speedDistanceUnit === 'imperial') {
    const cuFt = litres / 28.3168;
    return `${cuFt.toFixed(1)} cu ft`;
  }
  return `${Math.round(litres).toLocaleString()} L`;
}

export function evaluateDriverErgonomicFit(
  spec: VehicleCabinAndErgonomicsSpec,
  driverHeightCm: number,
  wearingTrackHelmet: boolean
): DriverErgonomicFitEvaluation {
  const clampedHeightCm = Math.min(210, Math.max(150, Math.round(driverHeightCm)));
  const helmetAllowanceMm = wearingTrackHelmet ? 45 : 0;

  if (spec.cabin.isTwoWheeler) {
    // Motorcycle inseam & saddle reach evaluation
    const approxInseamMm = Math.round(clampedHeightCm * 4.55);
    const saddleHeightMm = spec.sittingPosition.hPointFromGroundMm;
    const flatFootMarginMm = approxInseamMm - saddleHeightMm;
    const pegLegMarginMm = spec.cabin.frontLegroomMm - Math.round((clampedHeightCm - 175) * 2.1);

    const verdictStatus: DriverErgonomicFitEvaluation['verdictStatus'] =
      flatFootMarginMm >= -15 && clampedHeightCm <= 196
        ? 'Optimal Fit'
        : flatFootMarginMm >= -55
        ? 'Snug / Helmet Watch'
        : 'Tight Clearance';

    const verdictSummary =
      flatFootMarginMm >= 0
        ? `At ${clampedHeightCm} cm (~${approxInseamMm} mm inseam), you can flat-foot the ${saddleHeightMm} mm saddle comfortably with balanced knee bend to the rearsets.`
        : `At ${clampedHeightCm} cm (~${approxInseamMm} mm inseam), expect balls-of-feet ground reach on the ${saddleHeightMm} mm saddle (${Math.abs(flatFootMarginMm)} mm above flat-foot inseam).`;

    return {
      driverHeightCm: clampedHeightCm,
      wearingTrackHelmet,
      effectiveCrownSittingHeightMm: Math.round(clampedHeightCm * 5.2) + helmetAllowanceMm,
      availableHeadroomMm: 9999,
      headroomClearanceMarginMm: 999,
      requiredLegReachMm: approxInseamMm,
      legroomMarginMm: pegLegMarginMm,
      rearKneeClearanceBehindDriverMm: null,
      steeringReachFitLabel: 'Compact Rider Triangle',
      verdictStatus,
      verdictSummary,
    };
  }

  // Automotive anthropometric seated torso + crown model (~52.2% of stature above H-point at lowest seat setting)
  const seatedTorsoCrownMm = Math.round(clampedHeightCm * 5.18) + helmetAllowanceMm;
  const availableHeadroomMm = spec.cabin.frontHeadroomMm;
  const headroomClearanceMarginMm = availableHeadroomMm - seatedTorsoCrownMm;

  const requiredLegReachMm = Math.round(clampedHeightCm * 5.55);
  const legroomMarginMm = spec.cabin.frontLegroomMm - requiredLegReachMm;

  // As a taller driver slides the seat aft from the 175 cm baseline, rear legroom shrinks ~4.5 mm per cm above 175 cm
  const seatSlideDeltaFromBaselineMm = Math.round((clampedHeightCm - 175) * 4.6);
  const rearKneeClearanceBehindDriverMm = spec.cabin.hasRearRow
    ? Math.max(520, spec.cabin.rearLegroomMm - seatSlideDeltaFromBaselineMm)
    : null;

  const steeringReachFitLabel: DriverErgonomicFitEvaluation['steeringReachFitLabel'] =
    clampedHeightCm >= 190 && spec.steering.telescopicReachRangeMm < 50
      ? 'Near Full Column Extension'
      : 'Optimal Telescopic Reach';

  const verdictStatus: DriverErgonomicFitEvaluation['verdictStatus'] =
    headroomClearanceMarginMm >= 35 && legroomMarginMm >= 25
      ? 'Optimal Fit'
      : headroomClearanceMarginMm >= 8 && legroomMarginMm >= 0
      ? 'Snug / Helmet Watch'
      : 'Tight Clearance';

  const verdictSummary =
    headroomClearanceMarginMm >= 35
      ? `${clampedHeightCm} cm driver${wearingTrackHelmet ? ' with track helmet' : ''} retains +${headroomClearanceMarginMm} mm crown clearance at lowest seat Z-height${
          rearKneeClearanceBehindDriverMm
            ? ` and leaves ${rearKneeClearanceBehindDriverMm} mm effective rear legroom behind the driver.`
            : ' inside the two-seat cockpit.'
        }`
      : headroomClearanceMarginMm >= 8
      ? `Snug +${headroomClearanceMarginMm} mm roof liner margin${
          wearingTrackHelmet
            ? ' with Snell track helmet - recline backrest +3° or opt for non-sunroof spec for extra clearance.'
            : ' - set vertical seat lift to minimum Z-position.'
        }`
      : `Crown exceeds lowest-seat headroom envelope by ${Math.abs(
          headroomClearanceMarginMm
        )} mm${wearingTrackHelmet ? ' when wearing a full-face track helmet' : ''}; fixed low-mount bucket rails recommended.`;

  return {
    driverHeightCm: clampedHeightCm,
    wearingTrackHelmet,
    effectiveCrownSittingHeightMm: seatedTorsoCrownMm,
    availableHeadroomMm,
    headroomClearanceMarginMm,
    requiredLegReachMm,
    legroomMarginMm,
    rearKneeClearanceBehindDriverMm,
    steeringReachFitLabel,
    verdictStatus,
    verdictSummary,
  };
}

const CURATED_CABIN_ERGONOMICS: Record<
  string,
  Omit<VehicleCabinAndErgonomicsSpec, 'vehicleId' | 'pedalBox' | 'acoustics'>
> = {
  'vw-golf-8-gti-r': {
    cabin: {
      isTwoWheeler: false,
      seatingCapacityLabel: '5-Seat 5-Door Hatchback',
      frontHeadroomMm: 978,
      frontLegroomMm: 1046,
      frontShoulderRoomMm: 1420,
      frontHipRoomMm: 1362,
      hasRearRow: true,
      rearHeadroomMm: 968,
      rearLegroomMm: 889,
      rearShoulderRoomMm: 1380,
      rearHipRoomMm: 1330,
      interiorCabinWidthMm: 1465,
      sillToRoofInteriorHeightMm: 1185,
      cargoSeatsUpLitres: 374,
      cargoSeatsFoldedLitres: 1230,
      totalPassengerVolumeLitres: 2602,
      sunroofHeadroomPenaltyMm: 26,
    },
    sittingPosition: {
      archetype: 'Athletic Hot-Hatch Position',
      hPointFromGroundMm: 515,
      hPointToHeelVerticalDropMm: 268,
      seatCushionBaseAngleDeg: 14.5,
      referenceBackrestAngleDeg: 23,
      pedalBoxAndDeadPedalNote:
        'Organ-free suspended alloy pedals aligned dead-ahead with wide stainless left footrest; DSG brake pedal spaced for left-foot trail braking.',
      visibilityAndSightlineNote:
        'Low MQB Evo beltline and slimmed A-pillar triangles give unobstructed apex visibility through tight mountain passes.',
    },
    driverSeat: {
      seatArchitectureName: 'Top-Sport Integrated Headrest Vienna / Jacara Seat',
      totalWaysCount: 12,
      adjustmentSummary: '12-Way Electric Vienna Leather (or 8-Way Manual + Power Lumbar on Jacara)',
      hasMemoryPresets: true,
      memorySlotsCount: 3,
      axes: [
        {
          id: 'fore-aft',
          axisName: 'Fore / Aft Longitudinal Slide',
          kinematicPlane: 'X-Axis Rail Travel',
          rangeLabel: '265 mm travel',
          rangeNumericMmOrDeg: 265,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Accommodates drivers up to 198 cm without knees brushing column shroud.',
        },
        {
          id: 'height-z',
          axisName: 'Vertical Seat Height Lift',
          kinematicPlane: 'Z-Axis Parallelogram',
          rangeLabel: '64 mm vertical lift',
          rangeNumericMmOrDeg: 64,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Drops H-point down to 488 mm at lowest setting for track-day helmet clearance.',
        },
        {
          id: 'backrest-pitch',
          axisName: 'Backrest Recline Pitch',
          kinematicPlane: 'Torso Pitch Axis',
          rangeLabel: '66° angular sweep',
          rangeNumericMmOrDeg: 66,
          rangeUnit: 'deg',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Continuous stepless motor drive for precise wrist-over-rim track posture.',
        },
        {
          id: 'cushion-tilt',
          axisName: 'Seat Cushion Thigh Rake',
          kinematicPlane: 'Front-Edge Pitch Axis',
          rangeLabel: '±5.5° tilt',
          rangeNumericMmOrDeg: 11,
          rangeUnit: 'deg',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Supports under-thigh load during heavy 1.1G braking zones.',
        },
        {
          id: 'lumbar-4way',
          axisName: '4-Way Lumbar Curvature',
          kinematicPlane: 'X-Depth + Z-Height',
          rangeLabel: '32 mm depth · 50 mm height',
          rangeNumericMmOrDeg: 32,
          rangeUnit: 'mm',
          actuation: 'Pneumatic',
          equipped: true,
          engineeringNote: 'Dual-bladder lower-spine support for long N1/N3 touring stints.',
        },
      ],
    },
    steering: {
      controlTypeLabel: 'Steering Wheel & Column',
      adjustmentMechanism: 'Manual Cam-Lock Column Lever',
      telescopicReachRangeMm: 60,
      tiltRakeRangeMm: 46,
      tiltRakeAngleDeg: 11,
      wheelDiameterMm: 368,
      rimCrossSectionNote: 'Perforated Leather D-Shaped Flat-Bottom Rim with enlarged R/GTI shift paddles',
      columnLateralOffsetMm: 0,
      turnsLockToLock: 2.1,
      axes: [
        {
          id: 'col-reach',
          axisName: 'Telescopic Axial Reach',
          kinematicPlane: 'Column X-Axis',
          rangeLabel: '60 mm pull/push',
          rangeNumericMmOrDeg: 60,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Generous chestward reach lets tall drivers sit back with 105° elbow bend.',
        },
        {
          id: 'col-rake',
          axisName: 'Vertical Tilt / Rake',
          kinematicPlane: 'Column Pitch Axis',
          rangeLabel: '46 mm (±5.5°)',
          rangeNumericMmOrDeg: 46,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Digital Cockpit Pro binnacle remains unoccluded across full tilt travel.',
        },
      ],
    },
  },

  'bmw-m4-comp-demo': {
    cabin: {
      isTwoWheeler: false,
      seatingCapacityLabel: '4-Seat 2-Door Performance Coupé',
      frontHeadroomMm: 1024,
      frontLegroomMm: 1062,
      frontShoulderRoomMm: 1400,
      frontHipRoomMm: 1370,
      hasRearRow: true,
      rearHeadroomMm: 909,
      rearLegroomMm: 881,
      rearShoulderRoomMm: 1313,
      rearHipRoomMm: 1245,
      interiorCabinWidthMm: 1450,
      sillToRoofInteriorHeightMm: 1142,
      cargoSeatsUpLitres: 440,
      cargoSeatsFoldedLitres: 1290,
      totalPassengerVolumeLitres: 2560,
      sunroofHeadroomPenaltyMm: 0, // Standard CFRP carbon roof adds +18 mm headroom vs steel sunroof
    },
    sittingPosition: {
      archetype: 'Low-Slung Sports Cockpit',
      hPointFromGroundMm: 465,
      hPointToHeelVerticalDropMm: 224,
      seatCushionBaseAngleDeg: 16.5,
      referenceBackrestAngleDeg: 24,
      pedalBoxAndDeadPedalNote:
        'Floor-hinged organ accelerator pedal aligned dead-centre with wide M stainless footrest; zero RHD wheelarch intrusion.',
      visibilityAndSightlineNote:
        'Standard domeless CFRP roof maximises helmet headroom (+18 mm vs sunroof) with muscular twin bonnet power-domes framing front wheel corners.',
    },
    driverSeat: {
      seatArchitectureName: 'M Sport Multi-Function / Optional M Carbon Bucket Seat',
      totalWaysCount: 16,
      adjustmentSummary: '16-Way Electric + Pneumatic Side Bolsters & Removable Track Headrest Pad',
      hasMemoryPresets: true,
      memorySlotsCount: 2,
      axes: [
        {
          id: 'fore-aft',
          axisName: 'Fore / Aft Longitudinal Slide',
          kinematicPlane: 'X-Axis Low-Mount Rail',
          rangeLabel: '275 mm travel',
          rangeNumericMmOrDeg: 275,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Extended coupé rail travel + automatic Easy-Entry forward slide for rear access.',
        },
        {
          id: 'height-z',
          axisName: 'Vertical Height Lift',
          kinematicPlane: 'Z-Axis Drop Mechanism',
          rangeLabel: '58 mm travel',
          rangeNumericMmOrDeg: 58,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'M Carbon buckets drop H-point an additional 14 mm closer to the CLAR floorpan.',
        },
        {
          id: 'backrest-pitch',
          axisName: 'Backrest Recline Pitch',
          kinematicPlane: 'Torso Pitch Axis',
          rangeLabel: '70° angular sweep',
          rangeNumericMmOrDeg: 70,
          rangeUnit: 'deg',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Removable head-pad cutout prevents helmet forward-neck push on circuit.',
        },
        {
          id: 'cushion-tilt-ext',
          axisName: 'Thigh Rake & Cushion Length Extension',
          kinematicPlane: 'Pitch ±6° + 60 mm X-Slide',
          rangeLabel: '±6° tilt · +60 mm thigh',
          rangeNumericMmOrDeg: 60,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Telescoping front thigh bolster supports tall drivers on high-speed sweepers.',
        },
        {
          id: 'side-bolster',
          axisName: 'Pneumatic Lateral Bolster Clamp',
          kinematicPlane: 'Y-Axis Ribcage Squeeze',
          rangeLabel: '38 mm lateral clamp',
          rangeNumericMmOrDeg: 38,
          rangeUnit: 'mm',
          actuation: 'Pneumatic',
          equipped: true,
          engineeringNote: 'Locks torso against 1.35G lateral loads through Kyalami Sunset bend.',
        },
        {
          id: 'lumbar-4way',
          axisName: '4-Way Lumbar Support',
          kinematicPlane: 'X-Depth + Z-Height',
          rangeLabel: '35 mm depth · 55 mm height',
          rangeNumericMmOrDeg: 35,
          rangeUnit: 'mm',
          actuation: 'Pneumatic',
          equipped: true,
          engineeringNote: 'Standard on M Sport seats (omitted on ultra-light CFRP buckets to save 9.6 kg).',
        },
      ],
    },
    steering: {
      controlTypeLabel: 'Steering Wheel & Column',
      adjustmentMechanism: 'Manual Low-Friction Cam Lever',
      telescopicReachRangeMm: 66,
      tiltRakeRangeMm: 50,
      tiltRakeAngleDeg: 12,
      wheelDiameterMm: 370,
      rimCrossSectionNote: 'Thick M-Contoured Walknappa / Alcantara Flat-Bottom Rim with M1/M2 thumb paddles & carbon shifters',
      columnLateralOffsetMm: 0,
      turnsLockToLock: 2.2,
      axes: [
        {
          id: 'col-reach',
          axisName: 'Telescopic Axial Reach',
          kinematicPlane: 'Column X-Axis',
          rangeLabel: '66 mm pull/push',
          rangeNumericMmOrDeg: 66,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Class-leading telescopic pull brings wheel close to chest even with legs stretched.',
        },
        {
          id: 'col-rake',
          axisName: 'Vertical Tilt / Rake',
          kinematicPlane: 'Column Pitch Axis',
          rangeLabel: '50 mm (±6°)',
          rangeNumericMmOrDeg: 50,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Aligned cleanly below 12.3" BMW Curved Display & M Head-Up Display.',
        },
      ],
    },
  },

  'porsche-911-gt3-992': {
    cabin: {
      isTwoWheeler: false,
      seatingCapacityLabel: '2-Seat Motorsport Coupé (Optional 2+2 on 992.2 Touring)',
      frontHeadroomMm: 963,
      frontLegroomMm: 1072,
      frontShoulderRoomMm: 1336,
      frontHipRoomMm: 1315,
      hasRearRow: false,
      rearHeadroomMm: 0,
      rearLegroomMm: 0,
      rearShoulderRoomMm: 0,
      rearHipRoomMm: 0,
      interiorCabinWidthMm: 1395,
      sillToRoofInteriorHeightMm: 1098,
      cargoSeatsUpLitres: 132, // Front luggage compartment (frunk)
      cargoSeatsFoldedLitres: 373, // Including rear parcel shelf behind buckets
      frunkOrSecondaryLitres: 132,
      totalPassengerVolumeLitres: 1985,
      sunroofHeadroomPenaltyMm: 0,
    },
    sittingPosition: {
      archetype: 'Low-Slung Sports Cockpit',
      hPointFromGroundMm: 422,
      hPointToHeelVerticalDropMm: 196,
      seatCushionBaseAngleDeg: 18,
      referenceBackrestAngleDeg: 21,
      pedalBoxAndDeadPedalNote:
        'Motorsport floor-hinged pedals set dead-straight ahead of driver hips; ideal brake/throttle height parity for 9,000 RPM heel-and-toe downshifts.',
      visibilityAndSightlineNote:
        'Iconic 911 raised front wing crests give millimetre-accurate apex placement with ultra-low scuttle line.',
    },
    driverSeat: {
      seatArchitectureName: 'CFRP Full Bucket Seat / Optional 18-Way Adaptive Sports Seat Plus',
      totalWaysCount: 18,
      adjustmentSummary: '2-Way Electric Height + Manual Slide on CFRP Buckets (or 18-Way Full Electric)',
      hasMemoryPresets: true,
      memorySlotsCount: 2,
      axes: [
        {
          id: 'fore-aft',
          axisName: 'Fore / Aft Longitudinal Slide',
          kinematicPlane: 'X-Axis Ball-Bearing Rail',
          rangeLabel: '250 mm travel',
          rangeNumericMmOrDeg: 250,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Positive mechanical locking bar on CFRP buckets; motorized on 18-Way Sports Plus.',
        },
        {
          id: 'height-z',
          axisName: 'Vertical Height Lift',
          kinematicPlane: 'Z-Axis Electric Screw',
          rangeLabel: '52 mm vertical lift',
          rangeNumericMmOrDeg: 52,
          rangeUnit: 'mm',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Even lightweight 918-style CFRP buckets retain electric vertical Z-axis adjustment.',
        },
        {
          id: 'backrest-pitch',
          axisName: 'Backrest Recline / Folding Hinge',
          kinematicPlane: 'Torso Pitch Axis',
          rangeLabel: 'Fixed 21° CFRP (or 68° on 18-Way)',
          rangeNumericMmOrDeg: 68,
          rangeUnit: 'deg',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: '18-Way Adaptive Sports Plus adds full recline + memory; 992.2 folding buckets add rear-shelf hinge.',
        },
        {
          id: 'bolster-shoulder-thigh',
          axisName: 'Dual Cushion & Backrest Bolster Clamp',
          kinematicPlane: 'Dual Y-Axis Pneumatic',
          rangeLabel: '42 mm lateral clamp',
          rangeNumericMmOrDeg: 42,
          rangeUnit: 'mm',
          actuation: 'Pneumatic',
          equipped: true,
          engineeringNote: 'Independent thigh and ribcage bolster bladders on 18-Way Adaptive Sports Plus.',
        },
      ],
    },
    steering: {
      controlTypeLabel: 'Steering Wheel & Column',
      adjustmentMechanism: 'Manual Lever (or Electric Memory Column w/ 18-Way)',
      telescopicReachRangeMm: 65,
      tiltRakeRangeMm: 45,
      tiltRakeAngleDeg: 11.5,
      wheelDiameterMm: 360,
      rimCrossSectionNote: '360 mm Race-Tex Round GT3 Motorsport Rim with rotary Track Mode switch & magnetic-feel PDK paddles',
      columnLateralOffsetMm: 0,
      turnsLockToLock: 1.95,
      axes: [
        {
          id: 'col-reach',
          axisName: 'Telescopic Axial Reach',
          kinematicPlane: 'Column X-Axis',
          rangeLabel: '65 mm pull/push',
          rangeNumericMmOrDeg: 65,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Near-vertical 911 steering wheel face sits squarely perpendicular to driver shoulders.',
        },
        {
          id: 'col-rake',
          axisName: 'Vertical Tilt / Rake',
          kinematicPlane: 'Column Pitch Axis',
          rangeLabel: '45 mm (±5.8°)',
          rangeNumericMmOrDeg: 45,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Central 10,000 RPM tachometer stays dead-centre through rim window.',
        },
      ],
    },
  },

  'toyota-hilux-gd6': {
    cabin: {
      isTwoWheeler: false,
      seatingCapacityLabel: '5-Seat Double-Cab 4x4 Bakkie',
      frontHeadroomMm: 1003,
      frontLegroomMm: 1054,
      frontShoulderRoomMm: 1435,
      frontHipRoomMm: 1402,
      hasRearRow: true,
      rearHeadroomMm: 970,
      rearLegroomMm: 896,
      rearShoulderRoomMm: 1425,
      rearHipRoomMm: 1388,
      interiorCabinWidthMm: 1480,
      sillToRoofInteriorHeightMm: 1210,
      cargoSeatsUpLitres: 1030, // Double-cab rear loadbin enclosed volume under tonneau/shutter
      cargoSeatsFoldedLitres: 1340, // Loadbin + flip-up 60:40 rear squab underseat tool storage
      loadbinDimensionsNote: 'Loadbin: 1,525 mm L × 1,540 mm W (1,109 mm between arches) × 480 mm Depth',
      totalPassengerVolumeLitres: 2740,
      sunroofHeadroomPenaltyMm: 0,
    },
    sittingPosition: {
      archetype: 'Commanding Ladder-Frame 4x4 Perch',
      hPointFromGroundMm: 795,
      hPointToHeelVerticalDropMm: 302,
      seatCushionBaseAngleDeg: 13,
      referenceBackrestAngleDeg: 22,
      pedalBoxAndDeadPedalNote:
        'High ladder-frame floorpan yields slightly knees-up posture relative to unibody SUVs; wide left footrest & A-pillar grab handles aid rough-trail bracing.',
      visibilityAndSightlineNote:
        'Elevated 795 mm H-point commands clear sightlines over traffic and rocky Richtersveld crests; 360° PVM cameras cover front bumper blind zone.',
    },
    driverSeat: {
      seatArchitectureName: 'Legend / GR-Sport Perforated Leather & Alcantara Power Seat',
      totalWaysCount: 8,
      adjustmentSummary: '8-Way Electric Driver Seat (Slide, Height, Recline, Cushion Tilt)',
      hasMemoryPresets: false,
      memorySlotsCount: 0,
      axes: [
        {
          id: 'fore-aft',
          axisName: 'Fore / Aft Longitudinal Slide',
          kinematicPlane: 'X-Axis Heavy-Duty Rail',
          rangeLabel: '240 mm travel',
          rangeNumericMmOrDeg: 240,
          rangeUnit: 'mm',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Dust-sealed seat tracks engineered for corrugated gravel roads.',
        },
        {
          id: 'height-z',
          axisName: 'Vertical Height Lift',
          kinematicPlane: 'Z-Axis Link Lift',
          rangeLabel: '54 mm vertical lift',
          rangeNumericMmOrDeg: 54,
          rangeUnit: 'mm',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Raises sightline over bonnet edge when spotting wheel placement.',
        },
        {
          id: 'backrest-pitch',
          axisName: 'Backrest Recline Pitch',
          kinematicPlane: 'Torso Pitch Axis',
          rangeLabel: '62° angular sweep',
          rangeNumericMmOrDeg: 62,
          rangeUnit: 'deg',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Firm high-density urethane foam resists sagging after 200,000 km.',
        },
        {
          id: 'cushion-tilt',
          axisName: 'Front Cushion Rake Tilt',
          kinematicPlane: 'Thigh Pitch Axis',
          rangeLabel: '±4.5° tilt',
          rangeNumericMmOrDeg: 9,
          rangeUnit: 'deg',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Compensates for ladder-frame floor height under long thighs.',
        },
      ],
    },
    steering: {
      controlTypeLabel: 'Steering Wheel & Column',
      adjustmentMechanism: 'Manual Tilt & Telescopic Column Lever',
      telescopicReachRangeMm: 40,
      tiltRakeRangeMm: 42,
      tiltRakeAngleDeg: 10,
      wheelDiameterMm: 380,
      rimCrossSectionNote: '380 mm Leather Rim (Red 12-o’clock stripe & alloy paddles on GR-Sport III)',
      columnLateralOffsetMm: 4,
      turnsLockToLock: 3.1,
      axes: [
        {
          id: 'col-reach',
          axisName: 'Telescopic Axial Reach',
          kinematicPlane: 'Column X-Axis',
          rangeLabel: '40 mm pull/push',
          rangeNumericMmOrDeg: 40,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Modest 40 mm reach - drivers over 192 cm typically extend column fully.',
        },
        {
          id: 'col-rake',
          axisName: 'Vertical Tilt / Rake',
          kinematicPlane: 'Column Pitch Axis',
          rangeLabel: '42 mm (±5°)',
          rangeNumericMmOrDeg: 42,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Variable-Flow Control hydraulic rack reduces kickback on rutted trails.',
        },
      ],
    },
  },

  'ford-ranger-nextgen': {
    cabin: {
      isTwoWheeler: false,
      seatingCapacityLabel: '5-Seat Wide-Track Double-Cab 4x4',
      frontHeadroomMm: 1022,
      frontLegroomMm: 1058,
      frontShoulderRoomMm: 1450,
      frontHipRoomMm: 1416,
      hasRearRow: true,
      rearHeadroomMm: 982,
      rearLegroomMm: 918,
      rearShoulderRoomMm: 1442,
      rearHipRoomMm: 1405,
      interiorCabinWidthMm: 1508,
      sillToRoofInteriorHeightMm: 1235,
      cargoSeatsUpLitres: 1180,
      cargoSeatsFoldedLitres: 1480,
      loadbinDimensionsNote: 'Loadbin: 1,547 mm L × 1,584 mm W (1,224 mm between arches - fits standard Euro pallet) × 529 mm Depth',
      totalPassengerVolumeLitres: 2885,
      sunroofHeadroomPenaltyMm: 0,
    },
    sittingPosition: {
      archetype: 'Commanding Ladder-Frame 4x4 Perch',
      hPointFromGroundMm: 810,
      hPointToHeelVerticalDropMm: 325,
      seatCushionBaseAngleDeg: 14,
      referenceBackrestAngleDeg: 22.5,
      pedalBoxAndDeadPedalNote:
        'SUV-like deeper footwell drop (+23 mm vs previous T6) eliminates knees-up bakkie fatigue on 1,000 km Karoo hauls.',
      visibilityAndSightlineNote:
        'Squared-off C-clamp bonnet edges and 12" portrait camera stack offer best-in-segment trailer hitch and rock-crawling sightlines.',
    },
    driverSeat: {
      seatArchitectureName: 'Wildtrak Embossed / Raptor Jet-Fighter Bolstered Seat',
      totalWaysCount: 10,
      adjustmentSummary: '8-Way (Wildtrak) to 10-Way (Raptor) Electric Driver Seat + Power Lumbar',
      hasMemoryPresets: false,
      memorySlotsCount: 0,
      axes: [
        {
          id: 'fore-aft',
          axisName: 'Fore / Aft Longitudinal Slide',
          kinematicPlane: 'X-Axis Rail Travel',
          rangeLabel: '255 mm travel',
          rangeNumericMmOrDeg: 255,
          rangeUnit: 'mm',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: '+50 mm P703 wheelbase stretch benefits both front rail travel and rear knee room.',
        },
        {
          id: 'height-z',
          axisName: 'Vertical Height Lift',
          kinematicPlane: 'Z-Axis Lift',
          rangeLabel: '60 mm vertical lift',
          rangeNumericMmOrDeg: 60,
          rangeUnit: 'mm',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Generous 1,022 mm roof clearance even for 200 cm overland drivers.',
        },
        {
          id: 'backrest-pitch',
          axisName: 'Backrest Recline Pitch',
          kinematicPlane: 'Torso Pitch Axis',
          rangeLabel: '65° angular sweep',
          rangeNumericMmOrDeg: 65,
          rangeUnit: 'deg',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Raptor seats feature deep lateral wings for high-speed Baja dune landings.',
        },
        {
          id: 'cushion-tilt',
          axisName: 'Seat Cushion Rake Tilt',
          kinematicPlane: 'Thigh Pitch Axis',
          rangeLabel: '±5° tilt',
          rangeNumericMmOrDeg: 10,
          rangeUnit: 'deg',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Reduces hamstring pressure during adaptive-cruise highway towing.',
        },
        {
          id: 'lumbar-2way',
          axisName: 'Power Lumbar Depth',
          kinematicPlane: 'X-Axis Spine Support',
          rangeLabel: '30 mm lumbar travel',
          rangeNumericMmOrDeg: 30,
          rangeUnit: 'mm',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Standard power lumbar on Wildtrak V6 and Raptor 3.0T.',
        },
      ],
    },
    steering: {
      controlTypeLabel: 'Steering Wheel & Column',
      adjustmentMechanism: 'Manual Tilt & Telescopic Column Lever',
      telescopicReachRangeMm: 55,
      tiltRakeRangeMm: 48,
      tiltRakeAngleDeg: 11,
      wheelDiameterMm: 376,
      rimCrossSectionNote: 'Leather Rim (Cast Magnesium Paddles, R-Mode Button & Code Orange 12-o’clock marker on Raptor)',
      columnLateralOffsetMm: 0,
      turnsLockToLock: 2.8,
      axes: [
        {
          id: 'col-reach',
          axisName: 'Telescopic Axial Reach',
          kinematicPlane: 'Column X-Axis',
          rangeLabel: '55 mm pull/push',
          rangeNumericMmOrDeg: 55,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: '+15 mm longer telescopic pull than Hilux gives noticeably more car-like ergonomics.',
        },
        {
          id: 'col-rake',
          axisName: 'Vertical Tilt / Rake',
          kinematicPlane: 'Column Pitch Axis',
          rangeLabel: '48 mm (±5.5°)',
          rangeNumericMmOrDeg: 48,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Light low-speed EPAS ratio effortless in shopping centre bays.',
        },
      ],
    },
  },

  'ducati-panigale-v4s': {
    cabin: {
      isTwoWheeler: true,
      seatingCapacityLabel: 'Single Rider + Removable Pillion Cowl (Superbike Rider Triangle)',
      frontHeadroomMm: 0,
      frontLegroomMm: 472, // Saddle-to-footpeg vertical hip-to-heel span
      frontShoulderRoomMm: 738, // Clip-on outer bar width
      frontHipRoomMm: 310, // Saddle rear pad width
      hasRearRow: false,
      rearHeadroomMm: 0,
      rearLegroomMm: 0,
      rearShoulderRoomMm: 0,
      rearHipRoomMm: 0,
      interiorCabinWidthMm: 738,
      sillToRoofInteriorHeightMm: 0,
      cargoSeatsUpLitres: 0,
      cargoSeatsFoldedLitres: 15, // Optional Ducati Performance tank bag
      totalPassengerVolumeLitres: 0,
      sunroofHeadroomPenaltyMm: 0,
    },
    sittingPosition: {
      archetype: 'Superbike Committed Race Tuck',
      hPointFromGroundMm: 850,
      hPointToHeelVerticalDropMm: 472,
      seatCushionBaseAngleDeg: 7.5,
      referenceBackrestAngleDeg: 52, // Forward torso lean angle into bubble screen
      pedalBoxAndDeadPedalNote:
        'High CNC-machined rearsets deliver 56° max lean clearance; scalloped 17L aluminium tank recesses lock outside thigh under 1.5G Brembo braking.',
      visibilityAndSightlineNote:
        'High-bubble endurance plexiglass screen allows complete helmet chin-on-tank tuck down Kyalami main straight at 295+ km/h.',
    },
    driverSeat: {
      seatArchitectureName: 'Dual-Density High-Grip Microfibre Race Saddle',
      totalWaysCount: 3,
      adjustmentSummary: 'Fixed 850 mm Race Saddle (+20 mm High / -20 mm Low Accessory Saddles & Optional Adjustable Rearsets)',
      hasMemoryPresets: false,
      memorySlotsCount: 0,
      axes: [
        {
          id: 'fore-aft-tuck',
          axisName: 'Longitudinal Rider Slide Room',
          kinematicPlane: 'Saddle X-Axis',
          rangeLabel: '145 mm buttock slide',
          rangeNumericMmOrDeg: 145,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Flatter rear saddle profile lets rider slide aft into aero bubble.',
        },
        {
          id: 'saddle-height-opt',
          axisName: 'Accessory Saddle Height Options',
          kinematicPlane: 'Z-Axis Foam Swap',
          rangeLabel: '830 / 850 / 870 mm',
          rangeNumericMmOrDeg: 40,
          rangeUnit: 'mm',
          actuation: 'Tool-Adjustable',
          equipped: true,
          engineeringNote: 'Ducati Corse accessory seats tailor knee angle & CG height.',
        },
        {
          id: 'rearset-rizoma',
          axisName: 'Rearset Footpeg Eccentric Grid',
          kinematicPlane: 'X/Z Footpeg Matrix',
          rangeLabel: '5-Position (Optional Rizoma)',
          rangeNumericMmOrDeg: 28,
          rangeUnit: 'mm',
          actuation: 'Tool-Adjustable',
          equipped: true,
          engineeringNote: 'Adjusts peg height and setback for tall track-day riders or GP reverse shift.',
        },
      ],
    },
    steering: {
      controlTypeLabel: 'Handlebar / Clip-On Triple Clamp',
      adjustmentMechanism: 'Forged Aluminium Fork-Tube Clip-Ons + Öhlins Smart EC Steering Damper',
      telescopicReachRangeMm: 0,
      tiltRakeRangeMm: 0,
      tiltRakeAngleDeg: 7, // Downward clip-on droop angle
      wheelDiameterMm: 738,
      rimCrossSectionNote: '738 mm Clip-On Span · 24.0° Rake · 100 mm Trail · Radial Brembo MCS Master Cylinder Lever Span Dial',
      columnLateralOffsetMm: 0,
      turnsLockToLock: 56, // 28° left / 28° right steering lock sweep
      axes: [
        {
          id: 'lever-reach',
          axisName: 'Brake & Clutch Lever Reach Dial',
          kinematicPlane: 'Finger Reach Micrometre',
          rangeLabel: '22 mm lever span + 19-21 ratio',
          rangeNumericMmOrDeg: 22,
          rangeUnit: 'mm',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Remote left-bar brake-lever adjuster lets rider compensate for pad fade mid-session.',
        },
        {
          id: 'steering-damper',
          axisName: 'Öhlins Electronic Steering Damper',
          kinematicPlane: 'Yaw Headshake Axis',
          rangeLabel: 'Event-Based + 10 Manual Steps',
          rangeNumericMmOrDeg: 56,
          rangeUnit: 'deg',
          actuation: 'Electric',
          equipped: true,
          engineeringNote: 'Stiffens automatically over 200 km/h crest wheelies while staying light in pit lane.',
        },
      ],
    },
  },

  'bmw-r1300gs-demo': {
    cabin: {
      isTwoWheeler: true,
      seatingCapacityLabel: '2-Up Adventure Tourer (Rider + Full Comfort Pillion)',
      frontHeadroomMm: 0,
      frontLegroomMm: 545, // Relaxed adventure peg-to-saddle span
      frontShoulderRoomMm: 952, // Wide tapered aluminium adventure handlebar
      frontHipRoomMm: 365,
      hasRearRow: true,
      rearHeadroomMm: 0,
      rearLegroomMm: 495,
      rearShoulderRoomMm: 680,
      rearHipRoomMm: 340,
      interiorCabinWidthMm: 952,
      sillToRoofInteriorHeightMm: 0,
      cargoSeatsUpLitres: 67, // Vario expanding side panniers
      cargoSeatsFoldedLitres: 103, // Vario panniers + 36L topcase
      totalPassengerVolumeLitres: 0,
      sunroofHeadroomPenaltyMm: 0,
    },
    sittingPosition: {
      archetype: 'Adventure Upright Stand-Ready Ergonomics',
      hPointFromGroundMm: 850, // Drops automatically to 820 mm at standstill with Adaptive Vehicle Height!
      hPointToHeelVerticalDropMm: 545,
      seatCushionBaseAngleDeg: 3,
      referenceBackrestAngleDeg: 11,
      pedalBoxAndDeadPedalNote:
        'Serrated Enduro pegs with removable rubber inserts align directly below rider CG for effortless standing control on Sani Pass gravel.',
      visibilityAndSightlineNote:
        'Electrically adjustable touring windscreen (52 mm vertical travel via left handlebar rocker) creates calm acoustic pocket up to 140 km/h.',
    },
    driverSeat: {
      seatArchitectureName: 'Comfort Rider Saddle + Adaptive Vehicle Height Control',
      totalWaysCount: 5,
      adjustmentSummary: 'Active 30 mm Standstill Lowering (820-850 mm) + 2-Step Saddle Tilt & Pillion Fore/Aft',
      hasMemoryPresets: true,
      memorySlotsCount: 2,
      axes: [
        {
          id: 'adaptive-ride-height',
          axisName: 'Adaptive Standstill Saddle Lowering',
          kinematicPlane: 'Z-Axis Hydraulic DSA',
          rangeLabel: '820 mm stop → 850 mm ride',
          rangeNumericMmOrDeg: 30,
          rangeUnit: 'mm',
          actuation: 'Electric Memory',
          equipped: true,
          engineeringNote: 'Lowers bike 30 mm automatically below 25 km/h so shorter riders plant both boots securely.',
        },
        {
          id: 'saddle-tilt-cam',
          axisName: 'Rider Saddle Pitch Cam',
          kinematicPlane: 'Seat Pan Pitch Axis',
          rangeLabel: '±4° eccentric mount',
          rangeNumericMmOrDeg: 8,
          rangeUnit: 'deg',
          actuation: 'Manual Mechanical',
          equipped: true,
          engineeringNote: 'Under-seat cam lets rider level or tilt cushion nose independently.',
        },
      ],
    },
    steering: {
      controlTypeLabel: 'Handlebar / Clip-On Triple Clamp',
      adjustmentMechanism: 'Conical Aluminium Tubular Bar with Reversible 10° Riser Clamps (+ Optional 30 mm Enduro Risers)',
      telescopicReachRangeMm: 24,
      tiltRakeRangeMm: 30,
      tiltRakeAngleDeg: 10,
      wheelDiameterMm: 952,
      rimCrossSectionNote: '952 mm Wide Leverage Bar with Heated Grips, Multi-Controller Wonder-Wheel & Handguards',
      columnLateralOffsetMm: 0,
      turnsLockToLock: 78,
      axes: [
        {
          id: 'bar-roll-reach',
          axisName: 'Handlebar Clamp Rotation & Riser Reach',
          kinematicPlane: 'Clamp X/Z Arc',
          rangeLabel: '10° roll · +30 mm Enduro riser',
          rangeNumericMmOrDeg: 30,
          rangeUnit: 'mm',
          actuation: 'Tool-Adjustable',
          equipped: true,
          engineeringNote: 'Rotates forward for tall riders standing on pegs off-road.',
        },
      ],
    },
  },
};

const SEGMENT_CABIN_DEFAULTS: Record<
  BodyStyle,
  {
    frontHeadMm: number;
    frontLegMm: number;
    frontShoulderMm: number;
    rearHeadMm: number;
    rearLegMm: number;
    rearShoulderMm: number;
    bootUpL: number;
    bootFoldL: number;
    hPointMm: number;
    hDropMm: number;
    archetype: SittingPostureArchetype;
  }
> = {
  Hatchback: {
    frontHeadMm: 985,
    frontLegMm: 1038,
    frontShoulderMm: 1380,
    rearHeadMm: 945,
    rearLegMm: 855,
    rearShoulderMm: 1320,
    bootUpL: 310,
    bootFoldL: 980,
    hPointMm: 525,
    hDropMm: 295,
    archetype: 'Upright Commuter Position' as SittingPostureArchetype,
  },
  'Hot Hatch': {
    frontHeadMm: 982,
    frontLegMm: 1044,
    frontShoulderMm: 1405,
    rearHeadMm: 960,
    rearLegMm: 878,
    rearShoulderMm: 1365,
    bootUpL: 355,
    bootFoldL: 1180,
    hPointMm: 510,
    hDropMm: 265,
    archetype: 'Athletic Hot-Hatch Position',
  },
  'Bakkie 4x4': {
    frontHeadMm: 1012,
    frontLegMm: 1055,
    frontShoulderMm: 1442,
    rearHeadMm: 976,
    rearLegMm: 906,
    rearShoulderMm: 1432,
    bootUpL: 1100,
    bootFoldL: 1400,
    hPointMm: 800,
    hDropMm: 312,
    archetype: 'Commanding Ladder-Frame 4x4 Perch',
  },
  'Performance Coupe': {
    frontHeadMm: 978,
    frontLegMm: 1064,
    frontShoulderMm: 1380,
    rearHeadMm: 905,
    rearLegMm: 855,
    rearShoulderMm: 1295,
    bootUpL: 390,
    bootFoldL: 1100,
    hPointMm: 455,
    hDropMm: 218,
    archetype: 'Low-Slung Sports Cockpit',
  },
  'SUV / Crossover': {
    frontHeadMm: 1008,
    frontLegMm: 1052,
    frontShoulderMm: 1448,
    rearHeadMm: 985,
    rearLegMm: 952,
    rearShoulderMm: 1422,
    bootUpL: 515,
    bootFoldL: 1580,
    hPointMm: 645,
    hDropMm: 332,
    archetype: 'Balanced Crossover / Sedan Chair',
  },
  'Executive Sedan': {
    frontHeadMm: 988,
    frontLegMm: 1058,
    frontShoulderMm: 1436,
    rearHeadMm: 958,
    rearLegMm: 930,
    rearShoulderMm: 1402,
    bootUpL: 480,
    bootFoldL: 1320,
    hPointMm: 520,
    hDropMm: 274,
    archetype: 'Balanced Crossover / Sedan Chair',
  },
  Superbike: {
    frontHeadMm: 0,
    frontLegMm: 468,
    frontShoulderMm: 730,
    rearHeadMm: 0,
    rearLegMm: 0,
    rearShoulderMm: 0,
    bootUpL: 0,
    bootFoldL: 12,
    hPointMm: 855,
    hDropMm: 468,
    archetype: 'Superbike Committed Race Tuck',
  },
  'Adventure Bike': {
    frontHeadMm: 0,
    frontLegMm: 540,
    frontShoulderMm: 940,
    rearHeadMm: 0,
    rearLegMm: 490,
    rearShoulderMm: 670,
    bootUpL: 65,
    bootFoldL: 100,
    hPointMm: 850,
    hDropMm: 540,
    archetype: 'Adventure Upright Stand-Ready Ergonomics',
  },
  'Naked Sport': {
    frontHeadMm: 0,
    frontLegMm: 498,
    frontShoulderMm: 805,
    rearHeadMm: 0,
    rearLegMm: 430,
    rearShoulderMm: 610,
    bootUpL: 0,
    bootFoldL: 18,
    hPointMm: 825,
    hDropMm: 498,
    archetype: 'Superbike Committed Race Tuck',
  },
};

// Specific overrides for the remaining curated SA vehicles so every model has authentic OEM figures
const COMPACT_CABIN_OVERRIDES: Record<
  string,
  Partial<CabinMeasurementEnvelope> & {
    hPointMm?: number;
    hDropMm?: number;
    seatWays?: number;
    seatName?: string;
    hasMemory?: boolean;
    reachMm?: number;
    rakeMm?: number;
    wheelDiaMm?: number;
    turnsLock?: number;
  }
> = {
  'suzuki-swift-sa': {
    frontHeadroomMm: 992,
    frontLegroomMm: 1038,
    frontShoulderRoomMm: 1358,
    frontHipRoomMm: 1304,
    rearHeadroomMm: 952,
    rearLegroomMm: 842,
    rearShoulderRoomMm: 1332,
    rearHipRoomMm: 1270,
    interiorCabinWidthMm: 1395,
    sillToRoofInteriorHeightMm: 1192,
    cargoSeatsUpLitres: 265,
    cargoSeatsFoldedLitres: 580,
    totalPassengerVolumeLitres: 2410,
    hPointMm: 528,
    hDropMm: 278,
    seatWays: 6,
    seatName: '6-Way Manual Fabric Bolstered Seat (Slide, Ratchet Height, Recline)',
    hasMemory: false,
    reachMm: 36,
    rakeMm: 40,
    wheelDiaMm: 366,
    turnsLock: 2.75,
  },
  'toyota-corolla-cross-demo': {
    frontHeadroomMm: 998,
    frontLegroomMm: 1052,
    frontShoulderRoomMm: 1418,
    frontHipRoomMm: 1368,
    rearHeadroomMm: 988,
    rearLegroomMm: 912,
    rearShoulderRoomMm: 1395,
    rearHipRoomMm: 1335,
    interiorCabinWidthMm: 1455,
    sillToRoofInteriorHeightMm: 1228,
    cargoSeatsUpLitres: 440,
    cargoSeatsFoldedLitres: 1325,
    totalPassengerVolumeLitres: 2695,
    hPointMm: 618,
    hDropMm: 318,
    seatWays: 8,
    seatName: '8-Way Power Leather Seat (Xr / GR-S) with 2-Way Lumbar',
    hasMemory: false,
    reachMm: 45,
    rakeMm: 42,
    wheelDiaMm: 372,
    turnsLock: 2.65,
  },
  'vw-polo-gti-modified': {
    frontHeadroomMm: 985,
    frontLegroomMm: 1040,
    frontShoulderRoomMm: 1390,
    frontHipRoomMm: 1332,
    rearHeadroomMm: 958,
    rearLegroomMm: 858,
    rearShoulderRoomMm: 1352,
    rearHipRoomMm: 1295,
    interiorCabinWidthMm: 1430,
    sillToRoofInteriorHeightMm: 1180,
    cargoSeatsUpLitres: 305,
    cargoSeatsFoldedLitres: 1079,
    totalPassengerVolumeLitres: 2490,
    hPointMm: 518,
    hDropMm: 270,
    seatWays: 8,
    seatName: 'GTI Clark Tartan / ArtVelours Sport Seat (Manual + Height & Lumbar)',
    hasMemory: false,
    reachMm: 50,
    rakeMm: 44,
    wheelDiaMm: 368,
    turnsLock: 2.4,
  },
  'hyundai-tucson-2025': {
    frontHeadroomMm: 1018,
    frontLegroomMm: 1052,
    frontShoulderRoomMm: 1464,
    frontHipRoomMm: 1385,
    rearHeadroomMm: 1002,
    rearLegroomMm: 1050,
    rearShoulderRoomMm: 1422,
    rearHipRoomMm: 1368,
    interiorCabinWidthMm: 1502,
    sillToRoofInteriorHeightMm: 1248,
    cargoSeatsUpLitres: 539,
    cargoSeatsFoldedLitres: 1860,
    totalPassengerVolumeLitres: 3055,
    sunroofHeadroomPenaltyMm: 28,
    hPointMm: 642,
    hDropMm: 334,
    seatWays: 10,
    seatName: 'N-Line Suede & Leather 10-Way Power Ventilated Seat',
    hasMemory: true,
    reachMm: 52,
    rakeMm: 45,
    wheelDiaMm: 372,
    turnsLock: 2.5,
  },
  'volvo-ex30-ev': {
    frontHeadroomMm: 1059, // Fixed panoramic laminated glass roof adds +38 mm vs steel headliner!
    frontLegroomMm: 1063,
    frontShoulderRoomMm: 1410,
    frontHipRoomMm: 1364,
    rearHeadroomMm: 973,
    rearLegroomMm: 821,
    rearShoulderRoomMm: 1346,
    rearHipRoomMm: 1300,
    interiorCabinWidthMm: 1445,
    sillToRoofInteriorHeightMm: 1218,
    cargoSeatsUpLitres: 318,
    cargoSeatsFoldedLitres: 904,
    frunkOrSecondaryLitres: 7,
    totalPassengerVolumeLitres: 2515,
    sunroofHeadroomPenaltyMm: 0,
    hPointMm: 596,
    hDropMm: 304,
    seatWays: 12,
    seatName: '12-Way Power Nordico Orthopaedic Seat with 4-Way Lumbar',
    hasMemory: true,
    reachMm: 55,
    rakeMm: 45,
    wheelDiaMm: 356, // Compact squared-top/bottom EX30 steering wheel
    turnsLock: 2.6,
  },
  'audi-q8-phev': {
    frontHeadroomMm: 1014,
    frontLegroomMm: 1056,
    frontShoulderRoomMm: 1512,
    frontHipRoomMm: 1465,
    rearHeadroomMm: 978,
    rearLegroomMm: 1020,
    rearShoulderRoomMm: 1485,
    rearHipRoomMm: 1435,
    interiorCabinWidthMm: 1554,
    sillToRoofInteriorHeightMm: 1245,
    cargoSeatsUpLitres: 505, // Slightly raised load floor over 25.9 kWh PHEV battery
    cargoSeatsFoldedLitres: 1625,
    totalPassengerVolumeLitres: 3120,
    sunroofHeadroomPenaltyMm: 24,
    hPointMm: 678,
    hDropMm: 342,
    seatWays: 18,
    seatName: 'S Sport Plus Valcona Diamond-Quilted 18-Way Pneumatic Seat',
    hasMemory: true,
    reachMm: 65,
    rakeMm: 52,
    wheelDiaMm: 375,
    turnsLock: 2.35, // With active all-wheel steering
  },
  'yamaha-r1m-preowned': {
    frontHeadroomMm: 0,
    frontLegroomMm: 465,
    frontShoulderRoomMm: 724,
    frontHipRoomMm: 305,
    rearHeadroomMm: 0,
    rearLegroomMm: 0,
    rearShoulderRoomMm: 0,
    rearHipRoomMm: 0,
    interiorCabinWidthMm: 724,
    sillToRoofInteriorHeightMm: 0,
    cargoSeatsUpLitres: 0,
    cargoSeatsFoldedLitres: 14,
    totalPassengerVolumeLitres: 0,
    hPointMm: 860,
    hDropMm: 465,
    seatWays: 2,
    seatName: 'R1M Race Pad Saddle (860 mm Height, Carbon Tail Cowl)',
    hasMemory: false,
    reachMm: 0,
    rakeMm: 0,
    wheelDiaMm: 724,
    turnsLock: 54,
  },
};

export function getVehicleCabinAndErgonomicsSpec(
  vehicle: VehicleListing
): VehicleCabinAndErgonomicsSpec {
  const curated = CURATED_CABIN_ERGONOMICS[vehicle.id];
  if (curated) {
    return {
      vehicleId: vehicle.id,
      ...curated,
      pedalBox: buildPedalBoxSpec(vehicle),
      acoustics: buildCabinNoiseAndAuthenticitySpec(vehicle),
    };
  }

  const base = SEGMENT_CABIN_DEFAULTS[vehicle.bodyStyle] ?? SEGMENT_CABIN_DEFAULTS['SUV / Crossover'];
  const ov = COMPACT_CABIN_OVERRIDES[vehicle.id] ?? {};
  const isMoto = vehicle.category === 'motorbike';
  const seats = vehicle.saComplianceMeta?.seats ?? (isMoto ? 2 : 5);
  const hasRearRow = isMoto ? vehicle.bodyStyle === 'Adventure Bike' : seats > 2;

  const cabin: CabinMeasurementEnvelope = {
    isTwoWheeler: isMoto,
    seatingCapacityLabel: isMoto
      ? `${vehicle.bodyStyle} Rider Triangle`
      : `${seats}-Seat ${vehicle.saComplianceMeta?.doors ?? 4}-Door ${vehicle.bodyStyle}`,
    frontHeadroomMm: ov.frontHeadroomMm ?? base.frontHeadMm,
    frontLegroomMm: ov.frontLegroomMm ?? base.frontLegMm,
    frontShoulderRoomMm: ov.frontShoulderRoomMm ?? base.frontShoulderMm,
    frontHipRoomMm: ov.frontHipRoomMm ?? Math.round(base.frontShoulderMm * 0.96),
    hasRearRow,
    rearHeadroomMm: hasRearRow ? ov.rearHeadroomMm ?? base.rearHeadMm : 0,
    rearLegroomMm: hasRearRow ? ov.rearLegroomMm ?? base.rearLegMm : 0,
    rearShoulderRoomMm: hasRearRow ? ov.rearShoulderRoomMm ?? base.rearShoulderMm : 0,
    rearHipRoomMm: hasRearRow
      ? ov.rearHipRoomMm ?? Math.round(base.rearShoulderMm * 0.95)
      : 0,
    interiorCabinWidthMm:
      ov.interiorCabinWidthMm ?? (isMoto ? base.frontShoulderMm : base.frontShoulderMm + 42),
    sillToRoofInteriorHeightMm:
      ov.sillToRoofInteriorHeightMm ?? (isMoto ? 0 : Math.round(base.frontHeadMm * 1.21)),
    cargoSeatsUpLitres: ov.cargoSeatsUpLitres ?? base.bootUpL,
    cargoSeatsFoldedLitres: ov.cargoSeatsFoldedLitres ?? base.bootFoldL,
    frunkOrSecondaryLitres: ov.frunkOrSecondaryLitres,
    loadbinDimensionsNote: ov.loadbinDimensionsNote,
    totalPassengerVolumeLitres:
      ov.totalPassengerVolumeLitres ?? (isMoto ? 0 : Math.round(base.frontShoulderMm * 1.88)),
    sunroofHeadroomPenaltyMm: ov.sunroofHeadroomPenaltyMm ?? (isMoto ? 0 : 22),
  };

  const seatWays = ov.seatWays ?? (isMoto ? 2 : vehicle.basePriceZar >= 900000 ? 12 : 8);
  const hasMemory = ov.hasMemory ?? (!isMoto && vehicle.basePriceZar >= 900000);
  const isElectricSeat = !isMoto && seatWays >= 8;

  const sittingPosition: SittingPositionGeometry = {
    archetype: base.archetype,
    hPointFromGroundMm: ov.hPointMm ?? base.hPointMm,
    hPointToHeelVerticalDropMm: ov.hDropMm ?? base.hDropMm,
    seatCushionBaseAngleDeg: isMoto ? 6 : 14,
    referenceBackrestAngleDeg: isMoto ? (vehicle.bodyStyle === 'Superbike' ? 50 : 14) : 22.5,
    pedalBoxAndDeadPedalNote: isMoto
      ? 'CNC alloy rearsets paired with sculpted tank knee recesses for confident braking & cornering anchorage.'
      : 'RHD pedal box aligned cleanly with dedicated left dead-pedal footrest for long-distance SA highway cruising.',
    visibilityAndSightlineNote: isMoto
      ? 'Aerodynamic screen & unobstructed TFT instrument sightline tailored for road and circuit awareness.'
      : 'Balanced cowl height and slimmed A-pillar profile deliver clear forward apex and urban kerb visibility.',
  };

  const driverSeat: DriverSeatKinematicsSpec = {
    seatArchitectureName:
      ov.seatName ??
      (isMoto
        ? `${vehicle.brand} Ergonomic Contoured Rider Saddle`
        : `${seatWays}-Way ${isElectricSeat ? 'Power' : 'Manual'} Contoured Driver Seat`),
    totalWaysCount: seatWays,
    adjustmentSummary: isMoto
      ? `Fixed ${sittingPosition.hPointFromGroundMm} mm Saddle Height + Longitudinal Rider Tuck Freedom`
      : `${seatWays}-Way ${isElectricSeat ? 'Electric' : 'Manual Mechanical'} Adjustment${
          hasMemory ? ' with 2-Position Driver Memory' : ''
        }`,
    hasMemoryPresets: hasMemory,
    memorySlotsCount: hasMemory ? 2 : 0,
    axes: isMoto
      ? [
          {
            id: 'moto-slide',
            axisName: 'Longitudinal Rider Slide Room',
            kinematicPlane: 'Saddle X-Axis',
            rangeLabel: '135 mm buttock slide',
            rangeNumericMmOrDeg: 135,
            rangeUnit: 'mm',
            actuation: 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Allows shifting weight forward for turn-in or aft into aero tuck.',
          },
          {
            id: 'moto-accessory-seat',
            axisName: 'OEM Low / High Saddle Option',
            kinematicPlane: 'Z-Axis Foam Height',
            rangeLabel: '±20 mm accessory seats',
            rangeNumericMmOrDeg: 40,
            rangeUnit: 'mm',
            actuation: 'Tool-Adjustable',
            equipped: true,
            engineeringNote: 'Factory low/high seat pans tailor ground reach without altering chassis geometry.',
          },
        ]
      : [
          {
            id: 'fore-aft',
            axisName: 'Fore / Aft Longitudinal Slide',
            kinematicPlane: 'X-Axis Rail Travel',
            rangeLabel: '250 mm travel',
            rangeNumericMmOrDeg: 250,
            rangeUnit: 'mm',
            actuation: hasMemory ? 'Electric Memory' : isElectricSeat ? 'Electric' : 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Full longitudinal rail span accommodates 5th to 95th percentile statures.',
          },
          {
            id: 'height-z',
            axisName: 'Vertical Seat Height Lift',
            kinematicPlane: 'Z-Axis Lift',
            rangeLabel: '58 mm vertical lift',
            rangeNumericMmOrDeg: 58,
            rangeUnit: 'mm',
            actuation: hasMemory ? 'Electric Memory' : isElectricSeat ? 'Electric' : 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Lowers H-point for tall-driver headroom or raises sightline for urban parking.',
          },
          {
            id: 'backrest-pitch',
            axisName: 'Backrest Recline Pitch',
            kinematicPlane: 'Torso Pitch Axis',
            rangeLabel: '64° angular sweep',
            rangeNumericMmOrDeg: 64,
            rangeUnit: 'deg',
            actuation: hasMemory ? 'Electric Memory' : isElectricSeat ? 'Electric' : 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Fine-pitch torso angle control for 100°-110° elbow steering geometry.',
          },
          ...(seatWays >= 8
            ? [
                {
                  id: 'cushion-tilt',
                  axisName: 'Seat Cushion Thigh Rake',
                  kinematicPlane: 'Front-Edge Pitch Axis',
                  rangeLabel: '±5° thigh tilt',
                  rangeNumericMmOrDeg: 10,
                  rangeUnit: 'deg' as const,
                  actuation: (hasMemory ? 'Electric Memory' : 'Electric') as AxisOfFreedomSpec['actuation'],
                  equipped: true,
                  engineeringNote: 'Independent front-cushion tilt supports under-thigh weight.',
                },
                {
                  id: 'lumbar',
                  axisName: seatWays >= 12 ? '4-Way Lumbar Curvature' : '2-Way Lumbar Depth',
                  kinematicPlane: seatWays >= 12 ? 'X-Depth + Z-Height' : 'X-Axis Spine Depth',
                  rangeLabel: seatWays >= 12 ? '34 mm depth · 50 mm height' : '28 mm depth',
                  rangeNumericMmOrDeg: seatWays >= 12 ? 34 : 28,
                  rangeUnit: 'mm' as const,
                  actuation: (seatWays >= 14 ? 'Pneumatic' : 'Electric') as AxisOfFreedomSpec['actuation'],
                  equipped: true,
                  engineeringNote: 'Prevents lower-back fatigue on extended national-highway drives.',
                },
              ]
            : []),
          ...(seatWays >= 16
            ? [
                {
                  id: 'bolster-clamp',
                  axisName: 'Pneumatic Side Bolster Width',
                  kinematicPlane: 'Y-Axis Lateral Clamp',
                  rangeLabel: '36 mm lateral squeeze',
                  rangeNumericMmOrDeg: 36,
                  rangeUnit: 'mm' as const,
                  actuation: 'Pneumatic' as const,
                  equipped: true,
                  engineeringNote: 'Adjustable lateral ribcage support for spirited cornering.',
                },
              ]
            : []),
        ],
  };

  const reachMm = ov.reachMm ?? (isMoto ? 0 : 52);
  const rakeMm = ov.rakeMm ?? (isMoto ? 0 : 44);
  const isElectricCol = !isMoto && vehicle.basePriceZar >= 1600000;

  const steering: SteeringWheelKinematicsSpec = {
    controlTypeLabel: isMoto ? 'Handlebar / Clip-On Triple Clamp' : 'Steering Wheel & Column',
    adjustmentMechanism: isMoto
      ? 'Forged Triple-Clamp Clip-Ons + Span-Adjustable Radial Master Lever'
      : isElectricCol
      ? '4-Way Electric Memory Column with Easy-Entry Auto-Retract'
      : 'Manual Cam-Lock Tilt & Telescopic Column',
    telescopicReachRangeMm: reachMm,
    tiltRakeRangeMm: rakeMm,
    tiltRakeAngleDeg: isMoto ? 7.5 : Number((rakeMm * 0.24).toFixed(1)),
    wheelDiameterMm: ov.wheelDiaMm ?? (isMoto ? base.frontShoulderMm : 370),
    rimCrossSectionNote: isMoto
      ? `${ov.wheelDiaMm ?? base.frontShoulderMm} mm Bar Width · Multi-Click Brake & Clutch Lever Reach Adjusters`
      : `${ov.wheelDiaMm ?? 370} mm Contoured Multifunction Rim with Thumb Rests`,
    columnLateralOffsetMm: 0,
    turnsLockToLock: ov.turnsLock ?? (isMoto ? 55 : 2.55),
    axes: isMoto
      ? [
          {
            id: 'moto-lever-span',
            axisName: 'Brake & Clutch Lever Span Dial',
            kinematicPlane: 'Finger Reach Axis',
            rangeLabel: '20 mm micrometre span',
            rangeNumericMmOrDeg: 20,
            rangeUnit: 'mm',
            actuation: 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Tailors two-finger braking bite point to glove size.',
          },
          {
            id: 'moto-steering-lock',
            axisName: 'Steering Head Lock-to-Lock Sweep',
            kinematicPlane: 'Triple-Clamp Yaw Axis',
            rangeLabel: `${ov.turnsLock ?? 55}° total sweep`,
            rangeNumericMmOrDeg: ov.turnsLock ?? 55,
            rangeUnit: 'deg',
            actuation: 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Controlled by Öhlins electronic steering damper.',
          },
        ]
      : [
          {
            id: 'col-reach',
            axisName: 'Telescopic Axial Reach',
            kinematicPlane: 'Column X-Axis',
            rangeLabel: `${reachMm} mm pull/push`,
            rangeNumericMmOrDeg: reachMm,
            rangeUnit: 'mm',
            actuation: isElectricCol ? 'Electric Memory' : 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Brings rim closer to torso so tall drivers keep relaxed shoulder posture.',
          },
          {
            id: 'col-rake',
            axisName: 'Vertical Tilt / Rake',
            kinematicPlane: 'Column Pitch Axis',
            rangeLabel: `${rakeMm} mm (±${(rakeMm * 0.12).toFixed(1)}°)`,
            rangeNumericMmOrDeg: rakeMm,
            rangeUnit: 'mm',
            actuation: isElectricCol ? 'Electric Memory' : 'Manual Mechanical',
            equipped: true,
            engineeringNote: 'Aligns digital instrument cluster cleanly inside upper wheel arc.',
          },
        ],
  };

  const pedalBox = buildPedalBoxSpec(vehicle);
  const acoustics = buildCabinNoiseAndAuthenticitySpec(vehicle);

  return {
    vehicleId: vehicle.id,
    cabin,
    sittingPosition,
    driverSeat,
    steering,
    pedalBox,
    acoustics,
  };
}

const CURATED_PEDAL_BOX_SPECS: Record<string, PedalBoxGeometrySpec> = {
  'vw-golf-8-gti-r': {
    pedalConfiguration: '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: false,
    throttleMountType: 'Top-Suspended Pendulum Pedal',
    brakeToThrottleCenterPitchMm: 78,
    clutchToBrakeCenterPitchMm: null,
    brakeOverThrottleStepHeightMm: 18,
    deadPedalWidthMm: 96,
    deadPedalAngleDeg: 38,
    heelAndToeOrLeftFootBrakingRating: 'Sport Left-Foot Braking Friendly',
    pedalSurfaceMaterial: 'Brushed Stainless Steel Caps with Ribbed Elastomer Inserts',
  },
  'bmw-m4-comp-demo': {
    pedalConfiguration: '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: false,
    throttleMountType: 'Floor-Hinged Organ Pedal',
    brakeToThrottleCenterPitchMm: 74,
    clutchToBrakeCenterPitchMm: null,
    brakeOverThrottleStepHeightMm: 15,
    deadPedalWidthMm: 104,
    deadPedalAngleDeg: 41,
    heelAndToeOrLeftFootBrakingRating: 'Motorsport Flush Heel-and-Toe / Left-Foot Ready',
    pedalSurfaceMaterial: 'M Stainless Steel Organ Module + Aluminium Footrest Plate',
  },
  'porsche-911-gt3-992': {
    pedalConfiguration: '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: false,
    throttleMountType: 'Floor-Hinged Organ Pedal',
    brakeToThrottleCenterPitchMm: 70,
    clutchToBrakeCenterPitchMm: null,
    brakeOverThrottleStepHeightMm: 12,
    deadPedalWidthMm: 108,
    deadPedalAngleDeg: 44,
    heelAndToeOrLeftFootBrakingRating: 'Motorsport Flush Heel-and-Toe / Left-Foot Ready',
    pedalSurfaceMaterial: 'Forged Lightweight Alloy Pedals & Track-Braced Dead-Pedal',
  },
  'suzuki-swift-sa': {
    pedalConfiguration: '3-Pedal Manual (Dead-Pedal + Clutch + Brake + Throttle)',
    hasClutchPedal: true,
    throttleMountType: 'Top-Suspended Pendulum Pedal',
    brakeToThrottleCenterPitchMm: 76,
    clutchToBrakeCenterPitchMm: 82,
    brakeOverThrottleStepHeightMm: 22,
    deadPedalWidthMm: 82,
    deadPedalAngleDeg: 35,
    heelAndToeOrLeftFootBrakingRating: 'Sport Left-Foot Braking Friendly',
    pedalSurfaceMaterial: 'High-Grip Moulded Rubber Pads (Alloy Sport Caps on Swift Sport)',
  },
  'toyota-hilux-gd6': {
    pedalConfiguration: '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: false,
    throttleMountType: 'Top-Suspended Pendulum Pedal',
    brakeToThrottleCenterPitchMm: 88,
    clutchToBrakeCenterPitchMm: null,
    brakeOverThrottleStepHeightMm: 26,
    deadPedalWidthMm: 102,
    deadPedalAngleDeg: 34,
    heelAndToeOrLeftFootBrakingRating: 'Commuter Safe-Step Spacing',
    pedalSurfaceMaterial: 'Heavy-Duty Mud-Shedding Rubber (GR-S Perforated Aluminium)',
  },
  'ford-ranger-nextgen': {
    pedalConfiguration: '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: false,
    throttleMountType: 'Top-Suspended Pendulum Pedal',
    brakeToThrottleCenterPitchMm: 86,
    clutchToBrakeCenterPitchMm: null,
    brakeOverThrottleStepHeightMm: 24,
    deadPedalWidthMm: 105,
    deadPedalAngleDeg: 36,
    heelAndToeOrLeftFootBrakingRating: 'Sport Left-Foot Braking Friendly',
    pedalSurfaceMaterial: 'High-Friction Rubber / Cast Alloy Raptor Off-Road Pads',
  },
  'volvo-ex30-ev': {
    pedalConfiguration: '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: false,
    throttleMountType: 'Top-Suspended Pendulum Pedal',
    brakeToThrottleCenterPitchMm: 82,
    clutchToBrakeCenterPitchMm: null,
    brakeOverThrottleStepHeightMm: 21,
    deadPedalWidthMm: 98,
    deadPedalAngleDeg: 37,
    heelAndToeOrLeftFootBrakingRating: 'Commuter Safe-Step Spacing',
    pedalSurfaceMaterial: 'Recycled Nordico Grip Polymer with One-Pedal Regen Calibration',
  },
  'audi-q8-phev': {
    pedalConfiguration: '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: false,
    throttleMountType: 'Floor-Hinged Organ Pedal',
    brakeToThrottleCenterPitchMm: 80,
    clutchToBrakeCenterPitchMm: null,
    brakeOverThrottleStepHeightMm: 19,
    deadPedalWidthMm: 106,
    deadPedalAngleDeg: 39,
    heelAndToeOrLeftFootBrakingRating: 'Sport Left-Foot Braking Friendly',
    pedalSurfaceMaterial: 'S-Line Brushed Stainless Steel Organ Module & Dead-Pedal',
  },
};

function buildPedalBoxSpec(vehicle: VehicleListing): PedalBoxGeometrySpec {
  const curated = CURATED_PEDAL_BOX_SPECS[vehicle.id];
  if (curated) return curated;

  if (vehicle.category === 'motorbike') {
    return {
      pedalConfiguration: 'Motorcycle Rearsets (Left Gear Shift + Right Rear Brake)',
      hasClutchPedal: false,
      throttleMountType: 'Ride-by-Wire Rotary Twistgrip',
      brakeToThrottleCenterPitchMm: 520, // Across-frame footpeg lateral stance
      clutchToBrakeCenterPitchMm: null,
      brakeOverThrottleStepHeightMm: 14, // Toe-piece drop relative to peg axis
      deadPedalWidthMm: 85, // Knurled alloy footpeg length
      deadPedalAngleDeg: 22,
      heelAndToeOrLeftFootBrakingRating: 'GP-Shift / Quickshifter Rearsets',
      pedalSurfaceMaterial: 'CNC Knurled Billet Aluminium Rearsets with Carbon Heel Guards',
    };
  }

  const isManual = (vehicle.gearbox ?? vehicle.trims[0]?.gearbox ?? '')
    .toLowerCase()
    .includes('manual');
  const isSport =
    vehicle.bodyStyle === 'Performance Coupe' || vehicle.bodyStyle === 'Hot Hatch';

  return {
    pedalConfiguration: isManual
      ? '3-Pedal Manual (Dead-Pedal + Clutch + Brake + Throttle)'
      : '2-Pedal Auto / DCT / EV (Dead-Pedal + Wide Brake + Throttle)',
    hasClutchPedal: isManual,
    throttleMountType:
      vehicle.brand === 'BMW' || vehicle.brand === 'Porsche' || vehicle.brand === 'Audi'
        ? 'Floor-Hinged Organ Pedal'
        : 'Top-Suspended Pendulum Pedal',
    brakeToThrottleCenterPitchMm: isSport ? 77 : 84,
    clutchToBrakeCenterPitchMm: isManual ? 80 : null,
    brakeOverThrottleStepHeightMm: isSport ? 17 : 24,
    deadPedalWidthMm: isSport ? 96 : 92,
    deadPedalAngleDeg: 37,
    heelAndToeOrLeftFootBrakingRating: isSport
      ? 'Sport Left-Foot Braking Friendly'
      : 'Commuter Safe-Step Spacing',
    pedalSurfaceMaterial: isSport
      ? 'Brushed Alloy Sport Pedal Caps with Rubber Studs'
      : 'High-Durability Ribbed Elastomer Pedal Pads',
  };
}

const SEGMENT_120KMH_DBA_AVG: Record<BodyStyle, number> = {
  Hatchback: 69.0,
  'Hot Hatch': 68.8,
  'Performance Coupe': 71.8,
  'SUV / Crossover': 66.2,
  'Executive Sedan': 64.8,
  'Bakkie 4x4': 69.5,
  Superbike: 96.0,
  'Adventure Bike': 92.5,
  'Naked Sport': 95.0,
};

const CURATED_CABIN_ACOUSTICS: Record<string, CabinNoiseAndSoundAuthenticitySpec> = {
  'vw-golf-8-gti-r': {
    idleDba: 43.2,
    urban60KmhDba: 60.8,
    coarseTar100KmhDba: 66.4,
    highway120KmhDba: 68.5,
    fullThrottlePeakDba: 81.4,
    segmentAvg120KmhDba: 68.8,
    acousticGlazingAndInsulationNote:
      'Acoustic PVB windscreen film + underbody aero shields; 19-inch Estoril low-profile tyres add mild coarse-tar hum on N1 concrete sections.',
    dominantNoiseSourceAt120Kmh: '235/35 R19 tyre contact roar over coarse aggregate tar',
    hasPumpedInFakeEngineNoise: true,
    soundAuthenticityClassification:
      'Pumped-In Fake Engine Noise (Firewall Soundaktor Actuator)',
    syntheticSoundSystemName: 'VW Structure-Borne Firewall Soundaktor (Vibro-Acoustic Exciter)',
    canDisableFakeSound: true,
    disableOrControlMethod:
      'Drive Profile → Individual → Engine Sound: "Pure" / "Eco" (reduces ~85%), or code Structure-Borne Sound channel to 0% via OBDeleven / VCDS.',
  },
  'vw-polo-gti-modified': {
    idleDba: 45.8,
    urban60KmhDba: 62.5,
    coarseTar100KmhDba: 67.9,
    highway120KmhDba: 70.1,
    fullThrottlePeakDba: 85.6,
    segmentAvg120KmhDba: 68.8,
    acousticGlazingAndInsulationNote:
      'Compact B-segment firewall insulation paired with Stage 2 downpipe & cat-back exhaust tone under boost.',
    dominantNoiseSourceAt120Kmh: '18-inch Michelin PS5 road noise + deeper aftermarket exhaust resonance',
    hasPumpedInFakeEngineNoise: true,
    soundAuthenticityClassification:
      'Pumped-In Fake Engine Noise (Firewall Soundaktor Actuator)',
    syntheticSoundSystemName: 'VW Structure-Borne Firewall Soundaktor (Factory Equipped)',
    canDisableFakeSound: true,
    disableOrControlMethod:
      'Individual Mode → Engine Sound: Eco, or code Soundaktor to 0% via OBDeleven / unplug cowl actuator so pure exhaust note is unmasked.',
  },
  'suzuki-swift-sa': {
    idleDba: 42.6,
    urban60KmhDba: 61.9,
    coarseTar100KmhDba: 67.8,
    highway120KmhDba: 70.4,
    fullThrottlePeakDba: 79.2,
    segmentAvg120KmhDba: 68.8,
    acousticGlazingAndInsulationNote:
      'Featherweight <950 kg HEARTECT bodyshell trades heavy bitumen deadening mats for agility and fuel efficiency.',
    dominantNoiseSourceAt120Kmh: 'A-pillar wind rustle & light wheel-arch tyre spray/roar',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - 100% Natural Mechanical Intake & Exhaust',
    canDisableFakeSound: false,
    disableOrControlMethod: 'N/A - zero synthesized or speaker-pumped engine noise installed.',
  },
  'bmw-m4-comp-demo': {
    idleDba: 46.5,
    urban60KmhDba: 62.1,
    coarseTar100KmhDba: 67.8,
    highway120KmhDba: 69.9,
    fullThrottlePeakDba: 84.8,
    segmentAvg120KmhDba: 71.8,
    acousticGlazingAndInsulationNote:
      'Frameless coupe doors sealed against acoustic windscreen; remarkably refined with exhaust flaps closed in Efficient mode.',
    dominantNoiseSourceAt120Kmh: '275/285-section staggered Michelin Pilot Sport 4S tyre cavity noise',
    hasPumpedInFakeEngineNoise: true,
    soundAuthenticityClassification:
      'Pumped-In Fake Engine Noise (Cabin Speakers / ASD)',
    syntheticSoundSystemName: 'BMW Active Sound Design (ASD) via Harman Kardon RAM Amplifier',
    canDisableFakeSound: true,
    disableOrControlMethod:
      'Press centre-console M Sound Control button (LED off) to quiet exhaust flaps + ASD, or deactivate RAM ASD channel completely via BimmerCode.',
  },
  'porsche-911-gt3-992': {
    idleDba: 56.4,
    urban60KmhDba: 68.5,
    coarseTar100KmhDba: 74.2,
    highway120KmhDba: 76.8,
    fullThrottlePeakDba: 95.4,
    segmentAvg120KmhDba: 71.8,
    acousticGlazingAndInsulationNote:
      'Lightweight thin-wall glass and reduced rear-shelf sound deadening (-7 kg) intentionally transmit authentic flat-six mechanical valvetrain music.',
    dominantNoiseSourceAt120Kmh: '315/30 ZR21 semi-slick Cup 2 stone/tarmac roar & mechanical valvetrain',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - Pure 6-ITB Intake Box & Dual-Flap Stainless/Titanium Exhaust',
    canDisableFakeSound: false,
    disableOrControlMethod:
      'N/A - zero speaker synthesis; physical exhaust valve button toggles external dB flap stiffness only.',
  },
  'toyota-hilux-gd6': {
    idleDba: 47.4,
    urban60KmhDba: 61.5,
    coarseTar100KmhDba: 66.9,
    highway120KmhDba: 69.4,
    fullThrottlePeakDba: 77.8,
    segmentAvg120KmhDba: 69.5,
    acousticGlazingAndInsulationNote:
      'Reinforced double-cab bulkhead blanket isolates 2.8 GD-6 diesel clatter well once warm; 48V mild-hybrid Legend RS restarts silently in traffic.',
    dominantNoiseSourceAt120Kmh: 'Upright A-pillar wind shear & all-terrain tyre tread hum',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - 100% Unfiltered 1GD-FTV Mechanical Turbodiesel',
    canDisableFakeSound: false,
    disableOrControlMethod: 'N/A - zero artificial cabin engine audio present.',
  },
  'ford-ranger-nextgen': {
    idleDba: 43.8,
    urban60KmhDba: 59.2,
    coarseTar100KmhDba: 65.1,
    highway120KmhDba: 67.6,
    fullThrottlePeakDba: 82.0,
    segmentAvg120KmhDba: 69.5,
    acousticGlazingAndInsulationNote:
      'Class-leading bakkie NVH isolation with acoustic laminated windscreen and hydro-bush cab mounts.',
    dominantNoiseSourceAt120Kmh: 'Subtle BFGoodrich KO2 / AT tread block hum & wing-mirror airflow',
    hasPumpedInFakeEngineNoise: true,
    soundAuthenticityClassification:
      'Pumped-In Fake Engine Noise (Cabin Speakers / ASD)',
    syntheticSoundSystemName:
      'Ford Electronic Sound Enhancement (ESE) via B&O Cabin Speakers (Raptor 3.0TT & V6 Sport Mode)',
    canDisableFakeSound: true,
    disableOrControlMethod:
      'Select Quiet or Normal Exhaust/Drive Mode on steering wheel (ESE amplifies primarily in Sport & Baja modes), or disable ESE in ACM via FORScan.',
  },
  'toyota-corolla-cross-demo': {
    idleDba: 38.5,
    urban60KmhDba: 58.9,
    coarseTar100KmhDba: 65.4,
    highway120KmhDba: 67.9,
    fullThrottlePeakDba: 76.8,
    segmentAvg120KmhDba: 66.2,
    acousticGlazingAndInsulationNote:
      'Whisper-quiet in urban EV hybrid glide; e-CVT engine flare becomes audible during steep Highveld highway climbs.',
    dominantNoiseSourceAt120Kmh: 'Road surface tyre rumble & e-CVT sustained passing RPM',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - Natural 2ZR-FE / Hybrid Powertrain Acoustics',
    canDisableFakeSound: false,
    disableOrControlMethod: 'N/A - zero synthesized cabin engine audio.',
  },
  'hyundai-tucson-2025': {
    idleDba: 41.2,
    urban60KmhDba: 58.1,
    coarseTar100KmhDba: 63.8,
    highway120KmhDba: 66.0,
    fullThrottlePeakDba: 75.5,
    segmentAvg120KmhDba: 66.2,
    acousticGlazingAndInsulationNote:
      'Acoustic windscreen, triple-layer door weatherstrips, and plush wheel-arch felt liners deliver serene family cruising.',
    dominantNoiseSourceAt120Kmh: 'Gentle wing-mirror wind hush',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - Pure Mechanical Powertrain Isolation',
    canDisableFakeSound: false,
    disableOrControlMethod: 'N/A - zero fake engine sound pumped into speakers.',
  },
  'volvo-ex30-ev': {
    idleDba: 31.4,
    urban60KmhDba: 55.6,
    coarseTar100KmhDba: 62.4,
    highway120KmhDba: 65.2,
    fullThrottlePeakDba: 68.4,
    segmentAvg120KmhDba: 66.2,
    acousticGlazingAndInsulationNote:
      'Near-anechoic 31.4 dBA stationary cabin; single front dashboard Harman Kardon soundbar eliminates door-speaker moisture cutouts for tighter door sealing.',
    dominantNoiseSourceAt120Kmh: 'Pure aerodynamic airflow & EV low-rolling-resistance tyre contact',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'Silent EV Cabin - No Fake Combustion Noise (External Pedestrian AVAS Only)',
    syntheticSoundSystemName: 'None - Zero Fake Engine Rev Synthesis (External <30 km/h Pedestrian Hum Only)',
    canDisableFakeSound: false,
    disableOrControlMethod:
      'N/A - Volvo intentionally omits fake spaceship/V8 acceleration noises inside the cabin.',
  },
  'audi-q8-phev': {
    idleDba: 32.2,
    urban60KmhDba: 54.8,
    coarseTar100KmhDba: 60.5,
    highway120KmhDba: 62.9,
    fullThrottlePeakDba: 76.4,
    segmentAvg120KmhDba: 66.2,
    acousticGlazingAndInsulationNote:
      'Flagship double-pane acoustic side & front glazing drops 120 km/h cruise to a library-grade 62.9 dBA (-3.3 dBA quieter than segment average).',
    dominantNoiseSourceAt120Kmh: 'Faint 21-inch tyre air-rush; powertrain virtually silent in EV/Hybrid',
    hasPumpedInFakeEngineNoise: true,
    soundAuthenticityClassification:
      'Pumped-In Fake Engine Noise (Firewall Soundaktor Actuator)',
    syntheticSoundSystemName: 'Audi Structure-Borne Engine Sound Actuator (Active in Dynamic Mode)',
    canDisableFakeSound: true,
    disableOrControlMethod:
      'MMI Audi Drive Select → Individual → Engine Sound: "Subtle" / "Comfort", or drive in EV / Auto mode where actuator remains muted.',
  },
  'ducati-panigale-v4s': {
    idleDba: 78.5,
    urban60KmhDba: 88.0,
    coarseTar100KmhDba: 93.5,
    highway120KmhDba: 97.2,
    fullThrottlePeakDba: 107.0,
    segmentAvg120KmhDba: 96.0,
    acousticGlazingAndInsulationNote:
      'Open-air superbike cockpit (measured inside full-face race helmet); motorsport earplugs (-24 dB NRR) essential for highway & Kyalami stints.',
    dominantNoiseSourceAt120Kmh: '1,103cc Desmosedici Stradale V4 intake airbox & underbelly exhaust + helmet airflow',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - 100% Raw Desmodromic Mechanical & Exhaust Acoustics',
    canDisableFakeSound: false,
    disableOrControlMethod: 'N/A - open-air motorcycle.',
  },
  'bmw-r1300gs-demo': {
    idleDba: 72.0,
    urban60KmhDba: 83.5,
    coarseTar100KmhDba: 88.8,
    highway120KmhDba: 91.6,
    fullThrottlePeakDba: 99.5,
    segmentAvg120KmhDba: 92.5,
    acousticGlazingAndInsulationNote:
      'Electrically height-adjustable touring windscreen cuts helmet buffeting significantly in high position at 120 km/h.',
    dominantNoiseSourceAt120Kmh: 'Helmet wind shear over touring screen & 1,300cc ShiftCam boxer thrum',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - Pure Mechanical Boxer Twin & Exhaust Flap',
    canDisableFakeSound: false,
    disableOrControlMethod: 'N/A - open-air motorcycle.',
  },
  'yamaha-r1m-preowned': {
    idleDba: 77.2,
    urban60KmhDba: 87.4,
    coarseTar100KmhDba: 92.8,
    highway120KmhDba: 96.4,
    fullThrottlePeakDba: 105.8,
    segmentAvg120KmhDba: 96.0,
    acousticGlazingAndInsulationNote:
      'Tall Endurance-style bubble screen lets rider tuck out of slipstream on circuit straights; filtered motorsport earplugs recommended.',
    dominantNoiseSourceAt120Kmh: 'CP4 crossplane uneven-firing intake roar & titanium exhaust',
    hasPumpedInFakeEngineNoise: false,
    soundAuthenticityClassification:
      'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: 'None - 100% Authentic CP4 Crossplane Mechanical Acoustics',
    canDisableFakeSound: false,
    disableOrControlMethod: 'N/A - open-air motorcycle.',
  },
};

function buildCabinNoiseAndAuthenticitySpec(
  vehicle: VehicleListing
): CabinNoiseAndSoundAuthenticitySpec {
  const curated = CURATED_CABIN_ACOUSTICS[vehicle.id];
  if (curated) return curated;

  const segAvg120 = SEGMENT_120KMH_DBA_AVG[vehicle.bodyStyle] ?? 67.5;

  if (vehicle.category === 'motorbike') {
    return {
      idleDba: 74.5,
      urban60KmhDba: 85.0,
      coarseTar100KmhDba: 90.5,
      highway120KmhDba: segAvg120,
      fullThrottlePeakDba: 102.5,
      segmentAvg120KmhDba: segAvg120,
      acousticGlazingAndInsulationNote:
        'Open-air rider cockpit measured inside full-face helmet; wear filtered motorcycle earplugs above 80 km/h.',
      dominantNoiseSourceAt120Kmh: 'Helmet slipstream wind turbulence & direct mechanical exhaust note',
      hasPumpedInFakeEngineNoise: false,
      soundAuthenticityClassification:
        'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
      syntheticSoundSystemName: 'None - 100% Natural Mechanical Motorcycle Acoustics',
      canDisableFakeSound: false,
      disableOrControlMethod: 'N/A - open-air motorcycle.',
    };
  }

  if (vehicle.powertrainType === 'EV') {
    return {
      idleDba: 31.8,
      urban60KmhDba: 56.0,
      coarseTar100KmhDba: 62.6,
      highway120KmhDba: Number((segAvg120 - 1.2).toFixed(1)),
      fullThrottlePeakDba: 69.0,
      segmentAvg120KmhDba: segAvg120,
      acousticGlazingAndInsulationNote:
        'Sealed floorpan battery pack acts as structural acoustic barrier against road rumble.',
      dominantNoiseSourceAt120Kmh: 'Aerodynamic mirror airflow & tyre rolling contact',
      hasPumpedInFakeEngineNoise: false,
      soundAuthenticityClassification:
        'Silent EV Cabin - No Fake Combustion Noise (External Pedestrian AVAS Only)',
      syntheticSoundSystemName: 'None - Silent EV Cabin (External <30 km/h Pedestrian Alert Only)',
      canDisableFakeSound: false,
      disableOrControlMethod: 'N/A - no fake combustion sound pumped into cabin.',
    };
  }

  const hasAsd =
    (vehicle.brand === 'BMW' || vehicle.brand === 'Volkswagen' || vehicle.brand === 'Audi') &&
    vehicle.powerKw >= 170;

  return {
    idleDba: 43.0,
    urban60KmhDba: 59.8,
    coarseTar100KmhDba: Number((segAvg120 - 2.3).toFixed(1)),
    highway120KmhDba: segAvg120,
    fullThrottlePeakDba: hasAsd ? 82.0 : 77.5,
    segmentAvg120KmhDba: segAvg120,
    acousticGlazingAndInsulationNote:
      'Standard OEM firewall & wheel-arch acoustic insulation tuned for South African national highways.',
    dominantNoiseSourceAt120Kmh: 'Coarse-chip tyre rolling noise & A-pillar wind hush',
    hasPumpedInFakeEngineNoise: hasAsd,
    soundAuthenticityClassification: hasAsd
      ? 'Pumped-In Fake Engine Noise (Cabin Speakers / ASD)'
      : 'No Fake Engine Noise - 100% Pure Mechanical Acoustics',
    syntheticSoundSystemName: hasAsd
      ? `${vehicle.brand} Active Sound Design / Cabin Audio Augmentation`
      : 'None - 100% Natural Mechanical Intake & Exhaust',
    canDisableFakeSound: hasAsd,
    disableOrControlMethod: hasAsd
      ? 'Individual Drive Mode → Engine Sound: Comfort / Pure'
      : 'N/A - zero synthesized engine noise pumped into cabin.',
  };
}

export const ALL_SEGMENT_BODY_STYLES: BodyStyle[] = [
  'Hot Hatch',
  'Performance Coupe',
  'SUV / Crossover',
  'Executive Sedan',
  'Bakkie 4x4',
  'Superbike',
  'Adventure Bike',
];

export function getSegmentCabinBenchmark(
  bodyStyle: BodyStyle
): SegmentCabinBenchmark {
  const base =
    SEGMENT_CABIN_DEFAULTS[bodyStyle] ?? SEGMENT_CABIN_DEFAULTS['SUV / Crossover'];
  const isTwoWheeler =
    bodyStyle === 'Superbike' ||
    bodyStyle === 'Adventure Bike' ||
    bodyStyle === 'Naked Sport';
  const hasRearRow = !isTwoWheeler || bodyStyle === 'Adventure Bike';

  return {
    id: `segment:${bodyStyle}`,
    label: `${bodyStyle} Segment Average`,
    bodyStyle,
    isTwoWheeler,
    hasRearRow,
    frontHeadroomMm: base.frontHeadMm,
    rearHeadroomMm: base.rearHeadMm,
    frontLegroomMm: base.frontLegMm,
    rearLegroomMm: base.rearLegMm,
    frontShoulderRoomMm: base.frontShoulderMm,
    rearShoulderRoomMm: base.rearShoulderMm,
    interiorCabinWidthMm: isTwoWheeler
      ? base.frontShoulderMm
      : base.frontShoulderMm + 42,
    cargoSeatsUpLitres: base.bootUpL,
    cargoSeatsFoldedLitres: base.bootFoldL,
    avgHighway120KmhDba: SEGMENT_120KMH_DBA_AVG[bodyStyle] ?? 67.5,
  };
}

export function buildBenchmarkFromVehicle(
  otherVehicle: VehicleListing
): SegmentCabinBenchmark {
  const otherSpec = getVehicleCabinAndErgonomicsSpec(otherVehicle);
  return {
    id: `vehicle:${otherVehicle.id}`,
    label: `${otherVehicle.year} ${otherVehicle.brand} ${otherVehicle.model}`,
    bodyStyle: otherVehicle.bodyStyle,
    isTwoWheeler: otherSpec.cabin.isTwoWheeler,
    hasRearRow: otherSpec.cabin.hasRearRow,
    frontHeadroomMm: otherSpec.cabin.frontHeadroomMm,
    rearHeadroomMm: otherSpec.cabin.rearHeadroomMm,
    frontLegroomMm: otherSpec.cabin.frontLegroomMm,
    rearLegroomMm: otherSpec.cabin.rearLegroomMm,
    frontShoulderRoomMm: otherSpec.cabin.frontShoulderRoomMm,
    rearShoulderRoomMm: otherSpec.cabin.rearShoulderRoomMm,
    interiorCabinWidthMm: otherSpec.cabin.interiorCabinWidthMm,
    cargoSeatsUpLitres: otherSpec.cabin.cargoSeatsUpLitres,
    cargoSeatsFoldedLitres: otherSpec.cabin.cargoSeatsFoldedLitres,
    avgHighway120KmhDba: otherSpec.acoustics.highway120KmhDba,
  };
}

export function compareCabinDimensionsAgainstBenchmark(
  spec: VehicleCabinAndErgonomicsSpec,
  benchmark: SegmentCabinBenchmark
): CabinDimensionComparisonRow[] {
  const isTwoWheeler = spec.cabin.isTwoWheeler;

  const rawRows: Array<{
    id: string;
    label: string;
    unitKind: 'length-mm' | 'volume-litres';
    vehicleValue: number;
    benchmarkValue: number;
    applicable: boolean;
  }> = [
    {
      id: 'front-headroom',
      label: 'Front Headroom',
      unitKind: 'length-mm',
      vehicleValue: spec.cabin.frontHeadroomMm,
      benchmarkValue: benchmark.frontHeadroomMm,
      applicable: !isTwoWheeler && spec.cabin.frontHeadroomMm > 0 && benchmark.frontHeadroomMm > 0,
    },
    {
      id: 'rear-headroom',
      label: 'Rear Headroom',
      unitKind: 'length-mm',
      vehicleValue: spec.cabin.rearHeadroomMm,
      benchmarkValue: benchmark.rearHeadroomMm,
      applicable:
        !isTwoWheeler &&
        spec.cabin.hasRearRow &&
        spec.cabin.rearHeadroomMm > 0 &&
        benchmark.rearHeadroomMm > 0,
    },
    {
      id: 'front-legroom',
      label: isTwoWheeler ? 'Saddle-to-Peg Legroom (Front)' : 'Front Legroom',
      unitKind: 'length-mm',
      vehicleValue: spec.cabin.frontLegroomMm,
      benchmarkValue: benchmark.frontLegroomMm,
      applicable: spec.cabin.frontLegroomMm > 0 && benchmark.frontLegroomMm > 0,
    },
    {
      id: 'rear-legroom',
      label: isTwoWheeler ? 'Pillion Peg Legroom (Rear)' : 'Rear Legroom',
      unitKind: 'length-mm',
      vehicleValue: spec.cabin.rearLegroomMm,
      benchmarkValue: benchmark.rearLegroomMm,
      applicable:
        spec.cabin.hasRearRow &&
        spec.cabin.rearLegroomMm > 0 &&
        benchmark.rearLegroomMm > 0,
    },
    {
      id: 'front-shoulder',
      label: isTwoWheeler ? 'Handlebar Span Width' : 'Front Shoulder Width',
      unitKind: 'length-mm',
      vehicleValue: spec.cabin.frontShoulderRoomMm,
      benchmarkValue: benchmark.frontShoulderRoomMm,
      applicable: spec.cabin.frontShoulderRoomMm > 0 && benchmark.frontShoulderRoomMm > 0,
    },
    {
      id: 'rear-shoulder',
      label: 'Rear Shoulder Width',
      unitKind: 'length-mm',
      vehicleValue: spec.cabin.rearShoulderRoomMm,
      benchmarkValue: benchmark.rearShoulderRoomMm,
      applicable:
        !isTwoWheeler &&
        spec.cabin.hasRearRow &&
        spec.cabin.rearShoulderRoomMm > 0 &&
        benchmark.rearShoulderRoomMm > 0,
    },
    {
      id: 'cabin-width',
      label: isTwoWheeler ? 'Frame Width at Pegs' : 'Overall Interior Cabin Width',
      unitKind: 'length-mm',
      vehicleValue: spec.cabin.interiorCabinWidthMm,
      benchmarkValue: benchmark.interiorCabinWidthMm,
      applicable: spec.cabin.interiorCabinWidthMm > 0 && benchmark.interiorCabinWidthMm > 0,
    },
    {
      id: 'boot-seats-up',
      label: isTwoWheeler
        ? 'Standard Luggage / Pannier Volume'
        : 'Boot Cargo Volume (Seats Up)',
      unitKind: 'volume-litres',
      vehicleValue: spec.cabin.cargoSeatsUpLitres,
      benchmarkValue: benchmark.cargoSeatsUpLitres,
      applicable: !isTwoWheeler || spec.cabin.cargoSeatsUpLitres > 0 || benchmark.cargoSeatsUpLitres > 0,
    },
    {
      id: 'boot-seats-folded',
      label: isTwoWheeler
        ? 'Max Touring Luggage Volume'
        : 'Max Cargo Volume (Seats Folded)',
      unitKind: 'volume-litres',
      vehicleValue: spec.cabin.cargoSeatsFoldedLitres,
      benchmarkValue: benchmark.cargoSeatsFoldedLitres,
      applicable: spec.cabin.cargoSeatsFoldedLitres > 0 && benchmark.cargoSeatsFoldedLitres > 0,
    },
  ];

  return rawRows.map((row) => {
    if (!row.applicable || row.benchmarkValue <= 0) {
      return {
        ...row,
        deltaValue: 0,
        deltaPct: 0,
        comparisonVerdict: 'Not Applicable',
      };
    }

    const deltaValue = Math.round(row.vehicleValue - row.benchmarkValue);
    const deltaPct = Number(((deltaValue / row.benchmarkValue) * 100).toFixed(1));
    const tolerance = row.unitKind === 'volume-litres' ? 8 : 5;

    const comparisonVerdict: CabinDimensionComparisonRow['comparisonVerdict'] =
      deltaValue > tolerance
        ? 'Above Benchmark'
        : deltaValue < -tolerance
        ? 'Below Benchmark'
        : 'Matches Benchmark';

    return {
      ...row,
      deltaValue,
      deltaPct,
      comparisonVerdict,
    };
  });
}

