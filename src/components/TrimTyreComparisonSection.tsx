import {
  TrimTyreComparisonProfile,
  TrimTyreOption,
  VehicleListing,
} from '../types/vehicle';
import {
  computeTyreMetricsBreakdown,
  formatZar,
} from '../utils/calculations';

interface TrimTyreComparisonSectionProps {
  vehicle: VehicleListing;
  trimTyreProfile: TrimTyreComparisonProfile;
  baseTrimIdx: number;
  onChangeTrimIdx: (idx: number) => void;
  activeTyreOption: TrimTyreOption | undefined;
  standardTyreOption: TrimTyreOption | undefined;
  onSelectTyreOption: (optionId: string) => void;
  selectId?: string;
  testIdPrefix?: string;
}

function AxleFootprintSchematic({
  isStaggered,
  isMotorbike,
}: {
  isStaggered: boolean;
  isMotorbike: boolean;
}) {
  if (isMotorbike) {
    return (
      <svg
        width="64"
        height="46"
        viewBox="0 0 64 46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Staggered motorcycle front and rear tire footprint diagram"
        className="shrink-0 text-slate-700 dark:text-slate-300"
      >
        <line
          x1="32"
          y1="10"
          x2="32"
          y2="36"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          strokeDasharray="2 2"
        />
        {/* Narrower front moto tyre */}
        <rect
          x="27"
          y="4"
          width="10"
          height="13"
          rx="3"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {/* Wider rear moto tyre */}
        <rect
          x="23"
          y="27"
          width="18"
          height="15"
          rx="3.5"
          fill="#C93B2B"
          fillOpacity="0.22"
          stroke="#C93B2B"
          strokeWidth="1.5"
        />
        <text x="46" y="13" fontSize="8" fill="currentColor" fontFamily="monospace">
          F
        </text>
        <text x="46" y="38" fontSize="8" fill="#C93B2B" fontFamily="monospace" fontWeight="700">
          R+
        </text>
      </svg>
    );
  }

  const frontW = 8;
  const rearW = isStaggered ? 13 : 8;

  return (
    <svg
      width="68"
      height="46"
      viewBox="0 0 68 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={
        isStaggered
          ? 'Staggered axle tire footprint diagram showing wider rear tires'
          : 'Symmetric axle tire footprint diagram showing identical front and rear tires'
      }
      className="shrink-0 text-slate-700 dark:text-slate-300"
    >
      {/* Front & rear axle lines + chassis spine */}
      <line x1="15" y1="11" x2="45" y2="11" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
      <line x1="15" y1="35" x2="45" y2="35" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
      <line x1="30" y1="11" x2="30" y2="35" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />

      {/* Front Left & Right tyres */}
      <rect
        x={12 - frontW / 2}
        y="4"
        width={frontW}
        height="14"
        rx="2"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x={48 - frontW / 2}
        y="4"
        width={frontW}
        height="14"
        rx="2"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.4"
      />

      {/* Rear Left & Right tyres */}
      <rect
        x={12 - rearW / 2}
        y="28"
        width={rearW}
        height="14"
        rx="2"
        fill={isStaggered ? '#C93B2B' : '#059669'}
        fillOpacity="0.24"
        stroke={isStaggered ? '#C93B2B' : '#059669'}
        strokeWidth="1.5"
      />
      <rect
        x={48 - rearW / 2}
        y="28"
        width={rearW}
        height="14"
        rx="2"
        fill={isStaggered ? '#C93B2B' : '#059669'}
        fillOpacity="0.24"
        stroke={isStaggered ? '#C93B2B' : '#059669'}
        strokeWidth="1.5"
      />

      <text x="57" y="14" fontSize="8" fill="currentColor" fontFamily="monospace">
        F
      </text>
      <text
        x="57"
        y="38"
        fontSize="8"
        fill={isStaggered ? '#C93B2B' : '#059669'}
        fontFamily="monospace"
        fontWeight="700"
      >
        {isStaggered ? 'R+' : 'R='}
      </text>
    </svg>
  );
}

