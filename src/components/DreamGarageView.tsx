import { FormEvent, useMemo, useState } from 'react';
import {
  Compass,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  DreamGarageMilestone,
  DreamGarageRoadmap,
  GarageMilestonePhase,
  GarageMilestoneStatus,
  VehicleListing,
} from '../types/vehicle';
import {
  calculateDreamGarageMetrics,
  DREAM_GARAGE_PRESETS,
  formatPowertrainLabel,
  formatZar,
  getEffectivePrice,
} from '../utils/calculations';

interface DreamGarageViewProps {
  roadmap: DreamGarageRoadmap;
  onUpdateRoadmap: (next: DreamGarageRoadmap) => void;
  onInspectVehicle: (vehicle: VehicleListing) => void;
}

const PHASE_META: Record<
  GarageMilestonePhase,
  { label: string; subtitle: string }
> = {
  'phase-1-foundation': {
    label: 'Phase 1 · Foundation Daily',
    subtitle: 'First anchor vehicle: reliable SA commuter, daily driver, or workhorse.',
  },
  'phase-2-expansion': {
    label: 'Phase 2 · Capability Expansion',
    subtitle: 'Second garage slot: overland 4x4, family tourer, or weekend adventure bike.',
  },
  'phase-3-north-star': {
    label: 'Phase 3 · North Star Grail',
    subtitle: 'Collector pinnacle: track icon, flagship grand tourer, or dream machine.',
  },
};

const PHASE_ORDER: GarageMilestonePhase[] = [
  'phase-1-foundation',
  'phase-2-expansion',
  'phase-3-north-star',
];

const STATUS_OPTIONS: Array<{ value: GarageMilestoneStatus; label: string }> = [
  { value: 'owned', label: 'Owned in Garage' },
  { value: 'saving', label: 'Actively Saving' },
  { value: 'test-driving', label: 'Shortlist / Test Driving' },
  { value: 'planned', label: 'Future North Star' },
];

