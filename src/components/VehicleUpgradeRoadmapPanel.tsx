import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  RotateCcw,
  Trash2,
  Wrench,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar } from '../utils/calculations';
import {
  DEFAULT_UNIT_SYSTEM,
  formatPowerUnit,
  formatTorqueUnit,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  computeUpgradeRoadmapTotals,
  getDefaultGoalForVehicle,
  getVehicleUpgradeRoadmap,
  StoredVehicleUpgradeState,
  UPGRADE_ROADMAP_STORAGE_KEY,
  UpgradeBuildGoalPreset,
  UpgradeStageId,
  UpgradeSystemCategory,
  validateCustomUpgradeInput,
} from '../utils/carUpgradeRoadmap';

interface VehicleUpgradeRoadmapPanelProps {
  vehicle: VehicleListing;
  allVehicles?: VehicleListing[];
  onSelectVehicle?: (vehicle: VehicleListing) => void;
  onInspectVehicleModal?: (vehicle: VehicleListing) => void;
  unitSystem?: UnitSystemConfig;
  standaloneWorkspace?: boolean;
}

const GOAL_PRESETS: Array<{
  id: UpgradeBuildGoalPreset;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'street-oem-plus',
    label: 'Balanced Street OEM+',
    subtitle: 'Fast-road grip, brake bite, and reliable daily calibration',
  },
  {
    id: 'track-day-weapon',
    label: 'Kyalami Track-Day Weapon',
    subtitle: 'High-boiling braking, thermal cooling, coilovers, and peak output',
  },
  {
    id: 'overland-touring',
    label: 'Karoo / Overland 4x4',
    subtitle: 'GVM suspension, LT all-terrains, cooling, and touring autonomy',
  },
];

const UPGRADE_CATEGORIES: UpgradeSystemCategory[] = [
  'Brakes & Tyres',
  'ECU & Powertrain',
  'Cooling & Exhaust',
  'Suspension & Chassis',
  'Aero, Weight & Overland',
];

