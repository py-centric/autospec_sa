import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HardHat,
  Info,
  Maximize2,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SA_VEHICLES } from '../data/saVehicles';
import { BodyStyle, VehicleListing } from '../types/vehicle';
import {
  DEFAULT_UNIT_SYSTEM,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  ALL_SEGMENT_BODY_STYLES,
  buildBenchmarkFromVehicle,
  CabinDimensionComparisonRow,
  compareCabinDimensionsAgainstBenchmark,
  evaluateDriverErgonomicFit,
  formatCabinLengthUnit,
  formatCargoVolumeUnit,
  getSegmentCabinBenchmark,
  getVehicleCabinAndErgonomicsSpec,
  SegmentCabinBenchmark,
} from '../data/saCabinAndErgonomicsSpecs';
import {
  buildCabinClassSizeSliders,
  SizeSliderAxisGroup,
} from '../utils/safetyAndCabinSizeComparison';

interface CabinDimensionsAndErgonomicsPanelProps {
  vehicle: VehicleListing;
  allVehicles?: VehicleListing[];
  unitSystem?: UnitSystemConfig;
}

function formatComparisonCellValue(
  value: number,
  unitKind: CabinDimensionComparisonRow['unitKind'],
  unitSystem: UnitSystemConfig,
  applicable: boolean
): string {
  if (!applicable || value <= 0) return 'N/A';
  return unitKind === 'volume-litres'
    ? formatCargoVolumeUnit(value, unitSystem)
    : formatCabinLengthUnit(value, unitSystem);
}

function formatComparisonDeltaValue(
  delta: number,
  unitKind: CabinDimensionComparisonRow['unitKind'],
  unitSystem: UnitSystemConfig
): string {
  const sign = delta > 0 ? '+' : '';
  if (unitSystem.speedDistanceUnit === 'imperial') {
    if (unitKind === 'volume-litres') {
      const cuFt = delta / 28.3168;
      return `${cuFt > 0 ? '+' : ''}${cuFt.toFixed(1)} cu ft`;
    }
    const inches = delta / 25.4;
    return `${inches > 0 ? '+' : ''}${inches.toFixed(1)} in`;
  }
  return unitKind === 'volume-litres'
    ? `${sign}${Math.round(delta)} L`
    : `${sign}${Math.round(delta)} mm`;
}

function describeNoiseContext(dba: number, isTwoWheeler: boolean): string {
  if (isTwoWheeler) {
    if (dba < 80) return 'Helmet Idle Thrum';
    if (dba < 90) return 'Urban Slipstream';
    if (dba < 98) return 'Earplugs Recommended';
    return 'Full-Track Earplugs Essential';
  }
  if (dba < 36) return 'Near-Anechoic EV Silence';
  if (dba < 48) return 'Quiet Stationary Cabin';
  if (dba < 63) return 'Effortless Conversation';
  if (dba < 68.5) return 'Refined Highway Cruise';
  if (dba < 74) return 'Sport Tyre & Road Presence';
  return 'Mechanical / Track Intensity';
}