export function DreamGarageView({
  roadmap,
  onUpdateRoadmap,
  onInspectVehicle,
}: DreamGarageViewProps) {
  const [newVehicleId, setNewVehicleId] = useState<string>(SA_VEHICLES[0]?.id ?? '');
  const [newPhase, setNewPhase] = useState<GarageMilestonePhase>('phase-2-expansion');
  const [newTargetYear, setNewTargetYear] = useState<number>(2028);
  const [newStatus, setNewStatus] = useState<GarageMilestoneStatus>('planned');
  const [newRole, setNewRole] = useState<string>('Weekend Mountain Pass Specialist');

  const metrics = useMemo(
    () => calculateDreamGarageMetrics(roadmap, SA_VEHICLES, 2026),
    [roadmap]
  );

  const handleApplyPreset = (presetId: string) => {
    const preset = DREAM_GARAGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onUpdateRoadmap(JSON.parse(JSON.stringify(preset.roadmap)) as DreamGarageRoadmap);
  };

  const handleUpdateMilestone = (
    milestoneId: string,
    patch: Partial<DreamGarageMilestone>
  ) => {
    onUpdateRoadmap({
      ...roadmap,
      milestones: roadmap.milestones.map((m) =>
        m.id === milestoneId ? { ...m, ...patch } : m
      ),
    });
  };

  const handleRemoveMilestone = (milestoneId: string) => {
    onUpdateRoadmap({
      ...roadmap,
      milestones: roadmap.milestones.filter((m) => m.id !== milestoneId),
    });
  };

  const handleAddMilestone = (e: FormEvent) => {
    e.preventDefault();
    if (!newVehicleId) return;
    const newItem: DreamGarageMilestone = {
      id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      vehicleId: newVehicleId,
      phase: newPhase,
      targetYear: newTargetYear,
      status: newStatus,
      allocatedSavedZar: 0,
      roleInGarage: newRole.trim() || 'Dream Collection Slot',
      notes: 'Added via North Star Garage Roadmap.',
    };
    onUpdateRoadmap({
      ...roadmap,
      milestones: [...roadmap.milestones, newItem],
    });
    setNewRole('Weekend Mountain Pass Specialist');
  };

  const onTrack = metrics.estimatedCompletionYear <= roadmap.targetCompletionYear;

  return (
    <div className="space-y-6" data-testid="dream-garage-view">
      {/* Print-Only Header */}
      <div className="print-only-header">
        <div className="print-only-header-brand flex items-center gap-3">
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="AutoSpec SA Logo"
            className="print-only-header-logo shrink-0"
          >
            <rect width="36" height="36" rx="6" fill="#0F172A" />
            <path d="M7 25L18 9L29 25H23.5L18 16.5L12.5 25H7Z" fill="#EF5340" />
            <rect x="14.5" y="21.5" width="7" height="3.5" fill="#FFFFFF" />
          </svg>
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold">
              AutoSpec SA · Dream Garage North Star Roadmap
            </div>
            <div className="text-lg font-bold text-slate-950">
              {roadmap.northStarTitle}
            </div>
          </div>
        </div>
        <div className="print-only-header-meta text-right text-xs font-mono text-slate-700">
          <div className="font-bold">
            Current Date:{' '}
            {new Date().toLocaleDateString('en-ZA', {
              year: 'numeric',
              month: 'short',
              day: '2-digit',
            })}
          </div>
          <div>Total Target: {formatZar(metrics.totalGarageValueZar)}</div>
          <div>Est. Completion: {metrics.estimatedCompletionYear}</div>
        </div>
      </div>

      {/* North Star Vision Banner */}
      <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1 flex-1 min-w-[260px]">
            <div className="text-xs font-mono uppercase tracking-wider text-[#C93B2B] dark:text-[#EF5340] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>North Star Collection Architecture</span>
            </div>
            <input
              type="text"
              aria-label="Dream Garage North Star title"
              value={roadmap.northStarTitle}
              onChange={(e) =>
                onUpdateRoadmap({ ...roadmap, northStarTitle: e.target.value })
              }
              className="w-full font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent focus:border-slate-300 dark:focus:border-slate-700 focus:outline-none py-0.5"
            />
            <textarea
              aria-label="North Star mission statement"
              rows={2}
              value={roadmap.northStarStatement}
              onChange={(e) =>
                onUpdateRoadmap({ ...roadmap, northStarStatement: e.target.value })
              }
              className="w-full text-sm text-slate-600 dark:text-slate-300 bg-transparent border border-transparent focus:border-slate-300 dark:focus:border-slate-700 rounded focus:outline-none resize-none"
            />
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {DREAM_GARAGE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                data-testid={`garage-preset-${preset.id}`}
                onClick={() => handleApplyPreset(preset.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{preset.label}</span>
              </button>
            ))}
            <button
              type="button"
              data-testid="garage-print-btn"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Roadmap</span>
            </button>
          </div>
        </div>

        {/* North Star KPI & Savings Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Total North Star Value
            </div>
            <div
              data-testid="garage-total-value"
              className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
            >
              {formatZar(metrics.totalGarageValueZar)}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              {metrics.milestoneProjections.length} slots · {metrics.ownedCount} owned
            </div>
          </div>

          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Owned + Saved Capital
            </div>
            <div
              data-testid="garage-saved-value"
              className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5"
            >
              {formatZar(metrics.totalAllocatedOrOwnedZar)}
            </div>
            <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all"
                style={{ width: `${metrics.overallCompletionPct}%` }}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Remaining Capital Gap
            </div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {formatZar(metrics.remainingCapitalNeededZar)}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {metrics.overallCompletionPct}% funded toward North Star
            </div>
          </div>

          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Projected Completion
            </div>
            <div
              data-testid="garage-projected-year"
              className={`font-mono text-lg font-bold tabular-nums mt-0.5 ${
                onTrack
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {metrics.estimatedMonthsToNorthStar === 0
                ? 'Achieved'
                : `${metrics.estimatedCompletionYear} (${metrics.estimatedMonthsToNorthStar} mo)`}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              Target Year: {roadmap.targetCompletionYear}
            </div>
          </div>

          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Combined In-Plan Running
            </div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {formatZar(metrics.combinedMonthlyRunningZar)} / mo
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Fuel, tyres, insurance & routine plan
            </div>
          </div>
        </div>

        {/* Savings Rate & Target Year Controls */}
        <div className="no-print grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <label htmlFor="garage-monthly-savings">
                Monthly Garage Capital Allocation (ZAR / mo)
              </label>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">
                {formatZar(roadmap.monthlyContributionZar)} / mo
              </span>
            </div>
            <input
              id="garage-monthly-savings"
              type="range"
              min={5000}
              max={100000}
              step={1000}
              value={roadmap.monthlyContributionZar}
              onChange={(e) =>
                onUpdateRoadmap({
                  ...roadmap,
                  monthlyContributionZar: Number(e.target.value),
                })
              }
              className="w-full accent-[#C93B2B] dark:accent-[#EF5340]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <label htmlFor="garage-target-year">
                North Star Target Completion Year
              </label>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">
                {roadmap.targetCompletionYear}
              </span>
            </div>
            <input
              id="garage-target-year"
              type="range"
              min={2026}
              max={2038}
              step={1}
              value={roadmap.targetCompletionYear}
              onChange={(e) =>
                onUpdateRoadmap({
                  ...roadmap,
                  targetCompletionYear: Number(e.target.value),
                })
              }
              className="w-full accent-[#C93B2B] dark:accent-[#EF5340]"
            />
          </div>
        </div>
      </section>

      {/* Phased Roadmap Columns */}
      <div className="space-y-5">
        {PHASE_ORDER.map((phaseKey) => {
          const meta = PHASE_META[phaseKey];
          const phaseItems = metrics.milestoneProjections.filter(
            (p) => p.milestone.phase === phaseKey
          );

          return (
            <section
              key={phaseKey}
              data-testid={`garage-phase-${phaseKey}`}
              className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {meta.label}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {meta.subtitle}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                  {phaseItems.length} {phaseItems.length === 1 ? 'vehicle' : 'vehicles'}
                </span>
              </div>

              {phaseItems.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No vehicles assigned to this phase yet. Use &ldquo;Add Vehicle to Roadmap&rdquo; below to populate this stage.
                </p>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {phaseItems.map((proj) => {
                    const { milestone: ms, vehicle: v } = proj;
                    return (
                      <article
                        key={ms.id}
                        data-testid={`garage-milestone-${ms.id}`}
                        className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/50 dark:bg-[#0E121A] flex flex-col sm:flex-row"
                      >
                        <div className="sm:w-44 h-40 sm:h-auto shrink-0 bg-slate-900 relative">
                          <img
                            loading="lazy"
                            decoding="async"
                            src={v.imageUrl}
                            alt={`${v.brand} ${v.model}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="p-4 flex-1 space-y-3 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {ms.targetYear} · {formatPowertrainLabel(v)} · {v.powerKw} kW
                              </div>
                              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                                {v.brand} {v.model}
                              </h3>
                              <div className="text-slate-600 dark:text-slate-300 font-medium">
                                {ms.roleInGarage}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveMilestone(ms.id)}
                              aria-label={`Remove ${v.brand} ${v.model} from Dream Garage`}
                              className="p-1.5 rounded border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-[#C93B2B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                                Milestone Status
                              </label>
                              <select
                                aria-label={`Status for ${v.brand} ${v.model}`}
                                value={ms.status}
                                onChange={(e) =>
                                  handleUpdateMilestone(ms.id, {
                                    status: e.target.value as GarageMilestoneStatus,
                                  })
                                }
                                className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                                Saved / Equity (ZAR)
                              </label>
                              <input
                                type="number"
                                min={0}
                                step={10000}
                                disabled={ms.status === 'owned'}
                                value={
                                  ms.status === 'owned'
                                    ? proj.targetCostZar
                                    : ms.allocatedSavedZar
                                }
                                onChange={(e) =>
                                  handleUpdateMilestone(ms.id, {
                                    allocatedSavedZar: Math.max(
                                      0,
                                      Number(e.target.value) || 0
                                    ),
                                  })
                                }
                                className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono tabular-nums disabled:opacity-60"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                              <span className="text-slate-600 dark:text-slate-300">
                                {proj.progressPct}% of {formatZar(proj.targetCostZar)}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                Gap: {formatZar(proj.remainingZar)}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#C93B2B] dark:bg-[#EF5340] transition-all"
                                style={{ width: `${proj.progressPct}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-200/70 dark:border-slate-800">
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              Est. running: {formatZar(proj.monthlyRunningInPlanZar)}/mo
                            </span>
                            <button
                              type="button"
                              onClick={() => onInspectVehicle(v)}
                              className="inline-flex items-center gap-1 font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
                            >
                              <span>Inspect Specs</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Add Vehicle Milestone Form */}
      <section className="no-print bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
          <span>Add Vehicle to Your Dream Garage Roadmap</span>
        </h2>

        <form
          onSubmit={handleAddMilestone}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs items-end"
        >
          <div className="lg:col-span-3">
            <label
              htmlFor="garage-add-vehicle"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Vehicle Model
            </label>
            <select
              id="garage-add-vehicle"
              value={newVehicleId}
              onChange={(e) => setNewVehicleId(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              {SA_VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.year} {v.brand} {v.model} ({formatZar(getEffectivePrice(v))})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="garage-add-phase"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Roadmap Phase
            </label>
            <select
              id="garage-add-phase"
              value={newPhase}
              onChange={(e) => setNewPhase(e.target.value as GarageMilestonePhase)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              <option value="phase-1-foundation">Phase 1 · Foundation</option>
              <option value="phase-2-expansion">Phase 2 · Expansion</option>
              <option value="phase-3-north-star">Phase 3 · North Star</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="garage-add-year"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Target Year
            </label>
            <input
              id="garage-add-year"
              type="number"
              min={2025}
              max={2040}
              value={newTargetYear}
              onChange={(e) => setNewTargetYear(Number(e.target.value) || 2028)}
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono"
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="garage-add-role"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Role in Garage
            </label>
            <input
              id="garage-add-role"
              type="text"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              placeholder="e.g. Track Toy, Overland 4x4"
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              data-testid="garage-add-submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Milestone</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