function loadAllStoredUpgradeStates(): Record<string, StoredVehicleUpgradeState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(UPGRADE_ROADMAP_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function VehicleUpgradeRoadmapPanel({
  vehicle,
  allVehicles,
  onSelectVehicle,
  onInspectVehicleModal,
  unitSystem = DEFAULT_UNIT_SYSTEM,
  standaloneWorkspace = false,
}: VehicleUpgradeRoadmapPanelProps) {
  const [storedByVehicleId, setStoredByVehicleId] = useState<
    Record<string, StoredVehicleUpgradeState>
  >(() => loadAllStoredUpgradeStates());

  const [vehicleCategoryFilter, setVehicleCategoryFilter] = useState<'car' | 'all'>('car');

  // Custom Upgrade Form State
  const [customTitle, setCustomTitle] = useState('');
  const [customStageId, setCustomStageId] = useState<UpgradeStageId>('stage-1');
  const [customCategory, setCustomCategory] =
    useState<UpgradeSystemCategory>('ECU & Powertrain');
  const [customCostZar, setCustomCostZar] = useState('');
  const [customPowerGainKw, setCustomPowerGainKw] = useState('0');
  const [customTorqueGainNm, setCustomTorqueGainNm] = useState('0');
  const [customSupplierNote, setCustomSupplierNote] = useState('');
  const [customFormError, setCustomFormError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        UPGRADE_ROADMAP_STORAGE_KEY,
        JSON.stringify(storedByVehicleId)
      );
    }
  }, [storedByVehicleId]);

  const currentVehicleState: StoredVehicleUpgradeState = useMemo(() => {
    const existing = storedByVehicleId[vehicle.id];
    if (existing) return existing;
    return {
      completedStepIds: [],
      customSteps: [],
      activeGoalPreset: getDefaultGoalForVehicle(vehicle),
    };
  }, [storedByVehicleId, vehicle]);

  const roadmap = useMemo(
    () => getVehicleUpgradeRoadmap(vehicle, currentVehicleState.customSteps),
    [vehicle, currentVehicleState.customSteps]
  );

  const totals = useMemo(
    () =>
      computeUpgradeRoadmapTotals(
        vehicle,
        roadmap,
        currentVehicleState.completedStepIds
      ),
    [vehicle, roadmap, currentVehicleState.completedStepIds]
  );

  const selectableVehicles = useMemo(() => {
    if (!allVehicles) return [vehicle];
    if (vehicleCategoryFilter === 'car') {
      const cars = allVehicles.filter((v) => v.category === 'car');
      return cars.length > 0 ? cars : allVehicles;
    }
    return allVehicles;
  }, [allVehicles, vehicle, vehicleCategoryFilter]);

  const updateCurrentVehicleState = (
    updater: (prev: StoredVehicleUpgradeState) => StoredVehicleUpgradeState
  ) => {
    setStoredByVehicleId((prevMap) => {
      const base = prevMap[vehicle.id] ?? {
        completedStepIds: [],
        customSteps: [],
        activeGoalPreset: getDefaultGoalForVehicle(vehicle),
      };
      return {
        ...prevMap,
        [vehicle.id]: updater(base),
      };
    });
  };

  const handleToggleStep = (stepId: string) => {
    updateCurrentVehicleState((prev) => {
      const exists = prev.completedStepIds.includes(stepId);
      return {
        ...prev,
        completedStepIds: exists
          ? prev.completedStepIds.filter((id) => id !== stepId)
          : [...prev.completedStepIds, stepId],
      };
    });
  };

  const handleApplyGoalRecommendedSteps = (goal: UpgradeBuildGoalPreset) => {
    const recommendedIds = roadmap.stages
      .flatMap((stg) => stg.steps)
      .filter(
        (step) =>
          step.recommendedForGoals.includes(goal) &&
          (goal === 'track-day-weapon' ||
            step.stageId === 'stage-0' ||
            step.stageId === 'stage-1' ||
            step.stageId === 'stage-2')
      )
      .map((step) => step.id);

    updateCurrentVehicleState((prev) => ({
      ...prev,
      activeGoalPreset: goal,
      completedStepIds: recommendedIds,
    }));
  };

  const handleSelectGoalTab = (goal: UpgradeBuildGoalPreset) => {
    updateCurrentVehicleState((prev) => ({
      ...prev,
      activeGoalPreset: goal,
    }));
  };

  const handleResetVehicleBuild = () => {
    updateCurrentVehicleState((prev) => ({
      ...prev,
      completedStepIds: [],
    }));
  };

  const handleAddCustomUpgrade = (e: FormEvent) => {
    e.preventDefault();
    const parsedCost = Number(customCostZar);
    const parsedKw = Number(customPowerGainKw || '0');
    const parsedNm = Number(customTorqueGainNm || '0');

    const validation = validateCustomUpgradeInput({
      title: customTitle,
      stageId: customStageId,
      category: customCategory,
      estimatedCostZar: parsedCost,
      powerGainKw: parsedKw,
      torqueGainNm: parsedNm,
      saSupplierOrTunerNote: customSupplierNote,
    });

    if (!validation.valid || !validation.item) {
      setCustomFormError(validation.error ?? 'Check upgrade details and try again.');
      return;
    }

    const addedItem = validation.item;
    setCustomFormError(null);
    setCustomTitle('');
    setCustomCostZar('');
    setCustomPowerGainKw('0');
    setCustomTorqueGainNm('0');
    setCustomSupplierNote('');

    updateCurrentVehicleState((prev) => ({
      ...prev,
      customSteps: [...prev.customSteps, addedItem],
      completedStepIds: [...prev.completedStepIds, addedItem.id],
    }));
  };

  const handleRemoveCustomStep = (stepId: string) => {
    updateCurrentVehicleState((prev) => ({
      ...prev,
      customSteps: prev.customSteps.filter((s) => s.id !== stepId),
      completedStepIds: prev.completedStepIds.filter((id) => id !== stepId),
    }));
  };

  const projectedHp = Math.round(totals.projectedPowerKw * 1.34102);

  return (
    <section
      data-testid="vehicle-upgrade-roadmap-panel"
      aria-labelledby="upgrade-roadmap-heading"
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-6"
    >
      {/* Standalone Workspace Car Selector Bar */}
      {standaloneWorkspace && allVehicles && onSelectVehicle && (
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Staged Performance, Suspension & Overland Build Planner · South African ZAR Estimates
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Car & Vehicle Upgrade Roadmap
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter vehicles for upgrade planner"
              className="inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
            >
              <button
                type="button"
                onClick={() => {
                  setVehicleCategoryFilter('car');
                  if (vehicle.category !== 'car') {
                    const firstCar = allVehicles.find((v) => v.category === 'car');
                    if (firstCar) onSelectVehicle(firstCar);
                  }
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer whitespace-nowrap ${
                  vehicleCategoryFilter === 'car'
                    ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Cars & Bakkies
              </button>
              <button
                type="button"
                onClick={() => setVehicleCategoryFilter('all')}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer whitespace-nowrap ${
                  vehicleCategoryFilter === 'all'
                    ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All Vehicles
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="upgrade-roadmap-vehicle-select"
                className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap"
              >
                Target Car:
              </label>
              <select
                id="upgrade-roadmap-vehicle-select"
                data-testid="upgrade-vehicle-select"
                value={vehicle.id}
                onChange={(e) => {
                  const next = allVehicles.find((v) => v.id === e.target.value);
                  if (next) onSelectVehicle(next);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {selectableVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.year} {v.brand} {v.model} ({v.powerKw} kW)
                  </option>
                ))}
              </select>
            </div>

            {onInspectVehicleModal && (
              <button
                type="button"
                onClick={() => onInspectVehicleModal(vehicle)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Full Spec Sheet</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Architecture Header & Goal Preset Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono">{roadmap.architectureHeadline}</span>
            <span aria-hidden="true">·</span>
            <span>Aftermarket Rating: {vehicle.aftermarketSupport.rating}</span>
          </div>
          <h2
            id="upgrade-roadmap-heading"
            className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
          >
            <Wrench className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>
              {vehicle.brand} {vehicle.model} - 4-Stage Upgrade Roadmap
            </span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl">
            {roadmap.stockSafeLimitNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="upgrade-apply-goal-btn"
            onClick={() =>
              handleApplyGoalRecommendedSteps(currentVehicleState.activeGoalPreset)
            }
            className="px-3.5 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            Load Recommended Stage 0-2 Path
          </button>
          <button
            type="button"
            data-testid="upgrade-reset-btn"
            onClick={handleResetVehicleBuild}
            disabled={totals.selectedCount === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Build</span>
          </button>
        </div>
      </div>

      {/* Build Goal Selector */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Build Objective Focus
        </div>
        <div
          role="group"
          aria-label="Upgrade build goal focus"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {GOAL_PRESETS.map((preset) => {
            const active = currentVehicleState.activeGoalPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={`upgrade-goal-${preset.id}`}
                onClick={() => handleSelectGoalTab(preset.id)}
                className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {preset.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {preset.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Stock vs Projected Build Summary Strip */}
      <dl
        data-testid="upgrade-projected-summary"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 border border-slate-200 dark:border-slate-800 rounded-md p-4 bg-slate-50/70 dark:bg-[#0E121A] text-xs"
      >
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Selected Steps</dt>
          <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {totals.selectedCount} / {totals.totalStepsCount}
          </dd>
          <dd className="text-[11px] text-slate-500 dark:text-slate-400">
            {totals.highestActiveStage
              ? `Up to ${totals.highestActiveStage.replace('stage-', 'Stage ')}`
              : 'Stock Specification'}
          </dd>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">Projected Power</dt>
          <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {formatPowerUnit(totals.projectedPowerKw, projectedHp, unitSystem, false)}
          </dd>
          <dd className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
            {totals.totalPowerGainKw > 0
              ? `+${totals.totalPowerGainKw} kW over stock`
              : `Stock ${vehicle.powerKw} kW`}
          </dd>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">Projected Torque</dt>
          <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {formatTorqueUnit(totals.projectedTorqueNm, unitSystem)}
          </dd>
          <dd className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
            {totals.totalTorqueGainNm > 0
              ? `+${totals.totalTorqueGainNm} Nm over stock`
              : `Stock ${vehicle.torqueNm} Nm`}
          </dd>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">Est. 0-100 km/h</dt>
          <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {totals.projectedZeroTo100Sec.toFixed(2)} s
          </dd>
          <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Stock {vehicle.performance.zeroTo100Sec !== null ? `${vehicle.performance.zeroTo100Sec.toFixed(2)} s` : 'N/A'}
          </dd>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">Projected Mass</dt>
          <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {totals.projectedKerbWeightKg.toLocaleString()} kg
          </dd>
          <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Stock {vehicle.performance.kerbWeightKg !== null ? `${vehicle.performance.kerbWeightKg.toLocaleString()} kg` : 'N/A'}
          </dd>
        </div>

        <div>
          <dt className="text-slate-500 dark:text-slate-400">Upgrade Budget (ZAR)</dt>
          <dd
            data-testid="upgrade-total-cost-zar"
            className="font-mono text-base font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5"
          >
            {formatZar(totals.totalInvestedZar)}
          </dd>
          <dd className="text-[11px] text-slate-500 dark:text-slate-400 truncate" title={totals.highestWarrantyImpact}>
            {totals.highestWarrantyImpact}
          </dd>
        </div>
      </dl>

      {/* Prerequisite Stage-Ordering Warning Banner */}
      {totals.dependencyWarnings.length > 0 && (
        <div
          data-testid="upgrade-dependency-warning"
          role="alert"
          className="border border-amber-500/50 rounded-md p-3.5 bg-amber-50/80 dark:bg-amber-950/25 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <div className="font-semibold">
              Recommended Stage Sequence Advisory
            </div>
            <ul className="list-disc pl-4 space-y-0.5">
              {totals.dependencyWarnings.map((warning, idx) => (
                <li key={idx}>{warning}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 4 Progressive Upgrade Stages */}
      <div className="space-y-5">
        {roadmap.stages.map((stage) => {
          const completedInStage = stage.steps.filter((s) =>
            currentVehicleState.completedStepIds.includes(s.id)
          ).length;

          return (
            <div
              key={stage.id}
              data-testid={`upgrade-stage-card-${stage.id}`}
              className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden"
            >
              <div className="px-4 py-3 bg-slate-50 dark:bg-[#0E121A] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      {stage.shortLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{stage.recommendedOrderNote}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {stage.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {stage.engineeringObjective}
                  </p>
                </div>

                <div className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {completedInStage === stage.steps.length && stage.steps.length > 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Stage Complete ({completedInStage}/{stage.steps.length})</span>
                    </span>
                  ) : (
                    <span>
                      {completedInStage} / {stage.steps.length} selected
                    </span>
                  )}
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {stage.steps.map((step) => {
                  const checked = currentVehicleState.completedStepIds.includes(step.id);
                  const matchesGoal = step.recommendedForGoals.includes(
                    currentVehicleState.activeGoalPreset
                  );

                  return (
                    <div
                      key={step.id}
                      className={`p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors ${
                        checked
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/15'
                          : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          data-testid={`upgrade-step-checkbox-${step.id}`}
                          checked={checked}
                          onChange={() => handleToggleStep(step.id)}
                          className="mt-1 w-4 h-4 rounded accent-[#C93B2B] cursor-pointer shrink-0"
                        />
                        <div className="space-y-1 text-xs">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {step.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <span>{step.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{step.warrantyImpact}</span>
                            {matchesGoal && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#C93B2B] dark:text-[#EF5340] font-medium">
                                  Goal Match
                                </span>
                              </>
                            )}
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            SA Workshop / Parts: {step.saSupplierOrTunerNote}
                          </div>
                        </div>
                      </label>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pl-7 sm:pl-0 shrink-0 text-right">
                        <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatZar(step.estimatedCostZar)}
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                          {step.powerGainKw > 0 && (
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              +{step.powerGainKw} kW
                            </span>
                          )}
                          {step.torqueGainNm > 0 && (
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              +{step.torqueGainNm} Nm
                            </span>
                          )}
                          {step.zeroTo100DeltaSec !== 0 && (
                            <span>
                              {step.zeroTo100DeltaSec > 0 ? '+' : ''}
                              {step.zeroTo100DeltaSec.toFixed(2)}s 0-100
                            </span>
                          )}
                          {step.weightDeltaKg !== 0 && (
                            <span>
                              {step.weightDeltaKg > 0 ? '+' : ''}
                              {step.weightDeltaKg} kg
                            </span>
                          )}
                          {step.isCustomUserStep && (
                            <button
                              type="button"
                              aria-label={`Delete custom upgrade '${step.title}'`}
                              onClick={() => handleRemoveCustomStep(step.id)}
                              className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline cursor-pointer ml-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Owner Upgrade Step Form */}
      <form
        data-testid="custom-upgrade-form"
        onSubmit={handleAddCustomUpgrade}
        noValidate
        className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3"
      >
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Add Custom Upgrade Part or Workshop Quote
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Include bespoke local modifications (e.g. forged wheels, ethanol flex-fuel sensor, or long-range tank) in your cumulative build sheet.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor={`custom-upg-title-${vehicle.id}`}
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Part / Modification Name
            </label>
            <input
              id={`custom-upg-title-${vehicle.id}`}
              data-testid="custom-upgrade-title-input"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g. Flex-Fuel Ethanol Sensor Kit"
              className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor={`custom-upg-stage-${vehicle.id}`}
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Target Stage
            </label>
            <select
              id={`custom-upg-stage-${vehicle.id}`}
              data-testid="custom-upgrade-stage-select"
              value={customStageId}
              onChange={(e) => setCustomStageId(e.target.value as UpgradeStageId)}
              className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              <option value="stage-0">Stage 0 (Foundation)</option>
              <option value="stage-1">Stage 1 (OEM+)</option>
              <option value="stage-2">Stage 2 (Hardware)</option>
              <option value="stage-3">Stage 3 (Halo Build)</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor={`custom-upg-cat-${vehicle.id}`}
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              System
            </label>
            <select
              id={`custom-upg-cat-${vehicle.id}`}
              value={customCategory}
              onChange={(e) =>
                setCustomCategory(e.target.value as UpgradeSystemCategory)
              }
              className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              {UPGRADE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor={`custom-upg-cost-${vehicle.id}`}
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Est. Cost (ZAR)
            </label>
            <input
              id={`custom-upg-cost-${vehicle.id}`}
              data-testid="custom-upgrade-cost-input"
              type="number"
              min={1}
              value={customCostZar}
              onChange={(e) => setCustomCostZar(e.target.value)}
              placeholder="14500"
              className="w-full px-3 py-1.5 text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-900 dark:text-white tabular-nums"
            />
          </div>

          <div className="lg:col-span-1">
            <label
              htmlFor={`custom-upg-kw-${vehicle.id}`}
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              +kW
            </label>
            <input
              id={`custom-upg-kw-${vehicle.id}`}
              data-testid="custom-upgrade-kw-input"
              type="number"
              min={0}
              value={customPowerGainKw}
              onChange={(e) => setCustomPowerGainKw(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-900 dark:text-white tabular-nums"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              data-testid="custom-upgrade-submit-btn"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Upgrade</span>
            </button>
          </div>
        </div>

        {customFormError && (
          <p
            data-testid="custom-upgrade-error"
            role="alert"
            className="text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {customFormError}
          </p>
        )}
      </form>
    </section>
  );
}
