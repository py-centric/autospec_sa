import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CircleSlash,
  Info,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { SA_VEHICLES } from '../data/saVehicles';
import { VehicleListing } from '../types/vehicle';
import { evaluateVehicleSafetyAndOccupancy } from '../utils/safetyAndCabinSizeComparison';

interface VehicleSafetyAndOccupancyPanelProps {
  vehicle: VehicleListing;
  allVehicles?: VehicleListing[];
  baseTrimIdx?: number;
  onChangeTrimIdx?: (idx: number) => void;
  testIdPrefix?: string;
}

export function VehicleSafetyAndOccupancyPanel({
  vehicle,
  allVehicles,
  baseTrimIdx = 0,
  onChangeTrimIdx,
  testIdPrefix = 'vehicle-safety',
}: VehicleSafetyAndOccupancyPanelProps) {
  const [localTrimIdx, setLocalTrimIdx] = useState<number>(0);
  const [comparisonTargetKey, setComparisonTargetKey] = useState<string>('class-average');

  const safeTrimIdx =
    onChangeTrimIdx !== undefined
      ? Math.min(Math.max(0, baseTrimIdx), Math.max(0, vehicle.trims.length - 1))
      : Math.min(Math.max(0, localTrimIdx), Math.max(0, vehicle.trims.length - 1));

  const activeTrim = vehicle.trims[safeTrimIdx] ?? vehicle.trims[0];

  const rivalOptions = useMemo(() => {
    const pool = allVehicles && allVehicles.length > 0 ? allVehicles : SA_VEHICLES;
    return pool.filter((v) => v.id !== vehicle.id);
  }, [allVehicles, vehicle.id]);

  const selectedRival = useMemo(() => {
    if (comparisonTargetKey === 'class-average') return null;
    return rivalOptions.find((v) => v.id === comparisonTargetKey) ?? null;
  }, [comparisonTargetKey, rivalOptions]);

  const evaluation = useMemo(
    () =>
      evaluateVehicleSafetyAndOccupancy(
        vehicle,
        activeTrim?.id,
        selectedRival
      ),
    [vehicle, activeTrim?.id, selectedRival]
  );

  const handleTrimSelect = (nextIdx: number) => {
    if (onChangeTrimIdx) {
      onChangeTrimIdx(nextIdx);
    } else {
      setLocalTrimIdx(nextIdx);
    }
  };

  const standingToneClass =
    evaluation.overallSafetyStanding === 'Class-Leading Safety Suite' ||
    evaluation.overallSafetyStanding === 'Above Class Average'
      ? 'text-emerald-700 dark:text-emerald-400'
      : evaluation.overallSafetyStanding ===
        'Below Class Average - Check Trim/Options'
      ? 'text-amber-700 dark:text-amber-400'
      : 'text-slate-700 dark:text-slate-200';

  return (
    <section
      data-testid={`${testIdPrefix}-section`}
      aria-labelledby={`${testIdPrefix}-heading-${vehicle.id}`}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-6"
    >
      {/* Top Header: Unboxed Metadata + Title + Trim & Benchmark Selectors */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{evaluation.ratingAgency}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Tested {evaluation.testYear}</span>
            <span aria-hidden="true">·</span>
            <span>{evaluation.zaSpecMatchStatus}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {evaluation.isMotorbike
                ? 'ECE Active Rider Safety'
                : `${evaluation.zaAirbagCount} ZA Airbags`}
            </span>
          </div>

          <h3
            id={`${testIdPrefix}-heading-${vehicle.id}`}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
          >
            <ShieldCheck
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
              aria-hidden="true"
            />
            <span>
              {evaluation.isMotorbike
                ? 'Rider Active Safety, Homologation & Electronic Assist Suite'
                : 'Safety, Occupancy Protection Ratings, Airbags & Trim ADAS'}
            </span>
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            {evaluation.overallSafetySummary}
          </p>
        </div>

        {/* Interactive Trim & Safety Comparison Selectors */}
        <div className="flex flex-wrap items-end gap-3">
          {vehicle.trims.length > 1 && (
            <div className="flex flex-col gap-1 min-w-[205px]">
              <label
                htmlFor={`${testIdPrefix}-trim-select-${vehicle.id}`}
                className="text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Active Trim (Updates ADAS Live)
              </label>
              <select
                id={`${testIdPrefix}-trim-select-${vehicle.id}`}
                data-testid={`${testIdPrefix}-trim-select`}
                value={safeTrimIdx}
                onChange={(e) => handleTrimSelect(Number(e.target.value))}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              >
                {vehicle.trims.map((trim, idx) => (
                  <option key={trim.id} value={idx}>
                    {trim.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1 min-w-[225px]">
            <label
              htmlFor={`${testIdPrefix}-benchmark-select-${vehicle.id}`}
              className="text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Compare Safety Against
            </label>
            <select
              id={`${testIdPrefix}-benchmark-select-${vehicle.id}`}
              data-testid={`${testIdPrefix}-benchmark-select`}
              value={selectedRival ? selectedRival.id : 'class-average'}
              onChange={(e) => setComparisonTargetKey(e.target.value)}
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
            >
              <option value="class-average">
                {vehicle.bodyStyle} Class Average (Default)
              </option>
              <optgroup label="Compare Head-to-Head vs SA Rival">
                {rivalOptions.map((rival) => (
                  <option key={rival.id} value={rival.id}>
                    {rival.year} {rival.brand} {rival.model} ({rival.bodyStyle})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* Headline KPI Strip + Comparative Visual Indicator */}
      <div
        data-testid={`${testIdPrefix}-comparative-indicator`}
        className="space-y-4"
      >
        {/* Top Summary Row: NCAP Stars, ZA Spec Standing & Comparative Verdict */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pb-4 border-b border-slate-200 dark:border-slate-800">
          {/* NCAP Star Rating Display */}
          <div className="md:col-span-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {evaluation.isMotorbike
                ? 'Homologation Standard'
                : `NCAP Crash Rating (${evaluation.testYear})`}
            </div>
            {evaluation.isMotorbike ? (
              <div className="font-mono text-base font-bold text-slate-900 dark:text-white">
                EU ECE / Euro 5+ Certified
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div
                  className="inline-flex items-center gap-0.5"
                  aria-label={`${evaluation.stars} out of 5 NCAP stars`}
                >
                  {[1, 2, 3, 4, 5].map((starIdx) => (
                    <Star
                      key={starIdx}
                      aria-hidden="true"
                      className={`w-4 h-4 ${
                        starIdx <= evaluation.stars
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span
                  data-testid={`${testIdPrefix}-ncap-stars`}
                  className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums"
                >
                  {evaluation.stars} / 5 Stars
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  (vs {evaluation.benchmarkStars.toFixed(1)} avg)
                </span>
              </div>
            )}
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {evaluation.testedRegion}
            </div>
          </div>

          {/* Airbag Count Headline */}
          <div className="md:col-span-3 space-y-1 md:border-l md:border-slate-200 md:dark:border-slate-800 md:pl-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              ZA Showroom Airbag Count
            </div>
            <div
              data-testid={`${testIdPrefix}-airbag-count`}
              className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums"
            >
              {evaluation.isMotorbike
                ? '0 Chassis · Vest Ready'
                : `${evaluation.zaAirbagCount} Airbags`}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {evaluation.isMotorbike
                ? 'Wireless D-Air / Tech-Air compatible'
                : evaluation.zaAirbagCount === evaluation.testedAirbagCount
                ? `Matches ${evaluation.testedAirbagCount} tested NCAP airbags`
                : `Tested w/ ${evaluation.testedAirbagCount} airbags (${evaluation.zaAirbagCount - evaluation.testedAirbagCount} in ZA)`}
            </div>
          </div>

          {/* Comparative Safety Standing Verdict */}
          <div className="md:col-span-5 space-y-1 md:border-l md:border-slate-200 md:dark:border-slate-800 md:pl-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Comparative Safety Standing vs {evaluation.benchmarkLabel}
            </div>
            <div
              data-testid={`${testIdPrefix}-overall-standing`}
              className={`flex items-center gap-1.5 text-sm font-bold ${standingToneClass}`}
            >
              {evaluation.overallSafetyStanding ===
              'Below Class Average - Check Trim/Options' ? (
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : evaluation.overallSafetyStanding === 'Matches Class Average' ? (
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{evaluation.overallSafetyStanding}</span>
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              Occupancy Composite{' '}
              <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                {evaluation.compositeOccupancyPct}%
              </strong>{' '}
              · Active ADAS{' '}
              <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                {evaluation.adasEquipageScorePct}%
              </strong>{' '}
              ({evaluation.standardAdasCount}/{evaluation.adasFeatures.length} Standard
              {evaluation.optionalAdasCount > 0
                ? `, ${evaluation.optionalAdasCount} Optional`
                : ''}
              )
            </div>
          </div>
        </div>

        {/* 3-Column Comparative Visual Indicator Bars (Vehicle vs Class Average / Rival Marker) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {evaluation.comparativeGauges.map((gauge) => {
            const toneClass =
              gauge.standing === 'Above Benchmark'
                ? 'text-emerald-700 dark:text-emerald-400'
                : gauge.standing === 'Below Benchmark'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-slate-600 dark:text-slate-300';

            const fillClass =
              gauge.standing === 'Above Benchmark'
                ? 'bg-emerald-600 dark:bg-emerald-500'
                : gauge.standing === 'Below Benchmark'
                ? 'bg-amber-600 dark:bg-amber-500'
                : 'bg-slate-600 dark:bg-slate-400';

            return (
              <div
                key={gauge.id}
                data-testid={`${testIdPrefix}-gauge-${gauge.id}`}
                className="space-y-1.5"
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white truncate">
                    {gauge.label}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                    {gauge.vehicleDisplayValue}
                  </span>
                </div>

                {/* Visual Comparative Bar + Vertical Class Benchmark Marker */}
                <div
                  role="img"
                  aria-label={`${gauge.label}: ${gauge.vehicleDisplayValue} vs ${evaluation.benchmarkLabel} ${gauge.benchmarkDisplayValue} (${gauge.deltaDisplayValue})`}
                  className="relative h-4 flex items-center"
                >
                  <div className="w-full h-2 rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-sm ${fillClass}`}
                      style={{ width: `${gauge.vehicleGaugePct}%` }}
                    />
                  </div>
                  {/* Benchmark Vertical Marker Tick */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-800 dark:bg-white -translate-x-1/2"
                    style={{ left: `${gauge.benchmarkGaugePct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    Benchmark: {gauge.benchmarkDisplayValue}
                  </span>
                  <span className={`font-semibold whitespace-nowrap ${toneClass}`}>
                    {gauge.deltaDisplayValue} ·{' '}
                    {gauge.standing === 'Above Benchmark'
                      ? 'Above'
                      : gauge.standing === 'Below Benchmark'
                      ? 'Below'
                      : 'Match'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Occupancy Safety Ratings Breakdown (Adult, Child, Pedestrian/VRU, Safety Assist) */}
      <div
        data-testid={`${testIdPrefix}-occupancy-ratings`}
        className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              {evaluation.isMotorbike
                ? 'Rider Active Stability & Braking Protection Pillars'
                : 'Occupancy Safety Ratings & Vulnerable Road User Breakdown'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Percentage scores across official crash-test pillars compared against {evaluation.benchmarkLabel} (vertical tick on each bar).
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            Weighted Composite:{' '}
            <strong className="text-slate-900 dark:text-white">
              {evaluation.compositeOccupancyPct}%
            </strong>{' '}
            vs {evaluation.benchmarkCompositeOccupancyPct}%
          </span>
        </div>

        <div
          className={`grid grid-cols-1 ${
            evaluation.occupancyPillars.length === 4
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : 'sm:grid-cols-3'
          } gap-5`}
        >
          {evaluation.occupancyPillars.map((pillar) => {
            const deltaColor =
              pillar.standing === 'Above Benchmark'
                ? 'text-emerald-700 dark:text-emerald-400'
                : pillar.standing === 'Below Benchmark'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-slate-600 dark:text-slate-300';

            const barColor =
              pillar.vehicleScorePct >= 85
                ? 'bg-emerald-600 dark:bg-emerald-500'
                : pillar.vehicleScorePct >= 72
                ? 'bg-sky-600 dark:bg-sky-500'
                : 'bg-amber-600 dark:bg-amber-500';

            return (
              <div
                key={pillar.id}
                data-testid={`${testIdPrefix}-pillar-${pillar.id}`}
                className="space-y-2 pb-3 sm:pb-0 border-b sm:border-b-0 border-slate-100 dark:border-slate-800/80 last:border-b-0"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {pillar.shortLabel}
                  </span>
                  <span className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {pillar.vehicleScorePct}%
                  </span>
                </div>

                {/* Pillar Visual Bar with Benchmark Marker */}
                <div
                  role="img"
                  aria-label={`${pillar.label}: ${pillar.vehicleScorePct}% vs ${evaluation.benchmarkLabel} ${pillar.benchmarkScorePct}%`}
                  className="relative h-3.5 flex items-center"
                >
                  <div className="w-full h-2 rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-sm ${barColor}`}
                      style={{ width: `${pillar.vehicleScorePct}%` }}
                    />
                  </div>
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-800 dark:bg-white -translate-x-1/2"
                    style={{ left: `${pillar.benchmarkScorePct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    Avg {pillar.benchmarkScorePct}%
                  </span>
                  <span className={`font-semibold ${deltaColor}`}>
                    {pillar.deltaPct > 0 ? '+' : ''}
                    {pillar.deltaPct}% ({pillar.standing.replace(' Benchmark', '')})
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {pillar.protocolSummary}
                </p>
              </div>
            );
          })}
        </div>

        {/* Child ISOFIX, Passenger Airbag Deactivation & Far-Side Occupancy Hardware */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">
              Child ISOFIX / i-Size Anchors
            </dt>
            <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
              {evaluation.restraintMetadata.isofixAnchorsLabel}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">
              Passenger Airbag Deactivation
            </dt>
            <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
              {evaluation.restraintMetadata.frontPassengerAirbagDeactivation}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">
              Far-Side & Lateral Protection
            </dt>
            <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
              {evaluation.restraintMetadata.farSideProtectionLabel}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">
              Seatbelt Pretensioners & Limiters
            </dt>
            <dd className="font-medium text-slate-900 dark:text-white mt-0.5">
              {evaluation.restraintMetadata.pretensionersAndLoadLimitersLabel}
            </dd>
          </div>
        </dl>
      </div>

      {/* Bottom Split: Airbag Positional Breakdown (Left 5 Cols) & Specific ADAS Features Matrix (Right 7 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-slate-200 dark:border-slate-800 pt-5">
        {/* Airbag Zones & ZA Regional Caveat */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              {evaluation.isMotorbike
                ? 'Rider Protection & Regional Homologation'
                : `Airbag Positional Breakdown (${evaluation.zaAirbagCount} ZA Airbags)`}
            </h4>
            {!evaluation.isMotorbike && (
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                Class Avg {evaluation.benchmarkAirbagCount.toFixed(1)}
              </span>
            )}
          </div>

          {evaluation.airbagPositions.length > 0 ? (
            <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                    <th className="py-2 px-3 font-semibold">Cabin Airbag Zone</th>
                    <th className="py-2 px-3 font-semibold text-right">Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {evaluation.airbagPositions.map((pos) => (
                    <tr
                      key={pos.position}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-2 px-3">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {pos.position}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {pos.coverageNote}
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                        {pos.count}×
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Open-saddle motorcycles carry 0 chassis-mounted airbags; pair with an autonomous 6-axis IMU wireless rider airbag vest (Dainese D-Air / Alpinestars Tech-Air 5/10) for thoracic and collarbone impact attenuation.
            </p>
          )}

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white">ZA Market Note:</strong>{' '}
            {evaluation.zaDifferenceSummary}
          </p>
        </div>

        {/* Specific ADAS Features Table */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Specific ADAS & Active Driver Assistance ({evaluation.activeTrimName})
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {evaluation.standardAdasCount} Standard · {evaluation.optionalAdasCount} Optional ·{' '}
                {evaluation.unavailableAdasCount} Not Available
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
              ADAS Score: {evaluation.adasEquipageScorePct}% (Avg {evaluation.benchmarkAdasScorePct}%)
            </span>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-x-auto">
            <table
              data-testid={`${testIdPrefix}-adas-features-table`}
              className="w-full text-xs text-left border-collapse"
            >
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                  <th className="py-2 px-3 font-semibold">ADAS System & Hardware</th>
                  <th className="py-2 px-3 font-semibold text-right whitespace-nowrap">
                    Trim Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {evaluation.adasFeatures.map((feat) => (
                  <tr
                    key={feat.id}
                    data-testid={`${testIdPrefix}-adas-row-${feat.id}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top"
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {feat.label}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {feat.hardwareAndProtocolNote}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Class Context: {feat.classNormLabel}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      {feat.availability === 'Standard' ? (
                        <span className="inline-flex items-center justify-end gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Standard</span>
                        </span>
                      ) : feat.availability === 'Optional' ? (
                        <span className="inline-flex items-center justify-end gap-1 font-semibold text-amber-700 dark:text-amber-400">
                          <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Optional</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-end gap-1 font-medium text-slate-500 dark:text-slate-400">
                          <CircleSlash className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Not Available</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