export function TrimTyreComparisonSection({
  vehicle,
  trimTyreProfile,
  baseTrimIdx,
  onChangeTrimIdx,
  activeTyreOption,
  standardTyreOption,
  onSelectTyreOption,
  selectId = 'tyre-trim-select',
  testIdPrefix = '',
}: TrimTyreComparisonSectionProps) {
  const isMotorbike = vehicle.category === 'motorbike';
  const activeTrim = vehicle.trims[baseTrimIdx] ?? vehicle.trims[0];
  const resolvedActive = activeTyreOption ?? trimTyreProfile.options[0];
  const activeMetrics = resolvedActive
    ? computeTyreMetricsBreakdown(resolvedActive, trimTyreProfile.isStaggered, isMotorbike)
    : null;

  const activeFrontSize = resolvedActive?.frontSize ?? vehicle.stockTyres.sizeSummary;
  const activeRearSize = resolvedActive?.rearSize ?? vehicle.stockTyres.sizeSummary;

  const prefix = (name: string) => (testIdPrefix ? `${testIdPrefix}-${name}` : name);

  return (
    <div
      data-testid={prefix('trim-tyre-comparison-table')}
      className="print-tyre-comparison-section bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4 sm:p-5 space-y-4"
    >
      {/* Header + Trim Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Trim Tire Comparison: Standard OEM vs. Optional Brands (South Africa)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Compare factory-fitted standard tires against optional upgrade brands for{' '}
            <strong className="text-slate-700 dark:text-slate-200">{activeTrim?.name}</strong>,
            including performance & durability metrics, staggered vs. symmetric axle geometry, and
            average SA {isMotorbike ? '2-tire pair' : 'set-of-4'} replacement costs.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs no-print">
          <label
            htmlFor={selectId}
            className="font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap"
          >
            Trim Spec:
          </label>
          <select
            id={selectId}
            data-testid={prefix('tyre-trim-select')}
            value={baseTrimIdx}
            onChange={(e) => onChangeTrimIdx(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium cursor-pointer"
          >
            {vehicle.trims.map((t, idx) => (
              <option key={t.id} value={idx}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Staggered vs Symmetric Axle Fitment & Active Metrics Summary */}
      <div
        data-testid={prefix('tyre-setup-banner')}
        className="print-tyre-summary-banner rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3.5 space-y-3.5"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] px-2 py-1.5">
              <AxleFootprintSchematic
                isStaggered={trimTyreProfile.isStaggered}
                isMotorbike={isMotorbike}
              />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  Tire Setup:
                </span>
                <span
                  data-testid={prefix('tyre-setup-type')}
                  className={`font-mono font-bold ${
                    trimTyreProfile.isStaggered
                      ? 'text-amber-800 dark:text-amber-300'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {activeMetrics?.setupLabel ??
                    (trimTyreProfile.isStaggered
                      ? 'Staggered (Wider Rear Axle)'
                      : 'Symmetric (Identical Front & Rear)')}
                </span>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span
                  data-testid={prefix('tyre-rotation-status')}
                  className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                >
                  {activeMetrics?.rotationEligible
                    ? '4-Corner Rotation Supported'
                    : 'Non-Rotatable Front-to-Rear'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {trimTyreProfile.setupExplanation}
                {activeMetrics &&
                !/rotat/i.test(trimTyreProfile.setupExplanation)
                  ? ` ${activeMetrics.rotationGuidance}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 shrink-0 text-xs font-mono">
            <div className="border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-[#131822] px-2.5 py-1.5">
              <div className="text-[10px] font-sans text-slate-500 dark:text-slate-400">
                Front Axle
              </div>
              <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                {activeFrontSize}
              </div>
            </div>
            <div className="border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-[#131822] px-2.5 py-1.5">
              <div className="text-[10px] font-sans text-slate-500 dark:text-slate-400">
                Rear Axle
              </div>
              <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                {activeRearSize}
              </div>
            </div>
          </div>
        </div>

        {/* Active Tire Performance & Durability Metrics Breakdown */}
        {activeMetrics && resolvedActive && (
          <div
            data-testid={prefix('tyre-metrics-breakdown')}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs"
          >
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Performance Rating
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {activeMetrics.performanceScore.toFixed(1)} / 10
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                Dry {activeMetrics.dryGripScore.toFixed(1)} · Wet {activeMetrics.wetBrakingScore.toFixed(1)}
              </div>
            </div>

            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Durability & Tread Life
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {activeMetrics.durabilityScore.toFixed(1)} / 10
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                ~{activeMetrics.expectedLifeKm.toLocaleString()} km · {activeMetrics.durabilityTier}
              </div>
            </div>

            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                SA Replacement Cost
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {formatZar(activeMetrics.avgReplacementSet4Zar)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                ~{formatZar(activeMetrics.avgSingleTyreZar)} / tire ({isMotorbike ? 'pair' : 'set of 4'})
              </div>
            </div>

            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Wear Efficiency (SA)
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {formatZar(activeMetrics.costPer1000KmZar)} / 1 000 km
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                {activeMetrics.performanceTier}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Standard vs Optional Brands Comparison Table */}
      <div className="overflow-x-auto">
        <table className="print-tyre-comparison-table w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-2 whitespace-nowrap">Spec Tier</th>
              <th className="py-2 px-2">Tire Brand & Compound</th>
              <th className="py-2 px-2 whitespace-nowrap">Setup & Sizes</th>
              <th className="py-2 px-2 min-w-[140px]">Performance Metrics</th>
              <th className="py-2 px-2 min-w-[150px]">Durability & Tread Life</th>
              <th className="py-2 px-2 text-right whitespace-nowrap">
                {isMotorbike ? 'Avg SA Pair (2)' : 'Avg SA Set of 4'}
              </th>
              <th className="py-2 pl-2 text-right whitespace-nowrap no-print">
                Cost Calc
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {trimTyreProfile.options.map((opt) => {
              const isSelected = resolvedActive?.id === opt.id;
              const optMetrics = computeTyreMetricsBreakdown(
                opt,
                trimTyreProfile.isStaggered,
                isMotorbike
              );
              const priceDelta = standardTyreOption
                ? opt.avgReplacementSet4Zar - standardTyreOption.avgReplacementSet4Zar
                : 0;
              return (
                <tr
                  key={opt.id}
                  data-testid={prefix(`tyre-option-row-${opt.id}`)}
                  className={
                    isSelected
                      ? 'bg-[#C93B2B]/[0.04] dark:bg-[#EF5340]/[0.07]'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors'
                  }
                >
                  <td className="py-3 pr-2 align-top">
                    <div
                      className={`font-mono text-[11px] font-bold whitespace-nowrap ${
                        opt.tier === 'Standard OEM'
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-[#C93B2B] dark:text-[#EF5340]'
                      }`}
                    >
                      {opt.tier === 'Standard OEM' ? 'Standard OEM' : 'Optional Brand'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-[138px] leading-snug">
                      {opt.saAvailabilityNote}
                    </div>
                  </td>

                  <td className="py-3 px-2 align-top max-w-[165px]">
                    <div className="font-semibold text-slate-900 dark:text-white leading-snug">
                      {opt.brand} {opt.model}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {opt.categoryLabel}
                    </div>
                  </td>

                  <td className="py-3 px-2 align-top font-mono text-[11px] tabular-nums whitespace-nowrap">
                    <div
                      className={`font-semibold ${
                        trimTyreProfile.isStaggered
                          ? 'text-amber-800 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {optMetrics.setupClassification}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                      F: {opt.frontSize}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      R: {opt.rearSize}
                    </div>
                  </td>

                  <td className="py-3 px-2 align-top">
                    <div className="flex items-center justify-between gap-2 font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      <span>{opt.performanceScore.toFixed(1)} / 10</span>
                      <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                        {optMetrics.performanceTier}
                      </span>
                    </div>
                    <div className="print-tyre-bar-track w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-1">
                      <div
                        className="print-tyre-bar-fill-perf h-full bg-[#C93B2B] dark:bg-[#EF5340] rounded-full"
                        style={{ width: `${Math.min(100, opt.performanceScore * 10)}%` }}
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-slate-600 dark:text-slate-300 tabular-nums mt-1 whitespace-nowrap">
                      Dry {optMetrics.dryGripScore.toFixed(1)} · Wet {optMetrics.wetBrakingScore.toFixed(1)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {opt.performanceSummary}
                    </div>
                  </td>

                  <td className="py-3 px-2 align-top">
                    <div className="flex items-center justify-between gap-1.5 font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      <span>{opt.durabilityScore.toFixed(1)} / 10</span>
                      <span className="text-[10.5px] font-normal text-slate-500 dark:text-slate-400">
                        ~{opt.expectedLifeKm.toLocaleString()} km
                      </span>
                    </div>
                    <div className="print-tyre-bar-track w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-1">
                      <div
                        className="print-tyre-bar-fill-dur h-full bg-emerald-600 dark:bg-emerald-500 rounded-full"
                        style={{ width: `${Math.min(100, opt.durabilityScore * 10)}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      {opt.durabilitySummary} · {formatZar(optMetrics.costPer1000KmZar)}/1 000 km
                    </div>
                  </td>

                  <td className="py-3 px-2 align-top text-right font-mono tabular-nums">
                    <div className="font-bold text-sm text-slate-900 dark:text-white whitespace-nowrap">
                      {formatZar(opt.avgReplacementSet4Zar)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      ~{formatZar(optMetrics.avgSingleTyreZar)} ea · {isMotorbike ? '2-tire pair' : 'set of 4'}
                    </div>
                    {opt.tier !== 'Standard OEM' && priceDelta !== 0 && (
                      <div
                        className={`text-[11px] font-semibold whitespace-nowrap ${
                          priceDelta > 0
                            ? 'text-[#C93B2B] dark:text-[#EF5340]'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {priceDelta > 0 ? '+' : '-'}
                        {formatZar(Math.abs(priceDelta))} vs OEM
                      </div>
                    )}
                  </td>

                  <td className="py-3 pl-2 align-top text-right no-print">
                    <button
                      type="button"
                      data-testid={prefix(`select-tyre-calc-${opt.id}`)}
                      onClick={() => onSelectTyreOption(opt.id)}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'bg-[#C93B2B] text-white border-[#C93B2B] dark:bg-[#EF5340] dark:border-[#EF5340]'
                          : 'bg-white dark:bg-[#0E121A] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {isSelected ? 'Active' : 'Use in Calc'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
