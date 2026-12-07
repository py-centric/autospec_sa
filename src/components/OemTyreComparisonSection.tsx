import { useMemo, useState } from 'react';
import { CheckCircle2, Disc, Gauge } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar } from '../utils/calculations';
import {
  buildOemTyreComparisonSuite,
  OemTyreFilterMode,
} from '../utils/oemTyreAndMarketTrend';
import {
  estimateOemTyreLifecycle,
  TYRE_DRIVING_STYLE_PRESETS,
  TyreDrivingStyleId,
} from '../utils/tyreFuelAndServiceTracker';

interface OemTyreComparisonSectionProps {
  vehicle: VehicleListing;
  baseTrimIdx?: number;
  onChangeTrimIdx?: (idx: number) => void;
  selectedTyreOptionId?: string | null;
  onSelectTyreOptionId?: (optionId: string | null) => void;
  defaultAnnualKm?: number;
}

const DRIVING_STYLE_ORDER: TyreDrivingStyleId[] = [
  'city-heavy',
  'mixed-commute',
  'highway-cruising',
  'spirited-fast-road',
];

const ANNUAL_KM_QUICK_PRESETS = [10000, 15000, 25000, 35000];

export function OemTyreComparisonSection({
  vehicle,
  baseTrimIdx = 0,
  onChangeTrimIdx,
  selectedTyreOptionId,
  onSelectTyreOptionId,
  defaultAnnualKm = 15000,
}: OemTyreComparisonSectionProps) {
  const [filterMode, setFilterMode] = useState<OemTyreFilterMode>('all-oem');
  const [localTrimIdx, setLocalTrimIdx] = useState<number>(0);
  const [lifecycleAnnualKm, setLifecycleAnnualKm] = useState<number>(() =>
    Math.max(3000, Math.min(80000, Math.round(defaultAnnualKm || 15000)))
  );
  const [drivingStyleId, setDrivingStyleId] =
    useState<TyreDrivingStyleId>('mixed-commute');
  const [usableTreadPct, setUsableTreadPct] = useState<number>(100);

  const safeTrimIdx =
    onChangeTrimIdx !== undefined
      ? Math.min(Math.max(0, baseTrimIdx), Math.max(0, vehicle.trims.length - 1))
      : Math.min(Math.max(0, localTrimIdx), Math.max(0, vehicle.trims.length - 1));

  const activeTrim = vehicle.trims[safeTrimIdx] ?? vehicle.trims[0];

  const suite = useMemo(
    () => buildOemTyreComparisonSuite(vehicle, activeTrim?.id),
    [vehicle, activeTrim?.id]
  );

  const visibleEntries = useMemo(() => {
    if (filterMode === 'standard-only') {
      return suite.entries.filter((e) => e.isStandardFitment);
    }
    return suite.entries;
  }, [filterMode, suite.entries]);

  const lifecycleByTyreId = useMemo(() => {
    const map: Record<string, ReturnType<typeof estimateOemTyreLifecycle>> = {};
    for (const entry of suite.entries) {
      map[entry.id] = estimateOemTyreLifecycle(entry, {
        annualMileageKm: lifecycleAnnualKm,
        drivingStyleId,
        usableTreadRemainingPct: usableTreadPct,
      });
    }
    return map;
  }, [suite.entries, lifecycleAnnualKm, drivingStyleId, usableTreadPct]);

  const activeDrivingPreset = TYRE_DRIVING_STYLE_PRESETS[drivingStyleId];

  const highlightedEntry = useMemo(() => {
    if (selectedTyreOptionId) {
      const matched = suite.entries.find(
        (e) => e.linkedTrimOptionId === selectedTyreOptionId
      );
      if (matched) return matched;
    }
    return (
      suite.entries.find((e) => e.isStandardFitment) ?? suite.entries[0] ?? null
    );
  }, [selectedTyreOptionId, suite.entries]);

  const highlightedEstimate = highlightedEntry
    ? lifecycleByTyreId[highlightedEntry.id]
    : null;

  const maxUtqg = useMemo(
    () => Math.max(400, ...suite.entries.map((e) => e.treadWearIndexUtqg)),
    [suite.entries]
  );

  const findEntryLabel = (id: string) => {
    const match = suite.entries.find((e) => e.id === id);
    return match ? `${match.brand} ${match.model}` : ' - ';
  };

  const handleTrimChange = (idx: number) => {
    if (onChangeTrimIdx) {
      onChangeTrimIdx(idx);
    } else {
      setLocalTrimIdx(idx);
    }
  };

  return (
    <section
      data-testid="oem-tyre-comparison-section"
      aria-labelledby={`oem-tyre-heading-${vehicle.id}`}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-4 sm:p-6 space-y-5"
    >
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{suite.setupTypeLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {suite.standardFitmentCount} Standard Factory Fitments
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {suite.entries.length} Total OEM Homologations
            </span>
          </div>

          <h3
            id={`oem-tyre-heading-${vehicle.id}`}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
          >
            <Disc
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
              aria-hidden="true"
            />
            <span>OEM Tyre Comparison &amp; Tyre Lifecycle Tracker</span>
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            Side-by-side comparison of factory-homologated tyre models for {vehicle.brand}{' '}
            {vehicle.model} ({suite.activeTrimName}) across dry grip, wet braking grip, UTQG tread wear index, pass-by noise (dB), rolling-resistance fuel efficiency, and estimated remaining tyre life in months.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3 w-full sm:w-auto">
          {vehicle.trims.length > 1 && (
            <div className="flex flex-col gap-1 min-w-[180px] flex-1 sm:flex-none">
              <label
                htmlFor={`oem-tyre-trim-select-${vehicle.id}`}
                className="text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Trim Wheel / Tyre Spec
              </label>
              <select
                id={`oem-tyre-trim-select-${vehicle.id}`}
                data-testid="oem-tyre-trim-select"
                value={safeTrimIdx}
                onChange={(e) => handleTrimChange(Number(e.target.value))}
                className="w-full min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              >
                {vehicle.trims.map((trim, idx) => (
                  <option key={trim.id} value={idx}>
                    {trim.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Fitment Tier Segmented Filter */}
          <div
            role="group"
            aria-label="Filter OEM tyre models"
            className="inline-flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A]"
          >
            <button
              type="button"
              data-testid="oem-tyre-filter-all-oem"
              aria-pressed={filterMode === 'all-oem'}
              onClick={() => setFilterMode('all-oem')}
              className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filterMode === 'all-oem'
                  ? 'bg-white dark:bg-[#1A2130] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All OEM ({suite.entries.length})
            </button>
            <button
              type="button"
              data-testid="oem-tyre-filter-standard-only"
              aria-pressed={filterMode === 'standard-only'}
              onClick={() => setFilterMode('standard-only')}
              className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filterMode === 'standard-only'
                  ? 'bg-white dark:bg-[#1A2130] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Standard Fitment ({suite.standardFitmentCount})
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Tyre Lifecycle Tracker Control Strip */}
      <div
        data-testid="tyre-lifecycle-tracker"
        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E121A] p-4 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-0.5">
            <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
              <span>Tyre Lifecycle Tracker</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Estimate remaining tyre life in months from your annual South African mileage, driving style (city vs. highway), and current usable tread depth.
            </p>
          </div>

          {highlightedEstimate && (
            <div className="text-left sm:text-right">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Active OEM Set ({highlightedEstimate.tyreLabel})
              </div>
              <div
                data-testid="tyre-lifecycle-active-summary"
                className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums"
              >
                {highlightedEstimate.remainingMonths.toFixed(1)} months left
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                  · Est. replace {highlightedEstimate.projectedReplacementMonthLabel}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* Annual Mileage Input + Presets */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label
                htmlFor={`tyre-lifecycle-annual-km-${vehicle.id}`}
                className="font-semibold text-slate-700 dark:text-slate-200"
              >
                Annual Mileage
              </label>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {lifecycleAnnualKm.toLocaleString()} km/yr
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id={`tyre-lifecycle-annual-km-${vehicle.id}`}
                data-testid="tyre-lifecycle-annual-km-input"
                type="number"
                min={3000}
                max={80000}
                step={1000}
                value={lifecycleAnnualKm}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val)) {
                    setLifecycleAnnualKm(Math.max(3000, Math.min(80000, val)));
                  }
                }}
                className="w-28 min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white tabular-nums"
              />
              <input
                aria-label="Annual mileage slider for tyre lifecycle"
                type="range"
                min={3000}
                max={60000}
                step={1000}
                value={Math.min(60000, lifecycleAnnualKm)}
                onChange={(e) => setLifecycleAnnualKm(Number(e.target.value))}
                className="flex-1 accent-[#C93B2B] cursor-pointer"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {ANNUAL_KM_QUICK_PRESETS.map((presetKm) => (
                <button
                  key={presetKm}
                  type="button"
                  onClick={() => setLifecycleAnnualKm(presetKm)}
                  className={`px-2 py-1 text-[11px] font-mono rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    lifecycleAnnualKm === presetKm
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-600 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  {(presetKm / 1000).toFixed(0)}k km
                </button>
              ))}
            </div>
          </div>

          {/* Driving Style Segmented Selector (City vs. Highway) */}
          <div className="lg:col-span-5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Driving Style (City vs. Highway)
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {activeDrivingPreset.shortSplitLabel} ({Math.round(activeDrivingPreset.wearLifeMultiplier * 100)}% wear life)
              </span>
            </div>
            <div
              role="group"
              aria-label="Tyre lifecycle driving style"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
            >
              {DRIVING_STYLE_ORDER.map((styleId) => {
                const preset = TYRE_DRIVING_STYLE_PRESETS[styleId];
                const isSelected = drivingStyleId === styleId;
                return (
                  <button
                    key={styleId}
                    type="button"
                    data-testid={`tyre-style-${styleId}`}
                    aria-pressed={isSelected}
                    onClick={() => setDrivingStyleId(styleId)}
                    className={`min-h-[40px] px-2 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center ${
                      isSelected
                        ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Usable Tread Remaining */}
          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label
                htmlFor={`tyre-tread-remaining-${vehicle.id}`}
                className="font-semibold text-slate-700 dark:text-slate-200"
              >
                Usable Tread Left
              </label>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {usableTreadPct}% {usableTreadPct === 100 ? '(New Set)' : ''}
              </span>
            </div>
            <input
              id={`tyre-tread-remaining-${vehicle.id}`}
              data-testid="tyre-lifecycle-tread-slider"
              type="range"
              min={15}
              max={100}
              step={5}
              value={usableTreadPct}
              onChange={(e) => setUsableTreadPct(Number(e.target.value))}
              className="w-full accent-[#C93B2B] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>15% (Near 1.6mm)</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-600 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800 pt-2.5">
          {activeDrivingPreset.wearExplanation}
        </p>
      </div>

      {/* 5-Axis Category Leaders Summary Strip */}
      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 pb-4 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Best Dry Grip</dt>
          <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {findEntryLabel(suite.leaders.bestDryGripId)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Best Wet Grip</dt>
          <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {findEntryLabel(suite.leaders.bestWetGripId)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Highest Tread Wear</dt>
          <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {findEntryLabel(suite.leaders.highestTreadWearId)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Quietest Rolling Noise</dt>
          <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {findEntryLabel(suite.leaders.quietestNoiseId)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Best Fuel Efficiency</dt>
          <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {findEntryLabel(suite.leaders.bestFuelEfficiencyId)}
          </dd>
        </div>
      </dl>

      {/* High-Density OEM Tyre Comparison Table (horizontally scrollable on mobile) */}
      <div className="space-y-1.5">
        <div className="sm:hidden text-[11px] text-slate-500 dark:text-slate-400">
          Swipe horizontally to view all grip, wear, noise, and lifecycle columns.
        </div>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
          <table
            data-testid="oem-tyre-comparison-table"
            className="w-full text-xs text-left border-collapse"
          >
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3 font-semibold min-w-[220px]">
                  OEM Tyre Model &amp; Homologation
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap min-w-[110px]">
                  Dry Grip
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap min-w-[110px]">
                  Wet Grip
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap min-w-[130px]">
                  Tread Wear Index
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap min-w-[155px]">
                  Est. Life Left (Months)
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap min-w-[115px]">
                  Noise Level
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap min-w-[140px]">
                  Fuel Efficiency
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  {suite.isMotorbike ? 'SA Pair (ZAR)' : 'SA Set of 4'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleEntries.map((entry) => {
                const isSelectedInModal =
                  entry.linkedTrimOptionId !== null &&
                  (selectedTyreOptionId
                    ? selectedTyreOptionId === entry.linkedTrimOptionId
                    : entry.isStandardFitment &&
                      suite.entries[0]?.id === entry.id);

                const isBestDry = suite.leaders.bestDryGripId === entry.id;
                const isBestWet = suite.leaders.bestWetGripId === entry.id;
                const isBestWear = suite.leaders.highestTreadWearId === entry.id;
                const isQuietest = suite.leaders.quietestNoiseId === entry.id;
                const isBestFuel = suite.leaders.bestFuelEfficiencyId === entry.id;
                const lifecycle = lifecycleByTyreId[entry.id];

                return (
                  <tr
                    key={entry.id}
                    data-testid={`oem-tyre-row-${entry.id}`}
                    className={`align-top transition-colors ${
                      isSelectedInModal
                        ? 'bg-slate-50/90 dark:bg-slate-800/35'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                    }`}
                  >
                    {/* Column 1: Tyre Name, Homologation & Size */}
                    <td className="py-3 px-3 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {entry.brand} {entry.model}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{entry.oemHomologationCode}</span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {entry.isStandardFitment
                            ? 'Standard Fitment'
                            : 'Optional OEM Pack'}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 tabular-nums">
                        {entry.sizeLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {entry.saFitmentNote}
                      </div>
                      {onSelectTyreOptionId && entry.linkedTrimOptionId && (
                        <div className="pt-1">
                          {isSelectedInModal ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Active in Ownership Cost</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onSelectTyreOptionId(entry.linkedTrimOptionId)
                              }
                              className="text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer whitespace-nowrap"
                            >
                              Apply to Spec &amp; TCO
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Column 2: Dry Grip */}
                    <td className="py-3 px-3 text-right space-y-1">
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        {entry.dryGripScore.toFixed(1)} / 10
                      </div>
                      <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-sm bg-[#C93B2B] dark:bg-[#EF5340]"
                          style={{ width: `${entry.dryGripScore * 10}%` }}
                        />
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        100-0: {entry.dryBraking100To0M} m
                        {isBestDry ? ' · Leader' : ''}
                      </div>
                    </td>

                    {/* Column 3: Wet Grip */}
                    <td className="py-3 px-3 text-right space-y-1">
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        {entry.wetGripScore.toFixed(1)} / 10
                      </div>
                      <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-sm bg-sky-600 dark:bg-sky-500"
                          style={{ width: `${entry.wetGripScore * 10}%` }}
                        />
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        EU Wet {entry.euWetGripGrade}
                        {isBestWet ? ' · Leader' : ''}
                      </div>
                    </td>

                    {/* Column 4: Tread Wear Index */}
                    <td className="py-3 px-3 text-right space-y-1">
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        {entry.treadWearGradeLabel}
                      </div>
                      <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-sm bg-slate-600 dark:bg-slate-400"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(15, Math.round((entry.treadWearIndexUtqg / maxUtqg) * 100))
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        ~{entry.expectedLifeKm.toLocaleString()} km
                        {isBestWear ? ' · Longest' : ''}
                      </div>
                    </td>

                    {/* Column 5: Remaining Tyre Lifecycle (Months) */}
                    <td
                      data-testid={`tyre-lifecycle-months-${entry.id}`}
                      className="py-3 px-3 text-right space-y-1"
                    >
                      <div
                        className={`font-mono font-bold tabular-nums ${
                          lifecycle.urgency === 'replace-soon'
                            ? 'text-[#C93B2B] dark:text-[#EF5340]'
                            : lifecycle.urgency === 'plan-ahead'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {lifecycle.remainingMonths.toFixed(1)} mos
                      </div>
                      <div className="font-mono text-[11px] text-slate-700 dark:text-slate-200 tabular-nums">
                        {lifecycle.remainingKm.toLocaleString()} km left
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Due {lifecycle.projectedReplacementMonthLabel} · {formatZar(lifecycle.monthlyReplacementReserveZar)}/mo
                      </div>
                    </td>

                    {/* Column 6: Noise Levels */}
                    <td className="py-3 px-3 text-right space-y-1">
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        {entry.passByNoiseDb} dB
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {entry.noiseClassLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.hasAcousticFoam
                          ? 'Foam Insert'
                          : isQuietest
                          ? 'Quietest in Set'
                          : 'ECE R117 Pass-By'}
                      </div>
                    </td>

                    {/* Column 7: Fuel Efficiency / Rolling Resistance */}
                    <td className="py-3 px-3 text-right space-y-1">
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        EU Class {entry.fuelEfficiencyClass} ({entry.fuelEfficiencyScore.toFixed(1)}/10)
                      </div>
                      <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-sm bg-emerald-600 dark:bg-emerald-500"
                          style={{ width: `${entry.fuelEfficiencyScore * 10}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.fuelImpactNote}
                        {isBestFuel ? ' · Eco Best' : ''}
                      </div>
                    </td>

                    {/* Column 8: SA Replacement Price */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      <div>{formatZar(entry.replacementSetZar)}</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        R {Math.round((entry.replacementSetZar / Math.max(1000, lifecycle.adjustedFullSetLifeKm)) * 1000)}/1k km
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
