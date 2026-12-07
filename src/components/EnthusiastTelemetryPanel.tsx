import { useMemo } from 'react';
import {
  Activity,
  Compass,
  Flame,
  Gauge,
  MapPin,
  Scale,
  Settings2,
  Volume2,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { getEnthusiastTelemetrySpec } from '../data/saEnthusiastSpecs';

interface EnthusiastTelemetryPanelProps {
  vehicle: VehicleListing;
}

export function EnthusiastTelemetryPanel({
  vehicle,
}: EnthusiastTelemetryPanelProps) {
  const spec = useMemo(() => getEnthusiastTelemetrySpec(vehicle), [vehicle]);

  const ratingTone =
    spec.trackReadinessRating === 'Track-Ready OEM'
      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300'
      : spec.trackReadinessRating === 'Fast Road & Track-Day'
      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300'
      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300';

  return (
    <section
      data-testid="enthusiast-telemetry-panel"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-slate-50/60 dark:bg-[#0E121A] space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
              aria-hidden="true"
            />
            <span>Enthusiast Chassis Telemetry, Acoustics & SA Track Readiness</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Power-to-weight balance, cornering grip, steering hardware, shift latency, cooling readiness & South African Highveld circuit data.
          </p>
        </div>

        <span
          data-testid="enthusiast-track-readiness-badge"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold ${ratingTone}`}
        >
          <Flame className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{spec.trackReadinessRating}</span>
        </span>
      </div>

      {/* Key Dynamic Performance Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          data-testid="enthusiast-power-to-weight"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5"
        >
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Scale className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Power-to-Weight Ratio</span>
          </div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {spec.kwPerTonne} kW/t
          </div>
          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            {spec.hpPerTonne} hp/t · {spec.kerbWeightKg.toLocaleString()} kg kerb
          </div>
        </div>

        <div
          data-testid="enthusiast-weight-distribution"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5"
        >
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Compass className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>Weight Balance (F / R)</span>
          </div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {spec.weightDistributionFrontPct}% / {spec.weightDistributionRearPct}%
          </div>
          <div
            className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex"
            aria-label={`Front ${spec.weightDistributionFrontPct} percent, Rear ${spec.weightDistributionRearPct} percent weight distribution`}
          >
            <div
              className="h-full bg-[#C93B2B] dark:bg-[#EF5340]"
              style={{ width: `${spec.weightDistributionFrontPct}%` }}
            />
            <div
              className="h-full bg-slate-500 dark:bg-slate-400"
              style={{ width: `${spec.weightDistributionRearPct}%` }}
            />
          </div>
        </div>

        <div
          data-testid="enthusiast-lateral-grip"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5"
        >
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Gauge className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>{spec.isMotorbike ? 'Peak Cornering Grip' : 'Lateral Skidpad Grip'}</span>
          </div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {spec.lateralSkidpadG.toFixed(2)} G
          </div>
          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            {spec.maxLeanAngleDeg
              ? `Max Lean Angle: ${spec.maxLeanAngleDeg}°`
              : 'Sustained dry-asphalt lateral G'}
          </div>
        </div>

        <div
          data-testid="enthusiast-braking-distance"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5"
        >
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>100-0 Braking & Exhaust</span>
          </div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {spec.braking100To0Meters.toFixed(1)} m
          </div>
          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            Peak Sound: {spec.exhaustPeakDb} dB under load
          </div>
        </div>
      </div>

      {/* Detailed Engineering Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Column 1: Steering, Gearbox & Acoustics */}
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
            <Settings2 className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Steering Hardware, Shift Speed & Acoustics</span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                {spec.isMotorbike ? 'Front Geometry' : 'Steering Rack'}
              </dt>
              <dd className="col-span-8 font-medium text-slate-900 dark:text-white">
                {spec.steeringRackType}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Ratio & Lock
              </dt>
              <dd className="col-span-8 font-mono text-[11.5px] font-semibold text-slate-900 dark:text-white">
                {spec.steeringRatioLabel} · {spec.turnsLockToLock}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                {spec.isMotorbike ? 'Rear Chassis' : 'Rear-Axle Steer'}
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.rearAxleSteering}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Shift Speed
              </dt>
              <dd className="col-span-8 font-mono text-[11.5px] font-semibold text-slate-900 dark:text-white">
                {spec.shiftTimeLabel}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Launch Control
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.launchControlSpec}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Final Drive
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.finalDriveAndGearing}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Exhaust Valves
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.valvedExhaustSpec} - {spec.soundCharacterNote}
              </dd>
            </div>
          </dl>
        </div>

        {/* Column 2: Track Cooling & SA Enthusiast Circuit Context */}
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
            <MapPin className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Track Cooling & South African Circuit Context</span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Kyalami GP Pace
              </dt>
              <dd
                data-testid="enthusiast-kyalami-benchmark"
                className="col-span-8 font-mono text-[11.5px] font-bold text-[#C93B2B] dark:text-[#EF5340]"
              >
                {spec.kyalamiGpBenchmark}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Highveld (1,700m)
              </dt>
              <dd
                data-testid="enthusiast-highveld-note"
                className="col-span-8 text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                {spec.highveldAltitudeNote}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                SA Octane / Fuel
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.saFuelAndOctaneNote}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Thermal Cooling
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.coolingHardware}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Brake Fluid Spec
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.factoryBrakeFluidSpec}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Camber & Setup
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.alignmentAdjustability}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <dt className="col-span-4 text-slate-500 dark:text-slate-400">
                Clutch / Coupling
              </dt>
              <dd className="col-span-8 text-slate-700 dark:text-slate-300">
                {spec.clutchOrConverter}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
