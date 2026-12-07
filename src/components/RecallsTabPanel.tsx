import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  CheckCircle2,
  Clock,
  Flag,
  GitBranch,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  HistoricalRecallRecord,
  HistoricalRecallsResponse,
  getHistoricalRecallsForVehicleTrim,
} from '../data/saHistoricalRecalls';
import { SharedPlatformRecall, VehicleListing } from '../types/vehicle';

interface RecallsTabPanelProps {
  vehicle: VehicleListing;
  selectedTrimId: string;
  sharedPlatformRecalls: SharedPlatformRecall[];
  highlightFocus?: boolean;
  onChangeTrimId?: (trimId: string) => void;
}

export function RecallsTabPanel({
  vehicle,
  selectedTrimId,
  sharedPlatformRecalls,
  highlightFocus = false,
  onChangeTrimId,
}: RecallsTabPanelProps) {
  const [trimFilter, setTrimFilter] = useState<string>(selectedTrimId || 'all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Resolved'>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [data, setData] = useState<HistoricalRecallsResponse | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  // Sync trim selector when vehicle or external trim changes
  useEffect(() => {
    setTrimFilter(selectedTrimId || 'all');
  }, [vehicle.id, selectedTrimId]);

  // Fetch chronological historical manufacturer recalls from /api/recalls
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchRecalls() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams({
          vehicleId: vehicle.id,
          sort: sortOrder,
        });
        if (trimFilter && trimFilter !== 'all') {
          params.set('trimId', trimFilter);
        }

        const res = await fetch(`/api/recalls?${params.toString()}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });

        if (!res.ok) {
          throw new Error(`Recall registry returned HTTP ${res.status}`);
        }

        const json = (await res.json()) as HistoricalRecallsResponse & { ok?: boolean };
        if (!active) return;
        setData(json);
        setLoading(false);
      } catch (err) {
        if (!active || (err instanceof Error && err.name === 'AbortError')) {
          return;
        }
        // Fallback to local deterministic registry if offline/static preview
        const localFallback = getHistoricalRecallsForVehicleTrim(
          vehicle.id,
          trimFilter === 'all' ? null : trimFilter,
          sortOrder
        );
        if (localFallback) {
          setData(localFallback);
          setLoading(false);
        } else {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Unable to fetch historical manufacturer recalls.'
          );
          setLoading(false);
        }
      }
    }

    fetchRecalls();
    return () => {
      active = false;
      controller.abort();
    };
  }, [vehicle.id, trimFilter, sortOrder, reloadNonce]);

  const visibleRecalls: HistoricalRecallRecord[] = (data?.recalls ?? []).filter((rec) =>
    statusFilter === 'all' ? true : rec.status === statusFilter
  );

  return (
    <div data-testid="recalls-tab-panel" className="space-y-6">
      {/* Header & Controls Bar */}
      <section
        data-testid="official-sa-recalls"
        className={`border rounded-lg p-5 space-y-4 transition-all ${
          highlightFocus
            ? 'border-[#C93B2B] dark:border-[#EF5340] ring-2 ring-[#C93B2B]/25'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert
                className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
                aria-hidden="true"
              />
              <span>
                Historical Manufacturer Recalls ({vehicle.brand} {vehicle.model})
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chronological South African & factory manufacturer recall campaigns filtered by model and trim specification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs no-print">
            <label
              htmlFor="recalls-trim-filter"
              className="font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap"
            >
              Trim:
            </label>
            <select
              id="recalls-trim-filter"
              data-testid="recalls-trim-filter"
              value={trimFilter}
              onChange={(e) => {
                const next = e.target.value;
                setTrimFilter(next);
                if (next !== 'all' && onChangeTrimId) {
                  onChangeTrimId(next);
                }
              }}
              className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium cursor-pointer"
            >
              <option value="all">All Trims ({vehicle.trims.length})</option>
              {vehicle.trims.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              data-testid="recalls-sort-toggle"
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <ArrowDownUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip + Status Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800 rounded-lg px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono tabular-nums">
            <span>
              <strong className="text-slate-900 dark:text-white">
                {data?.matchingRecallCount ?? 0}
              </strong>{' '}
              <span className="font-sans text-slate-500 dark:text-slate-400">
                Matching Campaigns ({data?.trimName ?? 'All Trims'})
              </span>
            </span>
            <span className="text-[#C93B2B] dark:text-[#EF5340] font-semibold">
              {data?.activeCount ?? 0} Active
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              {data?.resolvedCount ?? 0} Resolved
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter recalls by status"
            className="inline-flex items-center p-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131822] no-print"
          >
            {(['all', 'Active', 'Resolved'] as const).map((st) => (
              <button
                key={st}
                type="button"
                data-testid={`recalls-status-${st.toLowerCase()}`}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st === 'all' ? 'All Status' : st}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div
            data-testid="recalls-loading"
            className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400"
          >
            <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Fetching chronological manufacturer recall archive…</span>
          </div>
        )}

        {/* Error State */}
        {!loading && errorMsg && (
          <div
            role="alert"
            className="p-4 rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 flex flex-wrap items-center justify-between gap-3 text-xs text-red-800 dark:text-red-200"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="px-3 py-1.5 rounded bg-red-700 text-white font-semibold hover:bg-red-800 cursor-pointer"
            >
              Retry Fetch
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !errorMsg && visibleRecalls.length === 0 && (
          <div
            data-testid="recalls-empty"
            className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg space-y-1.5"
          >
            <CheckCircle2
              className="w-5 h-5 mx-auto text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              No matching recall campaigns for this filter
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try switching status to All Status or inspecting All Trims for full historical records.
            </p>
          </div>
        )}

        {/* Chronological Timeline List */}
        {!loading && !errorMsg && visibleRecalls.length > 0 && (
          <ol
            data-testid="recalls-chronological-list"
            className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-2.5 pl-5 space-y-4"
          >
            {visibleRecalls.map((rec) => {
              const isActive = rec.status === 'Active';
              const isCritical = rec.severity === 'Safety Critical';
              const isTrimSpecific =
                rec.affectedTrimIds.length > 0 &&
                rec.affectedTrimIds.length < vehicle.trims.length;

              return (
                <li
                  key={rec.campaignId}
                  data-testid={`recall-item-${rec.campaignId}`}
                  data-recall-date={rec.dateIso}
                  className="relative bg-white dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2"
                >
                  {/* Timeline dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[27px] top-5 w-3 h-3 rounded-full ring-4 ring-white dark:ring-[#131822] ${
                      isActive
                        ? 'bg-[#C93B2B] dark:bg-[#EF5340]'
                        : 'bg-emerald-600 dark:bg-emerald-500'
                    }`}
                  />

                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {rec.dateLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {rec.campaignId}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rec.manufacturerRef} ({rec.nccSaRef})
                        </span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {rec.component}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded whitespace-nowrap ${
                          isActive
                            ? 'bg-[#C93B2B]/10 text-[#C93B2B] dark:bg-[#EF5340]/15 dark:text-[#EF5340]'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {isActive ? (
                          <Flag className="w-3 h-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{isActive ? 'Active Campaign' : 'Resolved'}</span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap ${
                          isCritical
                            ? 'text-[#C93B2B] dark:text-[#EF5340]'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {isCritical && (
                          <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{rec.severity}</span>
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.summary}
                  </p>

                  <div className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/60 dark:border-emerald-900/50 rounded px-3 py-2">
                    <strong className="font-semibold">Factory Remedy: </strong>
                    {rec.remedy}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        Model Years: {rec.affectedModelYears}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isTrimSpecific ? 'Trim-Specific: ' : 'Applies To: '}
                        <strong className="text-slate-700 dark:text-slate-200 font-medium">
                          {rec.affectedTrimLabels.join(', ')}
                        </strong>
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums whitespace-nowrap">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      Est. {rec.estimatedWorkshopHours.toFixed(1)} hrs dealer fix (Free)
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Shared-Platform Sibling Recall Campaigns */}
      <section
        data-testid="recalls-tab-shared-platform"
        className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GitBranch
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
              aria-hidden="true"
            />
            <span>
              Shared-Platform Sibling Recalls ({vehicle.platformInfo.platformCode} ·{' '}
              {sharedPlatformRecalls.length})
            </span>
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Cross-brand campaigns on identical chassis architecture
          </span>
        </div>

        {sharedPlatformRecalls.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No cross-brand platform sibling recalls recorded for {vehicle.platformInfo.platformCode}.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {sharedPlatformRecalls.map((rec) => (
              <div
                key={rec.campaignId}
                className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] text-xs space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {rec.campaignId} · {rec.date}
                  </span>
                  <span
                    className={`font-semibold ${
                      rec.status === 'Active'
                        ? 'text-[#C93B2B] dark:text-[#EF5340]'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {rec.status} ({rec.severity})
                  </span>
                </div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  {rec.component}
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Siblings: {rec.affectedSiblings.join(', ')}
                </div>
                <p className="text-slate-600 dark:text-slate-300">{rec.summary}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
