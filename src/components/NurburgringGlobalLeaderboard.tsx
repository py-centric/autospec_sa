import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Filter,
  Flame,
  Trophy,
  Wrench,
} from 'lucide-react';
import {
  filterLeaderboardByCategory,
  filterLeaderboardBySource,
  formatLeaderboardDelta,
  LeaderboardCategoryFilter,
  NurburgringGlobalLeaderboard as LeaderboardData,
} from '../data/saNurburgringLeaderboard';
import { LapSourceFilter } from '../data/saNurburgringHistory';
import { VehicleListing } from '../types/vehicle';

interface NurburgringGlobalLeaderboardProps {
  leaderboard: LeaderboardData;
  lapSourceFilter?: LapSourceFilter;
  allVehicles?: VehicleListing[];
  onSelectVehicle?: (vehicle: VehicleListing) => void;
}

export function NurburgringGlobalLeaderboard({
  leaderboard,
  lapSourceFilter = 'all',
  allVehicles = [],
  onSelectVehicle,
}: NurburgringGlobalLeaderboardProps) {
  const [categoryFilter, setCategoryFilter] =
    useState<LeaderboardCategoryFilter>('all');

  const visibleEntries = useMemo(() => {
    const byCategory = filterLeaderboardByCategory(
      leaderboard.entries,
      categoryFilter
    );
    return filterLeaderboardBySource(byCategory, lapSourceFilter);
  }, [leaderboard.entries, categoryFilter, lapSourceFilter]);

  const vehicleMap = useMemo(() => {
    const map = new Map<string, VehicleListing>();
    for (const v of allVehicles) {
      map.set(v.id, v);
    }
    return map;
  }, [allVehicles]);

  const { selectedEntry, fastestEntry, fastestProductionEntry, fastestModifiedEntry } =
    leaderboard;

  return (
    <div data-testid="nurb-global-leaderboard" className="space-y-4">
      {/* Leaderboard KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          data-testid="leaderboard-selected-rank-card"
          className="bg-white dark:bg-[#131822] border border-[#C93B2B]/40 dark:border-[#EF5340]/40 rounded-md p-3"
        >
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Selected Vehicle Global Rank
          </div>
          <div
            data-testid="leaderboard-selected-rank"
            className="font-mono text-lg font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5"
          >
            {selectedEntry
              ? `#${selectedEntry.overallRank} of ${leaderboard.totalCount}`
              : 'Unranked'}
          </div>
          {selectedEntry && (
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
              {selectedEntry.category === 'production'
                ? `Production #${selectedEntry.categoryRank} of ${leaderboard.productionCount}`
                : `Modified #${selectedEntry.categoryRank} of ${leaderboard.modifiedCount}`}{' '}
              · {selectedEntry.lapTime}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Fastest Overall (Database)
          </div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {fastestEntry?.lapTime ?? ' - '}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
            {fastestEntry
              ? `${fastestEntry.brand} ${fastestEntry.model}`
              : 'No data'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Production Class Leader
          </div>
          <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
            {fastestProductionEntry?.lapTime ?? ' - '}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
            {fastestProductionEntry
              ? `${fastestProductionEntry.brand} ${fastestProductionEntry.model}`
              : 'No production entries'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Modified Build Leader
          </div>
          <div className="font-mono text-lg font-bold text-amber-700 dark:text-amber-400 tabular-nums mt-0.5">
            {fastestModifiedEntry?.lapTime ?? ' - '}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
            {fastestModifiedEntry
              ? `${fastestModifiedEntry.brand} ${fastestModifiedEntry.model}`
              : 'No modified builds'}
          </div>
        </div>
      </div>

      {/* Category Filter Bar: All vs Production vs Modified Builds */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Filter Nürburgring Global Leaderboard by build category"
          className="flex flex-wrap items-center gap-1.5"
        >
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Class:</span>
          </span>
          {(
            [
              {
                id: 'all' as const,
                label: `All Builds (${leaderboard.totalCount})`,
              },
              {
                id: 'production' as const,
                label: `Production (${leaderboard.productionCount})`,
              },
              {
                id: 'modified' as const,
                label: `Modified Builds (${leaderboard.modifiedCount})`,
              },
            ]
          ).map((tab) => {
            const isActive = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`leaderboard-filter-${tab.id}`}
                aria-pressed={isActive}
                onClick={() => setCategoryFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white'
                    : 'bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {tab.id === 'production' && (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {tab.id === 'modified' && (
                  <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Ranked fastest to slowest · Nordschleife database
        </span>
      </div>

      {/* Global Leaderboard Ranked Table */}
      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table
            data-testid="leaderboard-table"
            className="w-full text-left border-collapse text-xs"
          >
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0E121A] text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3 w-16">Rank</th>
                <th className="py-2.5 px-3">Model & Build Specification</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Category</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Output / Drive</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Best Lap</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  Delta vs Selected
                </th>
                {onSelectVehicle && (
                  <th className="py-2.5 px-3 text-right whitespace-nowrap no-print">
                    Action
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {visibleEntries.map((entry, idx) => {
                const linkedVehicle = entry.vehicleId
                  ? vehicleMap.get(entry.vehicleId)
                  : undefined;
                const displayRank =
                  categoryFilter === 'all' ? entry.overallRank : idx + 1;

                return (
                  <tr
                    key={entry.id}
                    data-testid={
                      entry.isSelectedVehicle
                        ? 'leaderboard-row-selected'
                        : `leaderboard-row-${entry.id}`
                    }
                    data-category={entry.category}
                    data-lap-source={entry.lapSourceCategory}
                    className={
                      entry.isSelectedVehicle
                        ? 'bg-[#C93B2B]/[0.07] dark:bg-[#EF5340]/[0.12]'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors'
                    }
                  >
                    {/* Rank Column */}
                    <td className="py-3 px-3 align-top">
                      <div className="flex items-center gap-1.5 font-mono font-bold tabular-nums">
                        {displayRank === 1 ? (
                          <Trophy
                            className="w-3.5 h-3.5 text-amber-500 shrink-0"
                            aria-hidden="true"
                          />
                        ) : displayRank <= 3 ? (
                          <Award
                            className="w-3.5 h-3.5 text-slate-400 shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span
                          className={
                            entry.isSelectedVehicle
                              ? 'text-[#C93B2B] dark:text-[#EF5340]'
                              : 'text-slate-900 dark:text-white'
                          }
                        >
                          #{displayRank}
                        </span>
                      </div>
                      {categoryFilter === 'all' && (
                        <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                          {entry.category === 'production' ? 'Prod' : 'Mod'} #
                          {entry.categoryRank}
                        </div>
                      )}
                    </td>

                    {/* Vehicle & Spec Column */}
                    <td className="py-3 px-3 align-top min-w-[230px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-semibold ${
                            entry.isSelectedVehicle
                              ? 'text-[#C93B2B] dark:text-[#EF5340]'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {entry.brand} {entry.model}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          ({entry.year})
                        </span>
                        {entry.isSelectedVehicle && (
                          <span className="px-1.5 py-0.5 rounded bg-[#C93B2B] dark:bg-[#EF5340] text-white text-[10px] font-bold uppercase tracking-wide">
                            Selected
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                        {entry.specLabel}
                      </div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {entry.buildHighlight}
                      </div>
                    </td>

                    {/* Category Badge Column */}
                    <td className="py-3 px-3 align-top whitespace-nowrap">
                      {entry.category === 'production' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-[10.5px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          <span>Production</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-amber-300 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10.5px] font-semibold">
                          <Flame className="w-3 h-3" aria-hidden="true" />
                          <span>Modified Build</span>
                        </span>
                      )}
                    </td>

                    {/* Output & Drivetrain Column */}
                    <td className="py-3 px-3 align-top whitespace-nowrap">
                      <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {entry.powerKw} kW
                      </div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400 max-w-[140px] truncate">
                        {entry.drivetrain}
                      </div>
                    </td>

                    {/* Best Lap Time Column */}
                    <td className="py-3 px-3 align-top text-right whitespace-nowrap">
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                        {entry.lapTime}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {entry.deltaVsFastestSec === 0
                          ? 'Record Pace'
                          : `+${entry.deltaVsFastestSec.toFixed(2)}s vs #1`}
                      </div>
                    </td>

                    {/* Delta vs Selected Column */}
                    <td className="py-3 px-3 align-top text-right whitespace-nowrap font-mono font-semibold tabular-nums">
                      {entry.isSelectedVehicle ? (
                        <span className="text-[#C93B2B] dark:text-[#EF5340]">
                          Current
                        </span>
                      ) : (
                        <span
                          className={
                            entry.deltaVsSelectedSec !== null &&
                            entry.deltaVsSelectedSec < 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-600 dark:text-slate-300'
                          }
                        >
                          {formatLeaderboardDelta(entry.deltaVsSelectedSec)}
                        </span>
                      )}
                    </td>

                    {/* Optional Inspect Action */}
                    {onSelectVehicle && (
                      <td className="py-3 px-3 align-top text-right whitespace-nowrap no-print">
                        {linkedVehicle && !entry.isSelectedVehicle ? (
                          <button
                            type="button"
                            onClick={() => onSelectVehicle(linkedVehicle)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-[#C93B2B] hover:text-[#C93B2B] dark:hover:border-[#EF5340] dark:hover:text-[#EF5340] transition-colors cursor-pointer"
                          >
                            <span>Inspect</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        ) : (
                          <span className="text-[10.5px] text-slate-400 dark:text-slate-500">
                            {entry.isSelectedVehicle ? 'Active' : 'Archive'}
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
