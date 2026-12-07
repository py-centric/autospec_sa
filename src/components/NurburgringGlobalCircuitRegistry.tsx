import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Compass,
  Flag,
  Gauge,
  Globe,
  History,
  Layers,
  MapPin,
  Mountain,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  CircuitContinentRegion,
  CircuitMaintenanceFilter,
  CircuitTrackMaintenance,
  filterGlobalCircuitRegistry,
  getOtherTrackTimesByVehicleId,
} from '../data/saOtherTrackTimes';
import { LapSourceFilter } from '../data/saNurburgringHistory';
import { getCircuitVisualReference } from '../data/saCircuitVisualLibrary';

interface NurburgringGlobalCircuitRegistryProps {
  vehicleId: string;
  vehicleLabel: string;
  lapSourceFilter: LapSourceFilter;
}

const CONTINENT_OPTIONS: Array<{
  id: 'All' | CircuitContinentRegion;
  label: string;
  slug: string;
}> = [
  { id: 'All', label: 'All Regions', slug: 'all' },
  { id: 'North America', label: 'North America', slug: 'north-america' },
  { id: 'Europe', label: 'Europe', slug: 'europe' },
  { id: 'Australia', label: 'Australia (Bathurst)', slug: 'australia' },
  { id: 'South Africa', label: 'South Africa', slug: 'south-africa' },
];

const MAINTENANCE_FILTER_OPTIONS: Array<{
  id: CircuitMaintenanceFilter;
  label: string;
}> = [
  { id: 'all', label: 'All Track Conditions' },
  { id: 'resurfaced', label: 'Resurfaced Only' },
  { id: 'legacy', label: 'Legacy Only' },
];

