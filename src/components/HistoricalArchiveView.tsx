import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  GitCommitHorizontal,
  History,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { HISTORICAL_MODELS, SA_NAMEPLATE_TIMELINES } from '../data/saVehicles';
import { VehicleCategory } from '../types/vehicle';
import { filterHistoricalModels, formatZar } from '../utils/calculations';

export function HistoricalArchiveView() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | VehicleCategory>('all');
  const [selectedTimelineId, setSelectedTimelineId] = useState<string>(
    SA_NAMEPLATE_TIMELINES[0]?.id ?? 'timeline-golf-gti'
  );
  const [selectedNodeIdByTimeline, setSelectedNodeIdByTimeline] = useState<
    Record<string, string>
  >({});
  const [highlightedArchiveId, setHighlightedArchiveId] = useState<string | null>(
    null
  );

  const visibleTimelines = useMemo(() => {
    if (category === 'all') return SA_NAMEPLATE_TIMELINES;
    return SA_NAMEPLATE_TIMELINES.filter((t) => t.category === category);
  }, [category]);

  const activeTimeline =
    visibleTimelines.find((t) => t.id === selectedTimelineId) ??
    visibleTimelines[0] ??
    SA_NAMEPLATE_TIMELINES[0];

  const activeNodeId =
    selectedNodeIdByTimeline[activeTimeline.id] ??
    activeTimeline.nodes[activeTimeline.nodes.length - 1]?.id ??
    activeTimeline.nodes[0]?.id;

  const activeNodeIdx = Math.max(
    0,
    activeTimeline.nodes.findIndex((n) => n.id === activeNodeId)
  );
  const activeNode = activeTimeline.nodes[activeNodeIdx] ?? activeTimeline.nodes[0];

  const results = useMemo(
    () => filterHistoricalModels(HISTORICAL_MODELS, query, category),
    [query, category]
  );

  const handleSelectNode = (timelineId: string, nodeId: string) => {
    setSelectedNodeIdByTimeline((prev) => ({
      ...prev,
      [timelineId]: nodeId,
    }));
  };

  const handleJumpToArchiveCard = (archiveId: string) => {
    const matched = HISTORICAL_MODELS.find((m) => m.id === archiveId);
    if (!matched) return;
    setCategory('all');
    setQuery('');
    setHighlightedArchiveId(archiveId);
    window.setTimeout(() => {
      document
        .getElementById(`archive-card-${archiveId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const nodeAppreciated = activeNode.currentAvgZar > activeNode.saLaunchPriceZar;
  const valueRatioPct =
    activeNode.saLaunchPriceZar > 0
      ? Math.round((activeNode.currentAvgZar / activeNode.saLaunchPriceZar) * 100)
      : 100;

  return (
    <section className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          South African Historical Model Variations & Evolution Archive
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Explore the interactive generation & facelift timeline for iconic SA nameplates, or search predecessor models by engine code, collector valuation, and mechanical buyer watchouts.
        </p>
      </div>

      {/* Interactive Generation & Facelift Timeline */}
      <section
        data-testid="archive-timeline-section"
        aria-label="Interactive model generation and facelift timeline"
        className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340]">
              <History className="w-4 h-4" aria-hidden="true" />
              <span>Interactive SA Nameplate Evolution</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              Generations & Major Facelift Years ({activeTimeline.brand} {activeTimeline.nameplate})
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {activeTimeline.saHeritageNote}
            </p>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#C93B2B] dark:bg-[#EF5340] inline-block" />
              <span>New Generation</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm rotate-45 bg-amber-500 inline-block" />
              <span>Major Facelift / LCI</span>
            </span>
          </div>
        </div>

        {/* Nameplate Tabs */}
        <div
          role="tablist"
          aria-label="Select South African nameplate timeline"
          className="flex flex-wrap gap-2"
        >
          {visibleTimelines.map((tl) => {
            const isSelected = tl.id === activeTimeline.id;
            return (
              <button
                key={tl.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`timeline-tab-${tl.id}`}
                onClick={() => setSelectedTimelineId(tl.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {tl.brand} {tl.nameplate}
              </button>
            );
          })}
        </div>

        {/* Interactive Horizontal Milestone Track */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[660px] relative pt-4 pb-2 px-3">
            {/* Connector Line */}
            <div
              aria-hidden="true"
              className="absolute left-8 right-8 top-[31px] h-0.5 bg-slate-200 dark:bg-slate-800"
            />
            <div className="relative grid gap-2" style={{ gridTemplateColumns: `repeat(${activeTimeline.nodes.length}, minmax(0, 1fr))` }}>
              {activeTimeline.nodes.map((node) => {
                const isSelected = node.id === activeNode.id;
                const isFacelift = node.milestoneType === 'facelift';

                return (
                  <button
                    key={node.id}
                    type="button"
                    data-testid={`timeline-node-${node.id}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectNode(activeTimeline.id, node.id)}
                    className={`group flex flex-col items-center text-center gap-1.5 px-1.5 py-1 rounded-md transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-50 dark:bg-[#0E121A]'
                        : 'hover:bg-slate-50/70 dark:hover:bg-[#0E121A]/60'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        isSelected
                          ? 'text-[#C93B2B] dark:text-[#EF5340]'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {node.year}
                    </span>

                    <span
                      className={`relative z-10 flex items-center justify-center transition-transform ${
                        isSelected ? 'scale-110' : 'group-hover:scale-105'
                      } ${
                        isFacelift
                          ? `w-5 h-5 rounded-sm rotate-45 ${
                              isSelected
                                ? 'bg-amber-500 ring-4 ring-amber-500/25'
                                : 'bg-amber-400 dark:bg-amber-500'
                            }`
                          : `w-5 h-5 rounded-full ${
                              isSelected
                                ? 'bg-[#C93B2B] dark:bg-[#EF5340] ring-4 ring-[#C93B2B]/25 dark:ring-[#EF5340]/25'
                                : 'bg-slate-700 dark:bg-slate-500 group-hover:bg-[#C93B2B]'
                            }`
                      }`}
                    />

                    <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight mt-0.5">
                      {node.generationCode}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {node.powerKw} kW · {isFacelift ? 'Facelift' : 'New Gen'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Milestone Inspector Card */}
        <div
          data-testid="timeline-selected-detail"
          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-[#0E121A] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold text-[11px] ${
                    activeNode.milestoneType === 'facelift'
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                      : 'bg-red-100 dark:bg-red-950/60 text-[#C93B2B] dark:text-[#EF5340]'
                  }`}
                >
                  {activeNode.milestoneType === 'facelift' ? (
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <GitCommitHorizontal className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>
                    {activeNode.milestoneType === 'facelift'
                      ? 'Major Facelift / LCI'
                      : 'All-New Generation'}
                  </span>
                </span>
                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                  {activeNode.year}
                  {activeNode.endYear ? ` - ${activeNode.endYear}` : ' - Present'}
                </span>
                <span className="text-slate-400">·</span>
                <span className="font-mono text-slate-600 dark:text-slate-300">
                  {activeNode.generationCode}
                </span>
              </div>
              <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
                {activeNode.title}
              </h4>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={activeNodeIdx <= 0}
                onClick={() => {
                  const prevNode = activeTimeline.nodes[activeNodeIdx - 1];
                  if (prevNode) handleSelectNode(activeTimeline.id, prevNode.id);
                }}
                aria-label="Previous generation milestone"
                className="p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={activeNodeIdx >= activeTimeline.nodes.length - 1}
                onClick={() => {
                  const nextNode = activeTimeline.nodes[activeNodeIdx + 1];
                  if (nextNode) handleSelectNode(activeTimeline.id, nextNode.id);
                }}
                aria-label="Next generation milestone"
                className="p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Engine & Spec</dt>
              <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                {activeNode.engineSummary}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Peak Output</dt>
              <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {activeNode.powerKw} kW / {activeNode.torqueNm} Nm
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">SA Launch Price</dt>
              <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {formatZar(activeNode.saLaunchPriceZar)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">
                Current Avg ({valueRatioPct}% of launch)
              </dt>
              <dd
                className={`font-mono font-bold mt-0.5 tabular-nums ${
                  nodeAppreciated
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {formatZar(activeNode.currentAvgZar)}
              </dd>
            </div>
          </dl>

          {activeNode.faceliftChanges && (
            <div className="p-3 rounded-md border border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/25 text-xs text-slate-800 dark:text-amber-100">
              <strong className="text-amber-800 dark:text-amber-300">
                Major Facelift Updates:{' '}
              </strong>
              <span>{activeNode.faceliftChanges}</span>
            </div>
          )}

          <div className="flex flex-wrap items-end justify-between gap-3">
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {activeNode.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            {activeNode.linkedArchiveId && (
              <button
                type="button"
                onClick={() => handleJumpToArchiveCard(activeNode.linkedArchiveId!)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white hover:border-[#C93B2B] dark:hover:border-[#EF5340] cursor-pointer whitespace-nowrap"
              >
                <span>Inspect Full Buyer Watchouts Below</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Search & Category Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[260px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search generation, engine code (e.g. S54, EA113, Mezger)..."
            aria-label="Search historical models"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
          />
        </div>

        <div
          role="group"
          aria-label="Archive vehicle type filter"
          className="flex items-center p-1 rounded-md bg-slate-200/80 dark:bg-[#1B2230]"
        >
          {(
            [
              { id: 'all', label: 'All Generations' },
              { id: 'car', label: 'Cars' },
              { id: 'motorbike', label: 'Motorbikes' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCategory(opt.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                category === opt.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-10 text-center bg-white dark:bg-[#131822]">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No historical model variations matched "{query}".
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-3 px-4 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
          >
            Reset Archive Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {results.map((item) => {
            const appreciated = item.currentMarketAvgZar > item.saLaunchPriceZar;
            const isHighlighted = highlightedArchiveId === item.id;
            return (
              <article
                key={item.id}
                id={`archive-card-${item.id}`}
                className={`border rounded-lg p-5 bg-white dark:bg-[#131822] flex flex-col justify-between gap-4 transition-all ${
                  isHighlighted
                    ? 'border-[#C93B2B] dark:border-[#EF5340] ring-2 ring-[#C93B2B]/25'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span>{item.yearsSoldSA}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{item.generation}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{item.bodyStyle}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                        {item.brand} {item.model}
                      </h3>
                    </div>
                    {item.nurburgringLapTime && (
                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                          <Trophy className="w-3 h-3" />
                          <span>Nürburgring</span>
                        </div>
                        <div className="font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                          {item.nurburgringLapTime}
                        </div>
                      </div>
                    )}
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Engine Code</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                        {item.engineCode}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Output</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {item.powerKw} kW / {item.torqueNm} Nm
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">0-100 km/h</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {item.zeroTo100Sec}s
                        {item.quarterMileSec ? ` · ${item.quarterMileSec}s 1/4` : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Drivetrain</dt>
                      <dd className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 truncate">
                        {item.drivetrain}
                      </dd>
                    </div>
                  </dl>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.collectibilityNote}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mechanical Buyer Watchouts
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {item.knownMechanicalWatchouts.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">SA Launch Price: </span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                      {formatZar(item.saLaunchPriceZar)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Current Avg: </span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        appreciated
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {formatZar(item.currentMarketAvgZar)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
