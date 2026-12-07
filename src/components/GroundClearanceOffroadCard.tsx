import { Mountain, Ruler, Waves } from 'lucide-react';
import { GroundClearanceAndOffroadSpec } from '../types/vehicle';

interface GroundClearanceOffroadCardProps {
  spec: GroundClearanceAndOffroadSpec;
  vehicleLabel: string;
  isMotorbike?: boolean;
}

export function GroundClearanceOffroadCard({
  spec,
  vehicleLabel,
  isMotorbike = false,
}: GroundClearanceOffroadCardProps) {
  return (
    <div
      data-testid="ground-clearance-offroad-card"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {spec.isOffroadCapable ? (
            <Mountain className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Ruler className="w-4 h-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
          )}
          <span className="font-bold text-slate-900 dark:text-white">
            {spec.isOffroadCapable
              ? 'Ground Clearance & Off-Road Approach / Departure Geometry'
              : 'Ground Clearance & Ride Height'}
          </span>
        </div>
        <span
          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
            spec.isOffroadCapable
              ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          {spec.isOffroadCapable
            ? 'Off-Road Geometry Verified'
            : isMotorbike
            ? 'Moto Chassis Clearance'
            : 'Road Chassis Clearance'}
        </span>
      </div>

      {/* Primary Metrics Strip */}
      <div
        className={`grid gap-3 ${
          spec.isOffroadCapable
            ? 'grid-cols-2 sm:grid-cols-4'
            : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        <div className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A]">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Ground Clearance
          </div>
          <div
            data-testid="ground-clearance-mm-value"
            className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
          >
            {spec.groundClearanceMm} mm
          </div>
          {spec.maxGroundClearanceMm && (
            <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
              Up to {spec.maxGroundClearanceMm} mm (lift / off-road)
            </div>
          )}
        </div>

        {spec.isOffroadCapable && spec.approachAngleDeg != null && (
          <div className="p-2.5 rounded border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20">
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              Approach Angle
            </div>
            <div
              data-testid="offroad-approach-angle-value"
              className="font-mono text-base font-bold text-emerald-800 dark:text-emerald-300 tabular-nums mt-0.5"
            >
              {spec.approachAngleDeg.toFixed(1)}°
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Front bumper ramp entry
            </div>
          </div>
        )}

        {spec.isOffroadCapable && spec.departureAngleDeg != null && (
          <div className="p-2.5 rounded border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20">
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              Departure Angle
            </div>
            <div
              data-testid="offroad-departure-angle-value"
              className="font-mono text-base font-bold text-emerald-800 dark:text-emerald-300 tabular-nums mt-0.5"
            >
              {spec.departureAngleDeg.toFixed(1)}°
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Rear overhang exit clearance
            </div>
          </div>
        )}

        {spec.isOffroadCapable &&
          (spec.breakoverAngleDeg != null || spec.wadingDepthMm != null) && (
            <div className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Waves className="w-3 h-3 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>Breakover & Wading</span>
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {spec.breakoverAngleDeg != null
                  ? `${spec.breakoverAngleDeg.toFixed(1)}°`
                  : ' - '}
                {spec.wadingDepthMm != null ? ` · ${spec.wadingDepthMm} mm` : ''}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Ramp crest & river depth
              </div>
            </div>
          )}

        {!spec.isOffroadCapable && (
          <div className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] flex flex-col justify-center">
            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              SA Road & Speed-Hump Note
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {spec.groundClearanceNote}
            </p>
          </div>
        )}
      </div>

      {/* Off-Road Approach & Departure Angle Schematic for Off-Road Capable Cars */}
      {spec.isOffroadCapable &&
        spec.approachAngleDeg != null &&
        spec.departureAngleDeg != null && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1">
            <div className="md:col-span-7 bg-slate-50/80 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 rounded-md p-2.5">
              <svg
                viewBox="0 0 380 96"
                className="w-full h-auto select-none"
                role="img"
                aria-label={`Off-road geometry diagram for ${vehicleLabel}: ${spec.groundClearanceMm} mm clearance, ${spec.approachAngleDeg}° approach angle, ${spec.departureAngleDeg}° departure angle`}
              >
                {/* Ground baseline */}
                <line
                  x1="14"
                  y1="78"
                  x2="366"
                  y2="78"
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth="1.5"
                />
                {/* Approach ramp slope (right/front) */}
                <line
                  x1="286"
                  y1="78"
                  x2="358"
                  y2="34"
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                {/* Departure ramp slope (left/rear) */}
                <line
                  x1="94"
                  y1="78"
                  x2="24"
                  y2="38"
                  stroke="#0284C7"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                {/* Simplified 4x4 chassis body */}
                <path
                  d="M66 56 L66 36 L142 36 L160 18 L244 18 L266 36 L312 40 L312 56 Z"
                  className="fill-slate-200/80 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-400"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                {/* Wheels */}
                <circle
                  cx="108"
                  cy="64"
                  r="14"
                  className="fill-slate-800 dark:fill-slate-200"
                />
                <circle
                  cx="108"
                  cy="64"
                  r="6"
                  className="fill-white dark:fill-slate-900"
                />
                <circle
                  cx="272"
                  cy="64"
                  r="14"
                  className="fill-slate-800 dark:fill-slate-200"
                />
                <circle
                  cx="272"
                  cy="64"
                  r="6"
                  className="fill-white dark:fill-slate-900"
                />
                {/* Ground clearance vertical arrow */}
                <line
                  x1="190"
                  y1="56"
                  x2="190"
                  y2="78"
                  stroke="#C93B2B"
                  strokeWidth="1.8"
                />
                <text
                  x="190"
                  y="91"
                  textAnchor="middle"
                  className="fill-[#C93B2B] dark:fill-[#EF5340] font-mono text-[9.5px] font-bold"
                >
                  Clearance {spec.groundClearanceMm} mm
                </text>
                {/* Angle labels */}
                <text
                  x="336"
                  y="27"
                  textAnchor="middle"
                  className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[9.5px] font-bold"
                >
                  Approach {spec.approachAngleDeg.toFixed(1)}°
                </text>
                <text
                  x="48"
                  y="30"
                  textAnchor="middle"
                  className="fill-sky-700 dark:fill-sky-400 font-mono text-[9.5px] font-bold"
                >
                  Departure {spec.departureAngleDeg.toFixed(1)}°
                </text>
              </svg>
            </div>
            <div className="md:col-span-5 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>{spec.groundClearanceNote}</p>
              {spec.offroadGeometryNote && (
                <p className="text-slate-500 dark:text-slate-400">
                  {spec.offroadGeometryNote}
                </p>
              )}
            </div>
          </div>
        )}
    </div>
  );
}