export function CabinDimensionsAndErgonomicsPanel({
  vehicle,
  allVehicles,
  unitSystem = DEFAULT_UNIT_SYSTEM,
}: CabinDimensionsAndErgonomicsPanelProps) {
  const [driverHeightCm, setDriverHeightCm] = useState<number>(182);
  const [wearingTrackHelmet, setWearingTrackHelmet] = useState<boolean>(false);
  const [customBenchmarkKey, setCustomBenchmarkKey] = useState<string | null>(null);
  const [sizeSliderFocus, setSizeSliderFocus] = useState<'all' | SizeSliderAxisGroup>('all');

  const spec = useMemo(
    () => getVehicleCabinAndErgonomicsSpec(vehicle),
    [vehicle]
  );

  const fitEval = useMemo(
    () => evaluateDriverErgonomicFit(spec, driverHeightCm, wearingTrackHelmet),
    [spec, driverHeightCm, wearingTrackHelmet]
  );

  const directoryVehicles = useMemo(() => {
    const source = allVehicles && allVehicles.length > 0 ? allVehicles : SA_VEHICLES;
    return source.filter((v) => v.id !== vehicle.id);
  }, [allVehicles, vehicle.id]);

  const segmentOptions = useMemo<BodyStyle[]>(() => {
    if (ALL_SEGMENT_BODY_STYLES.includes(vehicle.bodyStyle)) {
      return ALL_SEGMENT_BODY_STYLES;
    }
    return [vehicle.bodyStyle, ...ALL_SEGMENT_BODY_STYLES];
  }, [vehicle.bodyStyle]);

  const defaultBenchmarkKey = `segment:${vehicle.bodyStyle}`;
  const effectiveBenchmarkKey = useMemo(() => {
    if (!customBenchmarkKey) return defaultBenchmarkKey;
    if (customBenchmarkKey === `vehicle:${vehicle.id}`) return defaultBenchmarkKey;
    if (customBenchmarkKey.startsWith('vehicle:')) {
      const targetId = customBenchmarkKey.replace('vehicle:', '');
      const exists = directoryVehicles.some((v) => v.id === targetId);
      return exists ? customBenchmarkKey : defaultBenchmarkKey;
    }
    return customBenchmarkKey;
  }, [customBenchmarkKey, defaultBenchmarkKey, directoryVehicles, vehicle.id]);

  const activeBenchmark = useMemo<SegmentCabinBenchmark>(() => {
    if (effectiveBenchmarkKey.startsWith('vehicle:')) {
      const targetId = effectiveBenchmarkKey.replace('vehicle:', '');
      const rival = directoryVehicles.find((v) => v.id === targetId);
      if (rival) {
        return buildBenchmarkFromVehicle(rival);
      }
    }
    const segStyle = (
      effectiveBenchmarkKey.startsWith('segment:')
        ? effectiveBenchmarkKey.replace('segment:', '')
        : vehicle.bodyStyle
    ) as BodyStyle;
    return getSegmentCabinBenchmark(segStyle);
  }, [directoryVehicles, effectiveBenchmarkKey, vehicle.bodyStyle]);

  const comparisonRows = useMemo(
    () => compareCabinDimensionsAgainstBenchmark(spec, activeBenchmark),
    [spec, activeBenchmark]
  );

  const sizeSliderSummary = useMemo(
    () => buildCabinClassSizeSliders(spec, activeBenchmark),
    [spec, activeBenchmark]
  );

  const visibleSizeSliderTracks = useMemo(() => {
    if (sizeSliderFocus === 'all') return sizeSliderSummary.tracks;
    return sizeSliderSummary.tracks.filter((t) => t.axisGroup === sizeSliderFocus);
  }, [sizeSliderFocus, sizeSliderSummary.tracks]);

  const comparisonTally = useMemo(() => {
    let above = 0;
    let matches = 0;
    let below = 0;
    for (const r of comparisonRows) {
      if (r.comparisonVerdict === 'Above Benchmark') above += 1;
      else if (r.comparisonVerdict === 'Matches Benchmark') matches += 1;
      else if (r.comparisonVerdict === 'Below Benchmark') below += 1;
    }
    return { above, matches, below };
  }, [comparisonRows]);

  const { cabin, sittingPosition, driverSeat, steering, pedalBox, acoustics } = spec;
  const isTwoWheeler = cabin.isTwoWheeler;

  const heightFeetInches = useMemo(() => {
    const totalInches = driverHeightCm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return inches === 12 ? `${feet + 1}'0"` : `${feet}'${inches}"`;
  }, [driverHeightCm]);

  // Seat longitudinal X & vertical Z range extraction for SVG wireframe annotations
  const seatForeAftMm = useMemo(() => {
    const found = driverSeat.axes.find(
      (a) => a.rangeUnit === 'mm' && a.kinematicPlane.toLowerCase().includes('x')
    );
    return found ? found.rangeNumericMmOrDeg : isTwoWheeler ? 0 : 250;
  }, [driverSeat.axes, isTwoWheeler]);

  const seatVerticalLiftMm = useMemo(() => {
    const found = driverSeat.axes.find(
      (a) => a.rangeUnit === 'mm' && a.kinematicPlane.toLowerCase().includes('z')
    );
    return found ? found.rangeNumericMmOrDeg : isTwoWheeler ? 20 : 62;
  }, [driverSeat.axes, isTwoWheeler]);

  // Dynamic driver crown Y position in cockpit wireframe (reflecting height slider & helmet toggle)
  const crownLineY = useMemo(() => {
    const clampedMargin = Math.max(-25, Math.min(130, fitEval.headroomClearanceMarginMm));
    // Roofline above H-point at x=268 is y=38; lower margin moves crown closer to y=38
    return Math.round(38 + (clampedMargin / 130) * 34);
  }, [fitEval.headroomClearanceMarginMm]);

  const highwayDeltaVsSegment = Number(
    (acoustics.highway120KmhDba - acoustics.segmentAvg120KmhDba).toFixed(1)
  );

  const noiseRegimes = useMemo(
    () => [
      {
        id: 'idle',
        regime: isTwoWheeler ? 'Warm Idle (Stationary)' : 'Idle / Stationary Cabin',
        dba: acoustics.idleDba,
        note:
          vehicle.powertrainType === 'EV'
            ? 'Zero combustion idle vibration; HVAC blower on low'
            : 'Warm powertrain at idle RPM in neutral / park',
        deltaNote: null as string | null,
      },
      {
        id: 'urban-60',
        regime: 'Urban Cruise (60 km/h)',
        dba: acoustics.urban60KmhDba,
        note: 'Smooth suburban tarmac at steady light throttle',
        deltaNote: null as string | null,
      },
      {
        id: 'coarse-100',
        regime: 'SA Coarse-Chip Tar (100 km/h)',
        dba: acoustics.coarseTar100KmhDba,
        note: 'Typical South African stone-chip secondary road surface',
        deltaNote: null as string | null,
      },
      {
        id: 'highway-120',
        regime: 'National Highway Cruise (120 km/h)',
        dba: acoustics.highway120KmhDba,
        note: `Top-gear N1/N3 cruise · ${vehicle.bodyStyle} avg ${acoustics.segmentAvg120KmhDba.toFixed(1)} dBA`,
        deltaNote:
          highwayDeltaVsSegment === 0
            ? 'Matches segment avg'
            : highwayDeltaVsSegment < 0
            ? `${highwayDeltaVsSegment.toFixed(1)} dBA quieter than avg`
            : `+${highwayDeltaVsSegment.toFixed(1)} dBA louder than avg`,
      },
      {
        id: 'wot-peak',
        regime: 'Full-Throttle / Redline Peak',
        dba: acoustics.fullThrottlePeakDba,
        note: acoustics.hasPumpedInFakeEngineNoise
          ? 'Includes active cabin sound augmentation in Sport/Dynamic mode'
          : '100% natural powertrain & exhaust peak under full load',
        deltaNote: null as string | null,
      },
    ],
    [
      acoustics,
      highwayDeltaVsSegment,
      isTwoWheeler,
      vehicle.bodyStyle,
      vehicle.powertrainType,
    ]
  );

  const markerReachId = `ergo-arrow-reach-${vehicle.id}`;
  const markerSeatId = `ergo-arrow-seat-${vehicle.id}`;
  const markerPedalId = `ergo-arrow-pedal-${vehicle.id}`;

  return (
    <div data-testid="cabin-ergonomics-panel" className="space-y-6">
      {/* =====================================================================
          SECTION 1: ERGONOMICS (SVG Wireframes + Fitment Check + DOF Tables)
         ===================================================================== */}
      <section
        data-testid="ergonomics-section"
        aria-labelledby="ergonomics-section-heading"
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-6"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Ergonomics & Kinematics</span>
              <span aria-hidden="true">·</span>
              <span>{sittingPosition.archetype}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {driverSeat.totalWaysCount}-Way {isTwoWheeler ? 'Rider Triangle' : 'Driver Seat'}
              </span>
            </div>
            <h3
              id="ergonomics-section-heading"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white"
            >
              {isTwoWheeler
                ? 'Ergonomics - Rider Saddle Posture, Handlebar Sweep & Rearset Geometry'
                : 'Ergonomics - Driver Seat Position, Steering Adjustability & Pedal Box Geometry'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl">
              {isTwoWheeler
                ? 'Annotated wireframe schematics charting saddle H-point height, clip-on/handlebar sweep, and bilateral shift/brake rearset geometry.'
                : 'Annotated wireframe schematics charting H-point elevation, seat X/Z adjustment envelope, steering column tilt/reach vectors, and footwell pedal box spacing.'}
            </p>
          </div>

          <div className="text-right text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <div>
              H-Point Height:{' '}
              <strong className="text-slate-900 dark:text-white">
                {formatCabinLengthUnit(sittingPosition.hPointFromGroundMm, unitSystem)}
              </strong>
            </div>
            <div>
              {isTwoWheeler ? 'Bar Span / Lock' : 'Steering Reach / Tilt'}:{' '}
              <strong className="text-slate-900 dark:text-white">
                {isTwoWheeler
                  ? `${formatCabinLengthUnit(steering.wheelDiameterMm, unitSystem)} · ${steering.turnsLockToLock}°`
                  : `${formatCabinLengthUnit(steering.telescopicReachRangeMm, unitSystem)} / ${steering.tiltRakeAngleDeg}° (${formatCabinLengthUnit(
                      steering.tiltRakeRangeMm,
                      unitSystem
                    )})`}
              </strong>
            </div>
          </div>
        </div>

        {/* Dual Side-by-Side Annotated Technical SVG Wireframes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Wireframe A: Side-Elevation Driver Seat Position & Steering Tilt/Reach */}
          <div className="flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span>
                  {isTwoWheeler
                    ? '01. Saddle H-Point & Handlebar Sweep Wireframe'
                    : '01. Driver Seat Position & Steering Tilt / Reach Wireframe'}
                </span>
              </h4>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                Torso {sittingPosition.referenceBackrestAngleDeg}° · Cushion {sittingPosition.seatCushionBaseAngleDeg}°
              </span>
            </div>

            <svg
              data-testid="ergonomics-cockpit-wireframe-svg"
              viewBox="0 0 440 238"
              role="img"
              aria-label={`Side-elevation ergonomics wireframe showing ${sittingPosition.hPointFromGroundMm} mm H-point height, seat travel envelope, and steering column tilt and reach`}
              className="w-full h-auto rounded-md bg-slate-50/70 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800"
            >
              <defs>
                <marker
                  id={markerReachId}
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#0284C7" />
                </marker>
                <marker
                  id={markerSeatId}
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#C93B2B" />
                </marker>
              </defs>

              {/* Subtle Blueprint Grid Lines */}
              <line x1="20" y1="60" x2="420" y2="60" stroke="currentColor" className="text-slate-200/80 dark:text-slate-800/80" strokeWidth="1" />
              <line x1="20" y1="115" x2="420" y2="115" stroke="currentColor" className="text-slate-200/80 dark:text-slate-800/80" strokeWidth="1" />
              <line x1="20" y1="170" x2="420" y2="170" stroke="currentColor" className="text-slate-200/80 dark:text-slate-800/80" strokeWidth="1" />

              {/* Ground Datum Line (0 mm) */}
              <line
                x1="18"
                y1="210"
                x2="422"
                y2="210"
                stroke="currentColor"
                className="text-slate-400 dark:text-slate-600"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <text
                x="22"
                y="226"
                className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono"
              >
                ROAD DATUM (0 mm)
              </text>

              {/* Cabin Floorpan & Angled Firewall */}
              <path
                d="M 54 128 L 88 172 L 336 172"
                fill="none"
                stroke="currentColor"
                className="text-slate-400 dark:text-slate-500"
                strokeWidth="2"
              />
              <text
                x="94"
                y="184"
                className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono"
              >
                {isTwoWheeler
                  ? 'FOOTPEG AXIS DATUM'
                  : `HEEL FLOOR · DROP ${sittingPosition.hPointToHeelVerticalDropMm} mm`}
              </text>

              {/* Roofline & A-Pillar Wireframe Silhouette (Enclosed Cars) */}
              {!isTwoWheeler && (
                <path
                  d="M 48 118 L 138 36 Q 235 24 348 38"
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-300 dark:text-slate-600"
                  strokeWidth="2"
                />
              )}

              {/* Side Pedal Datum in Cockpit View */}
              <line
                x1="80"
                y1="146"
                x2="96"
                y2="172"
                stroke="currentColor"
                className="text-slate-600 dark:text-slate-300"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="88" cy="172" r="2.8" className="fill-slate-500 dark:fill-slate-400" />

              {/* Steering Column Shaft & Rim */}
              <line
                x1="90"
                y1="118"
                x2="152"
                y2="94"
                stroke="currentColor"
                className="text-slate-700 dark:text-slate-300"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Ghost Extended Reach Rim Position */}
              <line
                x1="154"
                y1="69"
                x2="170"
                y2="111"
                stroke="#0284C7"
                strokeOpacity="0.35"
                strokeWidth="3"
                strokeDasharray="3 2"
                strokeLinecap="round"
              />
              {/* Primary Steering Rim */}
              <line
                x1="143"
                y1="73"
                x2="159"
                y2="115"
                stroke="#C93B2B"
                strokeWidth="4.5"
                strokeLinecap="round"
              />

              {/* Steering Telescopic Reach Vector & Tilt Arc */}
              <line
                x1="130"
                y1="78"
                x2="168"
                y2="63"
                stroke="#0284C7"
                strokeWidth="1.7"
                markerEnd={`url(#${markerReachId})`}
              />
              <path
                d="M 174 72 Q 183 92 173 112"
                fill="none"
                stroke="#0284C7"
                strokeWidth="1.7"
                markerEnd={`url(#${markerReachId})`}
              />
              <text
                x="24"
                y="22"
                className="fill-sky-700 dark:fill-sky-400 text-[9px] font-mono font-semibold"
              >
                {isTwoWheeler
                  ? `BAR SPAN ${steering.wheelDiameterMm} mm · SWEEP ${steering.tiltRakeAngleDeg}°`
                  : `REACH ${steering.telescopicReachRangeMm} mm · TILT ${steering.tiltRakeRangeMm} mm (${steering.tiltRakeAngleDeg}°)`}
              </text>

              {/* Dashed Seat X-Slide & Z-Lift Travel Envelope Box */}
              <rect
                x="212"
                y="122"
                width="74"
                height="34"
                rx="3"
                fill="none"
                stroke="#C93B2B"
                strokeOpacity="0.45"
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />

              {/* Seat Cushion & Backrest Wireframe */}
              <line
                x1="214"
                y1="139"
                x2="268"
                y2="147"
                stroke="currentColor"
                className="text-slate-800 dark:text-slate-100"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <line
                x1="268"
                y1="147"
                x2="298"
                y2="72"
                stroke="currentColor"
                className="text-slate-800 dark:text-slate-100"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Headrest Wireframe */}
              {!isTwoWheeler && (
                <line
                  x1="299"
                  y1="68"
                  x2="305"
                  y2="52"
                  stroke="currentColor"
                  className="text-slate-600 dark:text-slate-300"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              )}

              {/* Driver Manikin Stick Wireframe (Hip -> Knee -> Heel + Torso -> Crown) */}
              <polyline
                points={`88,168 176,126 264,143 287,${crownLineY + 18}`}
                fill="none"
                stroke="currentColor"
                className="text-slate-500/75 dark:text-slate-400/75"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
              <circle
                cx="288"
                cy={crownLineY + 8}
                r="8"
                fill="none"
                stroke={wearingTrackHelmet ? '#C93B2B' : 'currentColor'}
                className={wearingTrackHelmet ? '' : 'text-slate-500 dark:text-slate-300'}
                strokeWidth={wearingTrackHelmet ? '2.2' : '1.6'}
              />

              {/* H-Point Pivot Target */}
              <circle cx="264" cy="143" r="5.5" fill="#C93B2B" />
              <circle cx="264" cy="143" r="2" fill="#FFFFFF" />

              {/* Seat X-Axis Travel Arrow & Z-Axis Lift Arrow */}
              <line
                x1="214"
                y1="162"
                x2="282"
                y2="162"
                stroke="#C93B2B"
                strokeWidth="1.6"
                markerEnd={`url(#${markerSeatId})`}
              />
              <line
                x1="316"
                y1="154"
                x2="316"
                y2="112"
                stroke="#C93B2B"
                strokeWidth="1.6"
                markerEnd={`url(#${markerSeatId})`}
              />
              <text
                x="324"
                y="126"
                className="fill-[#C93B2B] dark:fill-[#EF5340] text-[9px] font-mono font-semibold"
              >
                {seatForeAftMm > 0 ? `X-SLIDE ${seatForeAftMm} mm` : `${driverSeat.totalWaysCount}-WAY SADDLE`}
              </text>
              <text
                x="324"
                y="139"
                className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono"
              >
                Z-LIFT {seatVerticalLiftMm} mm · {sittingPosition.referenceBackrestAngleDeg}°
              </text>

              {/* H-Point Height from Road Datum */}
              <line
                x1="388"
                y1="143"
                x2="388"
                y2="210"
                stroke="#16A34A"
                strokeWidth="1.6"
                strokeDasharray="3 2"
              />
              <line x1="268" y1="143" x2="394" y2="143" stroke="#16A34A" strokeOpacity="0.45" strokeWidth="1" />
              <text
                x="312"
                y="198"
                className="fill-emerald-700 dark:fill-emerald-400 text-[9px] font-mono font-semibold"
              >
                H-PT {sittingPosition.hPointFromGroundMm} mm
              </text>

              {/* Headroom Clearance Callout */}
              {!isTwoWheeler && (
                <>
                  <line
                    x1="264"
                    y1="33"
                    x2="264"
                    y2="136"
                    stroke="currentColor"
                    className="text-slate-400 dark:text-slate-500"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="274"
                    y="52"
                    className="fill-slate-700 dark:fill-slate-200 text-[9px] font-mono font-semibold"
                  >
                    HEADROOM {cabin.frontHeadroomMm} mm ({fitEval.headroomClearanceMarginMm >= 0 ? '+' : ''}
                    {fitEval.headroomClearanceMarginMm} mm)
                  </text>
                </>
              )}
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <strong className="text-slate-900 dark:text-white">Posture Drop:</strong>{' '}
                <span className="font-mono tabular-nums">
                  {formatCabinLengthUnit(sittingPosition.hPointToHeelVerticalDropMm, unitSystem)}
                </span>{' '}
                H-point-to-heel ({sittingPosition.hPointToHeelVerticalDropMm <= 235
                  ? 'low legs-extended sports geometry'
                  : sittingPosition.hPointToHeelVerticalDropMm >= 340
                  ? 'commanding upright knee bend'
                  : 'balanced ergonomic knee bend'})
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">Sightlines:</strong>{' '}
                {sittingPosition.visibilityAndSightlineNote}
              </div>
            </div>
          </div>

          {/* Wireframe B: Footwell & Pedal Box Geometry Annotated Schematic */}
          <div className="flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                {isTwoWheeler
                  ? '02. Rearset Footpeg, Shift & Rear Brake Wireframe'
                  : '02. Pedal Box Spacing, Hinge & Step-Height Wireframe'}
              </h4>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {pedalBox.throttleMountType}
              </span>
            </div>

            <svg
              data-testid="ergonomics-pedal-box-svg"
              viewBox="0 0 440 238"
              role="img"
              aria-label={`Pedal box geometry wireframe showing ${pedalBox.pedalConfiguration}, ${pedalBox.brakeToThrottleCenterPitchMm} mm brake-to-throttle pitch, and ${pedalBox.brakeOverThrottleStepHeightMm} mm vertical step height`}
              className="w-full h-auto rounded-md bg-slate-50/70 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800"
            >
              <defs>
                <marker
                  id={markerPedalId}
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto-start-reverse"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#C93B2B" />
                </marker>
              </defs>

              {isTwoWheeler ? (
                <>
                  {/* Motorcycle Top-Down Rearsets Schematic */}
                  <text
                    x="20"
                    y="22"
                    className="fill-slate-700 dark:fill-slate-200 text-[9px] font-mono font-semibold"
                  >
                    BILATERAL REARSETS · STANCE {pedalBox.brakeToThrottleCenterPitchMm} mm · PEG {pedalBox.deadPedalWidthMm} mm
                  </text>

                  {/* Swingarm / Frame Centre Spine */}
                  <rect
                    x="188"
                    y="44"
                    width="64"
                    height="152"
                    rx="14"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-400 dark:text-slate-600"
                    strokeWidth="2"
                  />
                  <line
                    x1="220"
                    y1="36"
                    x2="220"
                    y2="206"
                    stroke="currentColor"
                    className="text-slate-300 dark:text-slate-700"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <text
                    x="195"
                    y="124"
                    className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono"
                  >
                    CHASSIS CL
                  </text>

                  {/* Left Footpeg + Gear Shift Lever */}
                  <rect
                    x="92"
                    y="128"
                    width="88"
                    height="16"
                    rx="4"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-700 dark:text-slate-200"
                    strokeWidth="2.2"
                  />
                  <line
                    x1="146"
                    y1="128"
                    x2="132"
                    y2="78"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                  <rect x="112" y="72" width="26" height="10" rx="3" fill="#0284C7" />
                  <text
                    x="56"
                    y="62"
                    className="fill-sky-700 dark:fill-sky-400 text-[9px] font-mono font-semibold"
                  >
                    LH GEAR SHIFT TOE-PIECE
                  </text>
                  <text
                    x="86"
                    y="160"
                    className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono"
                  >
                    LH PEG ({pedalBox.deadPedalWidthMm} mm)
                  </text>

                  {/* Right Footpeg + Rear Brake Pedal */}
                  <rect
                    x="260"
                    y="128"
                    width="88"
                    height="16"
                    rx="4"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-700 dark:text-slate-200"
                    strokeWidth="2.2"
                  />
                  <line
                    x1="294"
                    y1="128"
                    x2="308"
                    y2="80"
                    stroke="#C93B2B"
                    strokeWidth="2.5"
                  />
                  <rect x="298" y="72" width="30" height="12" rx="3" fill="#C93B2B" />
                  <text
                    x="268"
                    y="62"
                    className="fill-[#C93B2B] dark:fill-[#EF5340] text-[9px] font-mono font-semibold"
                  >
                    RH REAR BRAKE PAD
                  </text>
                  <text
                    x="268"
                    y="160"
                    className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono"
                  >
                    TOE DROP {pedalBox.brakeOverThrottleStepHeightMm} mm · {pedalBox.deadPedalAngleDeg}°
                  </text>

                  {/* Lateral Peg-to-Peg Stance Dimension */}
                  <line
                    x1="136"
                    y1="186"
                    x2="304"
                    y2="186"
                    stroke="#C93B2B"
                    strokeWidth="1.6"
                    markerStart={`url(#${markerPedalId})`}
                    markerEnd={`url(#${markerPedalId})`}
                  />
                  <text
                    x="152"
                    y="204"
                    className="fill-[#C93B2B] dark:fill-[#EF5340] text-[9px] font-mono font-semibold"
                  >
                    LATERAL STANCE {pedalBox.brakeToThrottleCenterPitchMm} mm
                  </text>
                </>
              ) : (
                <>
                  {/* Left Sub-Diagram (x: 16..288): Driver-View Footwell Orthographic Layout */}
                  <text
                    x="20"
                    y="22"
                    className="fill-slate-700 dark:fill-slate-200 text-[9px] font-mono font-semibold"
                  >
                    FOOTWELL LAYOUT ({pedalBox.hasClutchPedal ? '3-PEDAL MANUAL' : '2-PEDAL AUTO / DCT / EV'})
                  </text>

                  {/* Footwell Bulkhead & Wheel-Arch Taper Outline */}
                  <path
                    d="M 18 36 L 284 36 L 284 206 L 18 206 L 18 76 Z"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-300 dark:text-slate-700"
                    strokeWidth="1.4"
                  />

                  {/* Left Dead-Pedal Footrest */}
                  <rect
                    x="28"
                    y="76"
                    width="42"
                    height="104"
                    rx="4"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-500 dark:text-slate-400"
                    strokeWidth="2"
                  />
                  <line x1="35" y1="92" x2="63" y2="92" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
                  <line x1="35" y1="112" x2="63" y2="112" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
                  <line x1="35" y1="132" x2="63" y2="132" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
                  <line x1="35" y1="152" x2="63" y2="152" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
                  <text
                    x="26"
                    y="195"
                    className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono"
                  >
                    DEAD {pedalBox.deadPedalWidthMm}mm/{pedalBox.deadPedalAngleDeg}°
                  </text>

                  {/* Optional Clutch Pedal (3-Pedal Manual) */}
                  {pedalBox.hasClutchPedal && (
                    <>
                      <line
                        x1="110"
                        y1="40"
                        x2="110"
                        y2="92"
                        stroke="currentColor"
                        className="text-slate-500 dark:text-slate-400"
                        strokeWidth="3"
                      />
                      <rect
                        x="92"
                        y="92"
                        width="36"
                        height="52"
                        rx="5"
                        fill="none"
                        stroke="#0284C7"
                        strokeWidth="2.2"
                      />
                      <text
                        x="96"
                        y="122"
                        className="fill-sky-700 dark:fill-sky-400 text-[8.5px] font-mono font-semibold"
                      >
                        CLU
                      </text>
                      {/* Clutch-to-Brake Centre Pitch */}
                      <line
                        x1="110"
                        y1="158"
                        x2="172"
                        y2="158"
                        stroke="#0284C7"
                        strokeWidth="1.4"
                      />
                      <text
                        x="114"
                        y="170"
                        className="fill-sky-700 dark:fill-sky-400 text-[8.5px] font-mono font-semibold"
                      >
                        {pedalBox.clutchToBrakeCenterPitchMm} mm
                      </text>
                    </>
                  )}

                  {/* Brake Pedal (Top-Suspended Pendulum Arm + Pad) */}
                  {(() => {
                    const brakeCenterX = pedalBox.hasClutchPedal ? 172 : 148;
                    const brakeWidth = pedalBox.hasClutchPedal ? 42 : 68;
                    return (
                      <>
                        <line
                          x1={brakeCenterX}
                          y1="40"
                          x2={brakeCenterX}
                          y2="90"
                          stroke="currentColor"
                          className="text-slate-600 dark:text-slate-300"
                          strokeWidth="3.5"
                        />
                        <circle
                          cx={brakeCenterX}
                          cy="42"
                          r="3.2"
                          className="fill-slate-600 dark:fill-slate-300"
                        />
                        <rect
                          x={brakeCenterX - brakeWidth / 2}
                          y="90"
                          width={brakeWidth}
                          height="50"
                          rx="5"
                          fill="none"
                          stroke="#C93B2B"
                          strokeWidth="2.5"
                        />
                        <text
                          x={brakeCenterX - 15}
                          y="119"
                          className="fill-[#C93B2B] dark:fill-[#EF5340] text-[9px] font-mono font-semibold"
                        >
                          BRAKE
                        </text>

                        {/* Throttle Pedal (Floor-Hinged Organ vs Top-Suspended Pendulum) */}
                        {pedalBox.throttleMountType === 'Floor-Hinged Organ Pedal' ? (
                          <>
                            <rect
                              x="224"
                              y="76"
                              width="34"
                              height="104"
                              rx="5"
                              fill="none"
                              stroke="currentColor"
                              className="text-slate-800 dark:text-slate-100"
                              strokeWidth="2.4"
                            />
                            {/* Floor Organ Hinge Pivot */}
                            <rect
                              x="222"
                              y="176"
                              width="38"
                              height="7"
                              rx="2"
                              fill="#16A34A"
                            />
                            <text
                              x="212"
                              y="196"
                              className="fill-emerald-700 dark:fill-emerald-400 text-[8.5px] font-mono font-semibold"
                            >
                              FLOOR HINGE
                            </text>
                          </>
                        ) : (
                          <>
                            <line
                              x1="241"
                              y1="40"
                              x2="241"
                              y2="82"
                              stroke="currentColor"
                              className="text-slate-600 dark:text-slate-300"
                              strokeWidth="3"
                            />
                            <circle
                              cx="241"
                              cy="42"
                              r="3.2"
                              fill="#0284C7"
                            />
                            <rect
                              x="224"
                              y="82"
                              width="34"
                              height="84"
                              rx="5"
                              fill="none"
                              stroke="currentColor"
                              className="text-slate-800 dark:text-slate-100"
                              strokeWidth="2.4"
                            />
                            <text
                              x="208"
                              y="196"
                              className="fill-sky-700 dark:fill-sky-400 text-[8.5px] font-mono font-semibold"
                            >
                              TOP PENDULUM
                            </text>
                          </>
                        )}
                        <text
                          x="230"
                          y="128"
                          className="fill-slate-800 dark:fill-slate-100 text-[8.5px] font-mono font-semibold"
                        >
                          THR
                        </text>

                        {/* Brake-to-Throttle Centre-to-Centre Pitch Dimension */}
                        <line
                          x1={brakeCenterX}
                          y1="62"
                          x2="241"
                          y2="62"
                          stroke="#C93B2B"
                          strokeWidth="1.6"
                          markerStart={`url(#${markerPedalId})`}
                          markerEnd={`url(#${markerPedalId})`}
                        />
                        <text
                          x={brakeCenterX - 6}
                          y="55"
                          className="fill-[#C93B2B] dark:fill-[#EF5340] text-[9px] font-mono font-semibold"
                        >
                          PITCH {pedalBox.brakeToThrottleCenterPitchMm} mm
                        </text>
                      </>
                    );
                  })()}

                  {/* Right Sub-Diagram (x: 298..426): Side-Profile Brake-Over-Throttle Step Height */}
                  <line
                    x1="296"
                    y1="36"
                    x2="296"
                    y2="206"
                    stroke="currentColor"
                    className="text-slate-300 dark:text-slate-700"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="306"
                    y="22"
                    className="fill-slate-700 dark:fill-slate-200 text-[9px] font-mono font-semibold"
                  >
                    STEP PROFILE
                  </text>
                  <text
                    x="306"
                    y="48"
                    className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono"
                  >
                    BRAKE OVER THR
                  </text>

                  {/* Firewall Side Datum */}
                  <line
                    x1="316"
                    y1="68"
                    x2="316"
                    y2="188"
                    stroke="currentColor"
                    className="text-slate-400 dark:text-slate-600"
                    strokeWidth="2"
                  />
                  <line
                    x1="316"
                    y1="188"
                    x2="420"
                    y2="188"
                    stroke="currentColor"
                    className="text-slate-400 dark:text-slate-600"
                    strokeWidth="2"
                  />

                  {/* Recessed Throttle Plane */}
                  <line
                    x1="344"
                    y1="96"
                    x2="344"
                    y2="182"
                    stroke="currentColor"
                    className="text-slate-700 dark:text-slate-200"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Raised Brake Face Plane */}
                  <line
                    x1="376"
                    y1="104"
                    x2="376"
                    y2="152"
                    stroke="#C93B2B"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Horizontal Step Height Arrow */}
                  <line
                    x1="346"
                    y1="128"
                    x2="374"
                    y2="128"
                    stroke="#C93B2B"
                    strokeWidth="1.6"
                    markerStart={`url(#${markerPedalId})`}
                    markerEnd={`url(#${markerPedalId})`}
                  />
                  <text
                    x="306"
                    y="204"
                    className="fill-[#C93B2B] dark:fill-[#EF5340] text-[9px] font-mono font-semibold"
                  >
                    STEP {pedalBox.brakeOverThrottleStepHeightMm} mm
                  </text>
                </>
              )}

              {/* Bottom Engineering Footnote Bar */}
              <text
                x="20"
                y="226"
                className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono"
              >
                {pedalBox.heelAndToeOrLeftFootBrakingRating.toUpperCase()}
              </text>
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <strong className="text-slate-900 dark:text-white">
                  {isTwoWheeler ? 'Controls & Pegs:' : 'Pedal Surface:'}
                </strong>{' '}
                {pedalBox.pedalSurfaceMaterial}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">
                  {isTwoWheeler ? 'Ergonomic Note:' : 'Heel-and-Toe / Footwork:'}
                </strong>{' '}
                {sittingPosition.pedalBoxAndDeadPedalNote}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Tall-Driver & Track-Helmet Fitment Simulator */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Interactive Driver Height & Track-Helmet Fitment Check
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Adjust driver stature to test crown clearance in the wireframe above, telescopic wheel reach, and 2nd-row knee room.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor={`ergo-height-slider-${vehicle.id}`}
                  className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap"
                >
                  Driver Height:{' '}
                  <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                    {driverHeightCm} cm ({heightFeetInches})
                  </strong>
                </label>
                <input
                  id={`ergo-height-slider-${vehicle.id}`}
                  data-testid="ergonomics-driver-height-slider"
                  type="range"
                  min={155}
                  max={205}
                  step={1}
                  value={driverHeightCm}
                  onChange={(e) => setDriverHeightCm(Number(e.target.value))}
                  className="w-32 sm:w-40 accent-[#C93B2B] cursor-pointer"
                />
              </div>

              <button
                type="button"
                data-testid="ergonomics-helmet-toggle"
                aria-pressed={wearingTrackHelmet}
                onClick={() => setWearingTrackHelmet((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  wearingTrackHelmet
                    ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <HardHat className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Track Helmet (+45 mm)</span>
              </button>
            </div>
          </div>

          <div
            data-testid="ergonomics-fit-verdict"
            className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-md p-3.5 bg-slate-50 dark:bg-[#0E121A]"
          >
            <div className="md:col-span-6 flex items-start gap-2.5">
              {fitEval.verdictStatus === 'Optimal Fit' ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : fitEval.verdictStatus === 'Snug / Helmet Watch' ? (
                <Info
                  className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="text-xs space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {fitEval.verdictStatus} · {fitEval.steeringReachFitLabel}
                </div>
                <p className="text-slate-600 dark:text-slate-300">{fitEval.verdictSummary}</p>
              </div>
            </div>

            <dl className="md:col-span-6 grid grid-cols-3 gap-3 text-xs border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-2.5 md:pt-0 md:pl-4">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {isTwoWheeler ? 'Saddle Height' : 'Crown Clearance'}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {isTwoWheeler
                    ? `${sittingPosition.hPointFromGroundMm} mm`
                    : `${fitEval.headroomClearanceMarginMm >= 0 ? '+' : ''}${fitEval.headroomClearanceMarginMm} mm`}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {isTwoWheeler ? 'Peg Leg Margin' : 'Seat Track Margin'}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {fitEval.legroomMarginMm >= 0 ? '+' : ''}
                  {fitEval.legroomMarginMm} mm
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Rear Knee Room</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {fitEval.rearKneeClearanceBehindDriverMm !== null
                    ? `${fitEval.rearKneeClearanceBehindDriverMm} mm`
                    : 'N/A (2-Seat)'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Driver's Seat Axes of Freedom & Steering Wheel Axes of Freedom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-slate-200 dark:border-slate-800 pt-5">
          {/* Driver's Seat DOF (7 Cols) */}
          <div data-testid="driver-seat-dof-list" className="lg:col-span-7 space-y-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                {isTwoWheeler
                  ? `Rider Saddle & Footpeg Axes of Freedom (${driverSeat.totalWaysCount}-Way)`
                  : `Driver’s Seat Axes of Freedom (${driverSeat.totalWaysCount}-Way)`}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {driverSeat.seatArchitectureName} ·{' '}
                {driverSeat.hasMemoryPresets
                  ? `${driverSeat.memorySlotsCount}-Position Key & Profile Memory`
                  : 'Manual / Mechanical Retention'}
              </p>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                    <th className="py-2 px-3 font-semibold">Kinematic Axis & Plane</th>
                    <th className="py-2 px-3 font-semibold text-right whitespace-nowrap">Travel / Sweep</th>
                    <th className="py-2 px-3 font-semibold text-right whitespace-nowrap">Actuation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {driverSeat.axes.map((axis) => (
                    <tr
                      key={axis.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top"
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {axis.axisName}
                          </span>
                          <span aria-hidden="true" className="text-slate-400">·</span>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {axis.kinematicPlane}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                          {axis.engineeringNote}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                        {axis.rangeLabel}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {axis.actuation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Steering Wheel / Handlebar DOF (5 Cols) */}
          <div data-testid="steering-wheel-dof-list" className="lg:col-span-5 space-y-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                {isTwoWheeler
                  ? 'Handlebar, Clip-On & Lever Axes of Freedom'
                  : 'Steering Wheel & Column Adjustability (Tilt / Reach)'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {steering.adjustmentMechanism}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-md p-3.5 bg-slate-50 dark:bg-[#0E121A] text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {isTwoWheeler ? 'Lever Reach Span' : 'Telescopic Axial Reach'}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {steering.telescopicReachRangeMm > 0
                    ? formatCabinLengthUnit(steering.telescopicReachRangeMm, unitSystem)
                    : 'Fixed Clip-On · 20 mm Lever Dial'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {isTwoWheeler ? 'Clip-On Sweep Angle' : 'Vertical Tilt / Rake'}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {isTwoWheeler
                    ? `${steering.tiltRakeAngleDeg}° Ergonomic Sweep`
                    : `${formatCabinLengthUnit(steering.tiltRakeRangeMm, unitSystem)} (${steering.tiltRakeAngleDeg}°)`}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {isTwoWheeler ? 'Handlebar Width' : 'Wheel Rim Diameter'}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {formatCabinLengthUnit(steering.wheelDiameterMm, unitSystem)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {isTwoWheeler ? 'Steering Lock Sweep' : 'Rack Turns & Offset'}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {isTwoWheeler
                    ? `${steering.turnsLockToLock}° Lock-to-Lock`
                    : `${steering.turnsLockToLock} turns · ${steering.columnLateralOffsetMm} mm offset`}
                </dd>
              </div>
            </dl>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
              {steering.axes.map((axis) => (
                <div key={axis.id} className="p-3 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {axis.axisName}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {axis.rangeLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {axis.kinematicPlane} · {axis.actuation} - {axis.engineeringNote}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Rim & Grip Profile:</strong>{' '}
              {steering.rimCrossSectionNote}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: CABIN DIMENSIONS TABLE & SEGMENT-AVERAGE COMPARISON TOOL
         ===================================================================== */}
      <section
        data-testid="cabin-dimensions-section"
        aria-labelledby="cabin-dimensions-heading"
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{cabin.seatingCapacityLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {comparisonTally.above} Above · {comparisonTally.matches} Match · {comparisonTally.below} Below Benchmark
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Units: {unitSystem.speedDistanceUnit === 'imperial' ? 'in / cu ft' : 'mm / Litres'}
              </span>
            </div>
            <h3
              id="cabin-dimensions-heading"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Maximize2 className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
              <span>Cabin Dimensions & Segment Average Comparison</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
              Compare front and rear headroom, legroom, shoulder width, interior cabin width, and boot cargo volume against South African segment averages or direct market rivals.
            </p>
          </div>

          {/* Interactive Benchmark Selector */}
          <div className="flex flex-col gap-1 min-w-[250px] sm:min-w-[290px]">
            <label
              htmlFor={`cabin-benchmark-select-${vehicle.id}`}
              className="text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Compare Against Benchmark
            </label>
            <select
              id={`cabin-benchmark-select-${vehicle.id}`}
              data-testid="cabin-benchmark-select"
              value={effectiveBenchmarkKey}
              onChange={(e) => setCustomBenchmarkKey(e.target.value)}
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
            >
              <optgroup label="SA Segment Averages">
                {segmentOptions.map((seg) => (
                  <option key={`segment:${seg}`} value={`segment:${seg}`}>
                    {seg} Segment Average{seg === vehicle.bodyStyle ? ' (Default)' : ''}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Compare Against Specific SA Vehicle">
                {directoryVehicles.map((v) => (
                  <option key={`vehicle:${v.id}`} value={`vehicle:${v.id}`}>
                    {v.year} {v.brand} {v.model} ({v.bodyStyle})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Visual Interior Space 'Size Slider' vs Class / Segment Average */}
        <div
          data-testid="cabin-class-size-slider"
          className="border-b border-slate-200 dark:border-slate-800 pb-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Interior Space Size Slider
                </span>
                <span aria-hidden="true">·</span>
                <span>{sizeSliderSummary.compositeStandingLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Space Index {sizeSliderSummary.compositeSpaceIndexPct.toFixed(1)}% (
                  {formatComparisonDeltaValue(
                    sizeSliderSummary.compositeSpaceDeltaMm,
                    'length-mm',
                    unitSystem
                  )}{' '}
                  avg vs {sizeSliderSummary.benchmarkLabel})
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Visual spectrum comparing {vehicle.brand} {vehicle.model} legroom and headroom against {sizeSliderSummary.benchmarkLabel}.
              </p>
            </div>

            {/* Interactive Dimension Focus Filter */}
            <div
              role="group"
              aria-label="Filter interior space size sliders"
              className="inline-flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A]"
            >
              {(
                [
                  { id: 'all', label: 'All Space Axes' },
                  { id: 'legroom', label: 'Legroom Only' },
                  { id: 'headroom', label: 'Headroom Only' },
                ] as const
              ).map((tab) => {
                const isActive = sizeSliderFocus === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`size-slider-filter-${tab.id}`}
                    aria-pressed={isActive}
                    onClick={() => setSizeSliderFocus(tab.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white dark:bg-[#1A2130] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slider Legend */}
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block w-2.5 h-3.5 rounded-xs bg-[#C93B2B] dark:bg-[#EF5340]"
              />
              <span>
                Selected: <strong className="text-slate-900 dark:text-white">{vehicle.brand} {vehicle.model}</strong>
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block w-0.5 h-3.5 bg-slate-600 dark:bg-slate-300"
              />
              <span>
                Benchmark Anchor: <strong className="text-slate-900 dark:text-white">{sizeSliderSummary.benchmarkLabel}</strong>
              </span>
            </span>
          </div>

          {/* 2-Column Visual Size Slider Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            {visibleSizeSliderTracks.map((track) => {
              const spanStartPct = Math.min(
                track.classAvgTrackPct,
                track.vehicleTrackPct
              );
              const spanWidthPct = Math.abs(
                track.vehicleTrackPct - track.classAvgTrackPct
              );
              const isAbove = track.deltaMm > 5;
              const isBelow = track.deltaMm < -5;
              const deltaToneClass = isAbove
                ? 'text-emerald-700 dark:text-emerald-400'
                : isBelow
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-slate-600 dark:text-slate-300';

              return (
                <div
                  key={track.id}
                  data-testid={`size-slider-track-${track.id}`}
                  className="space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {track.label}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {track.standingLabel}
                      </span>
                    </div>
                    {track.applicable ? (
                      <div className="font-mono tabular-nums whitespace-nowrap shrink-0">
                        <strong className="text-slate-900 dark:text-white">
                          {formatCabinLengthUnit(track.vehicleMm, unitSystem)}
                        </strong>{' '}
                        <span className={`text-[11px] font-semibold ${deltaToneClass}`}>
                          ({formatComparisonDeltaValue(track.deltaMm, 'length-mm', unitSystem)})
                        </span>
                      </div>
                    ) : (
                      <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                        {track.notApplicableReason}
                      </span>
                    )}
                  </div>

                  {track.applicable ? (
                    <>
                      <div
                        role="img"
                        aria-label={`${track.label}: ${formatCabinLengthUnit(track.vehicleMm, unitSystem)} vs ${sizeSliderSummary.benchmarkLabel} ${formatCabinLengthUnit(track.classAvgMm, unitSystem)} (${formatComparisonDeltaValue(track.deltaMm, 'length-mm', unitSystem)})`}
                        className="relative h-5 flex items-center select-none"
                      >
                        {/* Base Class Range Track */}
                        <div className="w-full h-2 rounded-sm bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                          {/* Delta Span Fill Between Class Average and Selected Vehicle */}
                          <div
                            className={`absolute top-0 bottom-0 ${
                              isAbove
                                ? 'bg-emerald-500/35 dark:bg-emerald-400/35'
                                : isBelow
                                ? 'bg-amber-500/35 dark:bg-amber-400/35'
                                : 'bg-slate-400/35'
                            }`}
                            style={{
                              left: `${spanStartPct}%`,
                              width: `${Math.max(1, spanWidthPct)}%`,
                            }}
                          />
                        </div>

                        {/* Class Average Vertical Anchor Marker */}
                        <div
                          className="absolute top-0.5 bottom-0.5 w-0.5 bg-slate-600 dark:bg-slate-300 -translate-x-1/2"
                          style={{ left: `${track.classAvgTrackPct}%` }}
                        />

                        {/* Selected Vehicle Slider Thumb Pin */}
                        <div
                          className="absolute top-0.5 w-3 h-4 rounded-xs bg-[#C93B2B] dark:bg-[#EF5340] border-2 border-white dark:border-[#131822] shadow-xs -translate-x-1/2"
                          style={{ left: `${track.vehicleTrackPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>Tight {formatCabinLengthUnit(track.minScaleMm, unitSystem)}</span>
                        <span>
                          Class Avg: {formatCabinLengthUnit(track.classAvgMm, unitSystem)}
                        </span>
                        <span>Roomy {formatCabinLengthUnit(track.maxScaleMm, unitSystem)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="h-5 flex items-center">
                      <div className="w-full h-2 rounded-sm bg-slate-100/70 dark:bg-slate-800/60" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Cabin Dimensions Comparison Table */}
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
          <table
            data-testid="cabin-dimensions-table"
            className="w-full text-xs text-left border-collapse"
          >
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3 font-semibold">Cabin / Cargo Dimension</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  {vehicle.brand} {vehicle.model}
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  {activeBenchmark.label}
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Delta vs Benchmark
                </th>
                <th className="py-2.5 px-3 font-semibold min-w-[180px]">
                  Relative Scale & Verdict
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {comparisonRows.map((row) => {
                const maxVal = Math.max(row.vehicleValue, row.benchmarkValue, 1);
                const vehicleBarPct = row.applicable
                  ? Math.min(100, Math.max(8, Math.round((row.vehicleValue / maxVal) * 100)))
                  : 0;
                const benchBarPct = row.applicable
                  ? Math.min(100, Math.max(8, Math.round((row.benchmarkValue / maxVal) * 100)))
                  : 0;

                const deltaTextColor =
                  row.comparisonVerdict === 'Above Benchmark'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : row.comparisonVerdict === 'Below Benchmark'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-slate-600 dark:text-slate-300';

                return (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                      {row.label}
                      {row.id === 'front-headroom' && cabin.sunroofHeadroomPenaltyMm > 0 ? (
                        <span className="ml-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                          (Sunroof -{cabin.sunroofHeadroomPenaltyMm} mm)
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      {formatComparisonCellValue(
                        row.vehicleValue,
                        row.unitKind,
                        unitSystem,
                        row.applicable || row.vehicleValue > 0
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatComparisonCellValue(
                        row.benchmarkValue,
                        row.unitKind,
                        unitSystem,
                        row.applicable || row.benchmarkValue > 0
                      )}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${deltaTextColor}`}
                    >
                      {row.applicable ? (
                        <>
                          {formatComparisonDeltaValue(row.deltaValue, row.unitKind, unitSystem)}{' '}
                          <span className="text-[11px] font-normal">
                            ({row.deltaPct > 0 ? '+' : ''}
                            {row.deltaPct.toFixed(1)}%)
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 font-normal">
                          Strict 2-Seat / N/A
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      {row.applicable ? (
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 space-y-1" aria-hidden="true">
                            <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-sm ${
                                  row.comparisonVerdict === 'Above Benchmark'
                                    ? 'bg-emerald-600 dark:bg-emerald-500'
                                    : row.comparisonVerdict === 'Below Benchmark'
                                    ? 'bg-amber-600 dark:bg-amber-500'
                                    : 'bg-slate-600 dark:bg-slate-400'
                                }`}
                                style={{ width: `${vehicleBarPct}%` }}
                              />
                            </div>
                            <div className="h-1 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-sm bg-slate-400 dark:bg-slate-600"
                                style={{ width: `${benchBarPct}%` }}
                              />
                            </div>
                          </div>
                          <span className={`text-[11px] font-medium whitespace-nowrap w-14 text-right ${deltaTextColor}`}>
                            {row.comparisonVerdict === 'Above Benchmark'
                              ? 'Above'
                              : row.comparisonVerdict === 'Below Benchmark'
                              ? 'Below'
                              : 'Matches'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          Not Applicable
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Supplementary Envelope Metrics (Hip Room, Sill-to-Roof, Passenger Volume, Frunk/Loadbin) */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 text-xs">
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5">
            <dt className="text-slate-500 dark:text-slate-400">
              {isTwoWheeler ? 'Tank Knee-Grip Width' : 'Hip Room (Front / Rear)'}
            </dt>
            <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {formatCabinLengthUnit(cabin.frontHipRoomMm, unitSystem)}
              {cabin.hasRearRow && cabin.rearHipRoomMm > 0
                ? ` / ${formatCabinLengthUnit(cabin.rearHipRoomMm, unitSystem)}`
                : ''}
            </dd>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5">
            <dt className="text-slate-500 dark:text-slate-400">
              {isTwoWheeler ? 'Windscreen Tuck Height' : 'Sill-to-Roof Interior Height'}
            </dt>
            <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {cabin.sillToRoofInteriorHeightMm > 0
                ? formatCabinLengthUnit(cabin.sillToRoofInteriorHeightMm, unitSystem)
                : 'Open Fairing'}
            </dd>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5">
            <dt className="text-slate-500 dark:text-slate-400">Total EPA / SAE Passenger Vol</dt>
            <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {cabin.totalPassengerVolumeLitres > 0
                ? formatCargoVolumeUnit(cabin.totalPassengerVolumeLitres, unitSystem)
                : 'Open Saddle'}
            </dd>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5">
            <dt className="text-slate-500 dark:text-slate-400">
              {cabin.frunkOrSecondaryLitres ? 'Front Trunk (Frunk) Storage' : 'Benchmark 120 km/h Cabin dBA'}
            </dt>
            <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {cabin.frunkOrSecondaryLitres
                ? formatCargoVolumeUnit(cabin.frunkOrSecondaryLitres, unitSystem)
                : `${activeBenchmark.avgHighway120KmhDba.toFixed(1)} dBA`}
            </dd>
          </div>
        </dl>

        {cabin.loadbinDimensionsNote && (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">Loadbin & Utility Envelope:</strong>{' '}
            {cabin.loadbinDimensionsNote}
          </p>
        )}
      </section>

      {/* =====================================================================
          SECTION 3: CABIN NOISE MEASUREMENTS & FAKE ENGINE SOUND DISCLOSURE
         ===================================================================== */}
      <section
        data-testid="cabin-acoustics-section"
        aria-labelledby="cabin-acoustics-heading"
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>NVH Decibel Telemetry (A-Weighted)</span>
              <span aria-hidden="true">·</span>
              <span>
                {acoustics.hasPumpedInFakeEngineNoise
                  ? 'Synthetic Cabin Sound Augmentation Equipped'
                  : '100% Authentic Cabin Acoustics'}
              </span>
            </div>
            <h3
              id="cabin-acoustics-heading"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white"
            >
              Cabin Noise Measurements (dBA) & Engine Sound Authenticity
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl">
              Verified ear-level decibel readings across stationary idle, urban tarmac, South African coarse-chip tar, 120 km/h highway cruise, and redline acceleration - plus full disclosure of any pumped-in fake engine noise.
            </p>
          </div>

          <div className="text-right text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <div>
              120 km/h Cruise:{' '}
              <strong className="text-slate-900 dark:text-white">
                {acoustics.highway120KmhDba.toFixed(1)} dBA
              </strong>
            </div>
            <div>
              {vehicle.bodyStyle} Avg:{' '}
              <strong className="text-slate-900 dark:text-white">
                {acoustics.segmentAvg120KmhDba.toFixed(1)} dBA
              </strong>
            </div>
          </div>
        </div>

        {/* Fake Engine Sound Authenticity Disclosure */}
        <div
          data-testid="fake-engine-noise-disclosure"
          className="rounded-md p-4 bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {acoustics.hasPumpedInFakeEngineNoise ? (
                <Volume2
                  className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <VolumeX
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  Fake Engine Noise Pumped Into Cabin:{' '}
                  <span
                    className={
                      acoustics.hasPumpedInFakeEngineNoise
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }
                  >
                    {acoustics.hasPumpedInFakeEngineNoise ? 'YES' : 'NO'}
                  </span>{' '}
                  <span className="font-normal text-slate-500 dark:text-slate-400">·</span>{' '}
                  <span className="font-semibold">{acoustics.soundAuthenticityClassification}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Hardware / Audio Synthesis System:{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {acoustics.syntheticSoundSystemName}
                  </strong>
                </p>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
              {acoustics.hasPumpedInFakeEngineNoise
                ? acoustics.canDisableFakeSound
                  ? 'User Deactivation: Supported'
                  : 'User Deactivation: Always Active'
                : 'Zero Artificial Engine Audio'}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5 text-xs text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">
              How to Disable or Control Cabin Sound Augmentation:
            </strong>{' '}
            {acoustics.disableOrControlMethod}
          </div>
        </div>

        {/* Cabin Noise Measurements Table (dBA) */}
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
          <table
            data-testid="cabin-noise-table"
            className="w-full text-xs text-left border-collapse"
          >
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3 font-semibold">Driving Regime & Road Surface</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Cabin Level (dBA)
                </th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  Acoustic Reference
                </th>
                <th className="py-2.5 px-3 font-semibold min-w-[190px]">
                  Decibel Pressure Scale (30-110 dBA)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {noiseRegimes.map((row) => {
                // Normalize dBA across 30..110 dBA window
                const barWidthPct = Math.min(
                  100,
                  Math.max(4, Math.round(((row.dba - 30) / 80) * 100))
                );
                const barColor =
                  row.dba < 64
                    ? 'bg-emerald-600 dark:bg-emerald-500'
                    : row.dba < 73
                    ? 'bg-sky-600 dark:bg-sky-500'
                    : row.dba < 86
                    ? 'bg-amber-600 dark:bg-amber-500'
                    : 'bg-[#C93B2B] dark:bg-[#EF5340]';

                return (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top"
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {row.regime}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {row.note}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {row.dba.toFixed(1)} dBA
                      </div>
                      {row.deltaNote && (
                        <div
                          className={`text-[11px] mt-0.5 ${
                            highwayDeltaVsSegment < 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : highwayDeltaVsSegment > 0
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {row.deltaNote}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {describeNoiseContext(row.dba, isTwoWheeler)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2 pt-1">
                        <div
                          className="h-2 flex-1 rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full rounded-sm ${barColor}`}
                            style={{ width: `${barWidthPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums w-10 text-right">
                          {Math.round(row.dba)} dB
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Glazing & Dominant Highway Noise Source Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs border-t border-slate-200 dark:border-slate-800 pt-4">
          <div>
            <strong className="text-slate-900 dark:text-white">
              Acoustic Glazing & Body Insulation:
            </strong>{' '}
            <span className="text-slate-600 dark:text-slate-300">
              {acoustics.acousticGlazingAndInsulationNote}
            </span>
          </div>
          <div>
            <strong className="text-slate-900 dark:text-white">
              Dominant Noise Source at 120 km/h:
            </strong>{' '}
            <span className="text-slate-600 dark:text-slate-300">
              {acoustics.dominantNoiseSourceAt120Kmh}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