export function NurburgringGlobalCircuitRegistry({
  vehicleId,
  vehicleLabel,
  lapSourceFilter,
}: NurburgringGlobalCircuitRegistryProps) {
  const [continentFilter, setContinentFilter] = useState<'All' | CircuitContinentRegion>('All');
  const [maintenanceFilter, setMaintenanceFilter] = useState<CircuitMaintenanceFilter>('all');
  const [maintenanceOverrides, setMaintenanceOverrides] = useState<
    Record<string, CircuitTrackMaintenance>
  >({});

  useEffect(() => {
    setContinentFilter('All');
    setMaintenanceFilter('all');
  }, [vehicleId]);

  const allRecords = useMemo(
    () => getOtherTrackTimesByVehicleId(vehicleId),
    [vehicleId]
  );

  const regionAndSourceRecords = useMemo(
    () =>
      filterGlobalCircuitRegistry(
        allRecords,
        continentFilter,
        lapSourceFilter,
        'all',
        maintenanceOverrides
      ),
    [allRecords, continentFilter, lapSourceFilter, maintenanceOverrides]
  );

  const visibleRecords = useMemo(
    () =>
      filterGlobalCircuitRegistry(
        allRecords,
        continentFilter,
        lapSourceFilter,
        maintenanceFilter,
        maintenanceOverrides
      ),
    [allRecords, continentFilter, lapSourceFilter, maintenanceFilter, maintenanceOverrides]
  );

  const resurfacedCount = useMemo(
    () =>
      regionAndSourceRecords.filter((r) => r.trackMaintenance === 'resurfaced').length,
    [regionAndSourceRecords]
  );

  const legacyCount = useMemo(
    () => regionAndSourceRecords.filter((r) => r.trackMaintenance === 'legacy').length,
    [regionAndSourceRecords]
  );

  const fastestAvgSpeedRecord = useMemo(() => {
    if (allRecords.length === 0) return null;
    return [...allRecords].sort((a, b) => b.avgSpeedKmh - a.avgSpeedKmh)[0];
  }, [allRecords]);

  const internationalCount = useMemo(
    () => allRecords.filter((r) => r.region === 'International').length,
    [allRecords]
  );

  const southAfricaCount = useMemo(
    () => allRecords.filter((r) => r.region === 'South Africa').length,
    [allRecords]
  );

  const availableContinents = useMemo(() => {
    const counts = new Map<string, number>();
    for (const rec of allRecords) {
      counts.set(rec.continent, (counts.get(rec.continent) ?? 0) + 1);
    }
    return counts;
  }, [allRecords]);

  const handleTagMaintenance = (
    recordId: string,
    targetMaintenance: CircuitTrackMaintenance
  ) => {
    setMaintenanceOverrides((prev) => ({
      ...prev,
      [recordId]: targetMaintenance,
    }));
  };

  return (
    <div
      data-testid="nurb-global-circuit-registry"
      className="space-y-4"
    >
      {/* Registry Header & Summary KPIs */}
      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>Global Circuit Registry - {vehicleLabel}</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Verified international & South African benchmark lap times beyond the Nordschleife - with interactive Track Maintenance tagging (Resurfaced vs. Legacy tarmac).
            </p>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white tabular-nums">
            {visibleRecords.length} of {allRecords.length} Circuits Shown
          </span>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Registered Circuits
            </div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {allRecords.length} Tracks
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {internationalCount} International · {southAfricaCount} ZA
            </div>
          </div>

          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Highest Avg Lap Speed
            </div>
            <div className="font-mono text-lg font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5">
              {fastestAvgSpeedRecord ? `${fastestAvgSpeedRecord.avgSpeedKmh} km/h` : ' - '}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {fastestAvgSpeedRecord ? fastestAvgSpeedRecord.circuitName : 'No data'}
            </div>
          </div>

          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Track Surface Breakdown
            </div>
            <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-1">
              {resurfacedCount} Resurfaced · {legacyCount} Legacy
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              Tag any record in the table below
            </div>
          </div>

          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Active Lap Source Filter
            </div>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">
              {lapSourceFilter === 'all'
                ? 'All Verified Timings'
                : lapSourceFilter === 'official-manufacturer'
                ? 'Official Manufacturer Only'
                : 'Independent / Media Only'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Synced with Nürburgring bar
            </div>
          </div>
        </div>

        {/* Continent / Region Filter Controls */}
        <div
          role="group"
          aria-label="Filter Global Circuit Registry by region"
          className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800"
        >
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
            Circuit Region:
          </span>
          {CONTINENT_OPTIONS.map((opt) => {
            const count =
              opt.id === 'All'
                ? allRecords.length
                : availableContinents.get(opt.id) ?? 0;
            if (opt.id !== 'All' && count === 0) return null;
            const active = continentFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`circuit-registry-filter-${opt.slug}`}
                aria-pressed={active}
                onClick={() => setContinentFilter(opt.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-slate-50 dark:bg-[#0E121A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {opt.id === 'South Africa' ? (
                  <MapPin className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Globe className="w-3 h-3" aria-hidden="true" />
                )}
                <span>
                  {opt.label} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Track Maintenance Filter Controls (All vs Resurfaced vs Legacy) */}
        <div
          role="group"
          aria-label="Filter Global Circuit Registry by track maintenance"
          className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
              Track Maintenance:
            </span>
            {MAINTENANCE_FILTER_OPTIONS.map((opt) => {
              const count =
                opt.id === 'all'
                  ? regionAndSourceRecords.length
                  : opt.id === 'resurfaced'
                  ? resurfacedCount
                  : legacyCount;
              const active = maintenanceFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`circuit-maint-filter-${opt.id}`}
                  aria-pressed={active}
                  onClick={() => setMaintenanceFilter(opt.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? opt.id === 'resurfaced'
                        ? 'bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-500'
                        : opt.id === 'legacy'
                        ? 'bg-amber-700 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-500'
                        : 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-[#0E121A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  {opt.id === 'resurfaced' ? (
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                  ) : opt.id === 'legacy' ? (
                    <History className="w-3 h-3" aria-hidden="true" />
                  ) : null}
                  <span>
                    {opt.label} ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {Object.keys(maintenanceOverrides).length > 0 && (
            <button
              type="button"
              onClick={() => setMaintenanceOverrides({})}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#C93B2B] dark:hover:text-[#EF5340] underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Reset Custom Maintenance Tags ({Object.keys(maintenanceOverrides).length})
            </button>
          )}
        </div>
      </div>

      {/* Circuit Registry Semantic Table with Track Maintenance Column & Tagging */}
      {visibleRecords.length === 0 ? (
        <div
          data-testid="circuit-registry-empty"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-6 text-center space-y-2"
        >
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            No recorded circuit laps match the active region, lap source & track maintenance filter combination.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {continentFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setContinentFilter('All')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Show All Circuit Regions
              </button>
            )}
            {maintenanceFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setMaintenanceFilter('all')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Show Both Resurfaced & Legacy Laps
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table
              data-testid="circuit-registry-table"
              className="w-full text-left border-collapse min-w-[860px]"
            >
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <th scope="col" className="py-2.5 px-3.5">
                    Circuit & Elevation
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 text-right">
                    Lap Time & Avg Speed
                  </th>
                  <th scope="col" className="py-2.5 px-3.5">
                    Track Maintenance
                  </th>
                  <th scope="col" className="py-2.5 px-3.5">
                    Driver & Verification
                  </th>
                  <th scope="col" className="py-2.5 px-3.5">
                    Tyres & Fuel
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {visibleRecords.map((rec) => {
                  const isOfficial = rec.sourceType === 'Official Manufacturer';
                  const circuitVisual = getCircuitVisualReference(rec.circuitName);
                  const isResurfaced = rec.trackMaintenance === 'resurfaced';
                  const hasCustomTag = maintenanceOverrides[rec.id] !== undefined;

                  return (
                    <tr
                      key={rec.id}
                      data-testid="circuit-registry-card"
                      data-circuit-continent={rec.continent}
                      data-track-maintenance={rec.trackMaintenance}
                      className="align-top transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-900/40"
                    >
                      {/* 1. Circuit & Elevation */}
                      <td className="py-3 px-3.5 max-w-[230px]">
                        <div className="flex items-start gap-1.5">
                          <Flag
                            className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-slate-900 dark:text-white leading-snug">
                              {rec.circuitName}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {rec.country} · {rec.continent} · {rec.circuitType}
                            </div>
                            <div className="inline-flex items-center gap-1 mt-1 font-mono text-[10.5px] text-amber-800 dark:text-amber-300 tabular-nums">
                              <Mountain className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>
                                Δ {circuitVisual.elevationDeltaM}m ({circuitVisual.maxGradientPct}% slope)
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Lap Time & Avg Speed */}
                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <div className="font-mono text-base font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums inline-flex items-center justify-end gap-1">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{rec.lapTime}</span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                          {rec.avgSpeedKmh} km/h avg · {rec.trackLengthKm} km
                        </div>
                        {rec.circuitProductionBenchmark && (
                          <div className="inline-flex items-center justify-end gap-1 mt-1 font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                            <Trophy className="w-3 h-3 text-amber-500 shrink-0" aria-hidden="true" />
                            <span>Ref: {rec.circuitProductionBenchmark}</span>
                          </div>
                        )}
                      </td>

                      {/* 3. Track Maintenance (Status + Interactive Tagging) */}
                      <td className="py-3 px-3.5 min-w-[215px] max-w-[260px]">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              data-testid={`circuit-maint-status-${rec.id}`}
                              className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                                isResurfaced
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {isResurfaced ? (
                                <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                              ) : (
                                <History className="w-3 h-3 shrink-0" aria-hidden="true" />
                              )}
                              <span>
                                {isResurfaced ? 'Resurfaced' : 'Legacy'}
                                {hasCustomTag ? ' (Tagged)' : ''}
                              </span>
                            </span>
                          </div>

                          <div
                            role="group"
                            aria-label={`Tag track maintenance for ${rec.circuitName}`}
                            className="inline-flex items-center rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] p-0.5 gap-0.5"
                          >
                            <button
                              type="button"
                              data-testid={`tag-maint-resurfaced-${rec.id}`}
                              aria-pressed={isResurfaced}
                              aria-label={`Tag ${rec.circuitName} lap as Resurfaced`}
                              onClick={() => handleTagMaintenance(rec.id, 'resurfaced')}
                              className={`px-2 py-0.5 rounded text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                isResurfaced
                                  ? 'bg-emerald-700 dark:bg-emerald-600 text-white'
                                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              Resurfaced
                            </button>
                            <button
                              type="button"
                              data-testid={`tag-maint-legacy-${rec.id}`}
                              aria-pressed={!isResurfaced}
                              aria-label={`Tag ${rec.circuitName} lap as Legacy`}
                              onClick={() => handleTagMaintenance(rec.id, 'legacy')}
                              className={`px-2 py-0.5 rounded text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                !isResurfaced
                                  ? 'bg-amber-700 dark:bg-amber-600 text-white'
                                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              Legacy
                            </button>
                          </div>

                          <p className="text-[10.5px] leading-snug text-slate-500 dark:text-slate-400">
                            {rec.trackMaintenanceNote}
                          </p>
                        </div>
                      </td>

                      {/* 4. Driver & Verification */}
                      <td className="py-3 px-3.5 max-w-[200px]">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {rec.driver}{' '}
                          <span className="font-mono font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                            ({rec.year})
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1 mt-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          {isOfficial ? (
                            <ShieldCheck
                              className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Newspaper
                              className="w-3 h-3 text-slate-500 dark:text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>{rec.sourceType}</span>
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {rec.sourceName}
                        </div>
                      </td>

                      {/* 5. Tyres & Fuel */}
                      <td className="py-3 px-3.5 max-w-[220px]">
                        <div className="flex items-start gap-1 text-[11px] text-slate-700 dark:text-slate-200">
                          <Gauge
                            className="w-3 h-3 shrink-0 text-slate-500 dark:text-slate-400 mt-0.5"
                            aria-hidden="true"
                          />
                          <div>
                            <span className="font-semibold">{rec.tyreCategory}:</span>{' '}
                            <span className="text-slate-600 dark:text-slate-300">
                              {rec.tyreOrNote}
                            </span>
                          </div>
                        </div>
                        <div
                          data-testid={`circuit-fuel-octane-${rec.id}`}
                          className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums"
                        >
                          {rec.fuelUsed} · {rec.octaneRatingRon}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
