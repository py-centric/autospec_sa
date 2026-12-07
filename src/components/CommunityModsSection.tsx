import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Plus,
  ThumbsUp,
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
  COMMUNITY_MODS_STORAGE_KEY,
  CommunityModCategory,
  CommunityModFilterCategory,
  CommunityModItem,
  CommunityModSortMode,
  computeSelectedModsBuildSummary,
  filterAndSortCommunityMods,
  getCommunityModsForVehicle,
  NewCommunityModDraft,
  SA_REPUTABLE_TUNING_SHOPS,
  validateNewCommunityModDraft,
  WarrantyImpactTier,
} from '../utils/communityModsFeed';

interface CommunityModsSectionProps {
  vehicle: VehicleListing;
  unitSystem?: UnitSystemConfig;
  onOpenUpgradeRoadmap?: () => void;
}

interface StoredCommunityModsState {
  upvotedModIds: string[];
  selectedBuildByVehicle: Record<string, string[]>;
  customMods: CommunityModItem[];
}

const FILTER_TABS: Array<{ id: CommunityModFilterCategory; label: string }> = [
  { id: 'all', label: 'All Mods' },
  { id: 'Engine & ECU', label: 'Engine & ECU' },
  { id: 'Exhaust & Intake', label: 'Exhaust & Intake' },
  { id: 'Suspension & Brakes', label: 'Suspension & Brakes' },
  { id: '4x4, Aero & Protection', label: '4x4, Aero & Protection' },
];

const MOD_CATEGORIES: CommunityModCategory[] = [
  'Engine & ECU',
  'Exhaust & Intake',
  'Suspension & Brakes',
  '4x4, Aero & Protection',
];

const WARRANTY_TIERS: WarrantyImpactTier[] = [
  'Warranty-Friendly',
  'Grey-Zone (Dealer Discretion)',
  'Drivetrain Plan Risk',
];

function loadStoredCommunityState(): StoredCommunityModsState {
  if (typeof window === 'undefined') {
    return { upvotedModIds: [], selectedBuildByVehicle: {}, customMods: [] };
  }
  try {
    const raw = window.localStorage.getItem(COMMUNITY_MODS_STORAGE_KEY);
    if (!raw) {
      return { upvotedModIds: [], selectedBuildByVehicle: {}, customMods: [] };
    }
    const parsed = JSON.parse(raw) as Partial<StoredCommunityModsState>;
    return {
      upvotedModIds: Array.isArray(parsed.upvotedModIds) ? parsed.upvotedModIds : [],
      selectedBuildByVehicle:
        parsed.selectedBuildByVehicle && typeof parsed.selectedBuildByVehicle === 'object'
          ? parsed.selectedBuildByVehicle
          : {},
      customMods: Array.isArray(parsed.customMods) ? parsed.customMods : [],
    };
  } catch {
    return { upvotedModIds: [], selectedBuildByVehicle: {}, customMods: [] };
  }
}

export function CommunityModsSection({
  vehicle,
  unitSystem = DEFAULT_UNIT_SYSTEM,
  onOpenUpgradeRoadmap,
}: CommunityModsSectionProps) {
  const [storedState, setStoredState] = useState<StoredCommunityModsState>(() =>
    loadStoredCommunityState()
  );
  const [activeCategory, setActiveCategory] =
    useState<CommunityModFilterCategory>('all');
  const [sortMode, setSortMode] = useState<CommunityModSortMode>('popular');
  const [warrantySafeOnly, setWarrantySafeOnly] = useState<boolean>(false);
  const [showSubmitForm, setShowSubmitForm] = useState<boolean>(false);

  useEffect(() => {
    setActiveCategory('all');
    setWarrantySafeOnly(false);
    setShowSubmitForm(false);
  }, [vehicle.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        COMMUNITY_MODS_STORAGE_KEY,
        JSON.stringify(storedState)
      );
    } catch {
      // Ignore storage quota errors in private browsing contexts
    }
  }, [storedState]);

  const suite = useMemo(
    () => getCommunityModsForVehicle(vehicle, storedState.customMods),
    [vehicle, storedState.customMods]
  );

  const defaultShopId = suite.recommendedShops[0]?.id ?? 'ats-motorsport';

  const [draft, setDraft] = useState<NewCommunityModDraft>({
    title: '',
    partBrands: '',
    category: 'Exhaust & Intake',
    estimatedCostZarInput: '',
    measurableBenefitLabel: '',
    communitySummary: '',
    warrantyImpact: 'Warranty-Friendly',
    recommendedShopId: defaultShopId,
    ownerHandle: '',
    ownerRegion: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setDraft((prev) => ({
      ...prev,
      recommendedShopId: suite.recommendedShops[0]?.id ?? 'ats-motorsport',
    }));
    setFormErrors({});
  }, [suite.recommendedShops, vehicle.id]);

  const upvoteOverrides = useMemo(() => {
    const upvotedSet = new Set(storedState.upvotedModIds);
    const map: Record<string, number> = {};
    for (const mod of suite.mods) {
      map[mod.id] = mod.ownerUpvotes + (upvotedSet.has(mod.id) ? 1 : 0);
    }
    return map;
  }, [storedState.upvotedModIds, suite.mods]);

  const visibleMods = useMemo(
    () =>
      filterAndSortCommunityMods(suite.mods, {
        category: activeCategory,
        sortMode,
        warrantySafeOnly,
        upvoteOverrides,
      }),
    [suite.mods, activeCategory, sortMode, warrantySafeOnly, upvoteOverrides]
  );

  const selectedModIds = useMemo(
    () => storedState.selectedBuildByVehicle[vehicle.id] ?? [],
    [storedState.selectedBuildByVehicle, vehicle.id]
  );

  const buildSummary = useMemo(
    () => computeSelectedModsBuildSummary(suite.mods, selectedModIds),
    [suite.mods, selectedModIds]
  );

  const toggleUpvote = (modId: string) => {
    setStoredState((prev) => {
      const exists = prev.upvotedModIds.includes(modId);
      const nextIds = exists
        ? prev.upvotedModIds.filter((id) => id !== modId)
        : [...prev.upvotedModIds, modId];
      return { ...prev, upvotedModIds: nextIds };
    });
  };

  const toggleBuildSelection = (modId: string) => {
    setStoredState((prev) => {
      const current = prev.selectedBuildByVehicle[vehicle.id] ?? [];
      const exists = current.includes(modId);
      const updated = exists
        ? current.filter((id) => id !== modId)
        : [...current, modId];
      return {
        ...prev,
        selectedBuildByVehicle: {
          ...prev.selectedBuildByVehicle,
          [vehicle.id]: updated,
        },
      };
    });
  };

  const clearBuildSelection = () => {
    setStoredState((prev) => ({
      ...prev,
      selectedBuildByVehicle: {
        ...prev.selectedBuildByVehicle,
        [vehicle.id]: [],
      },
    }));
  };

  const handleSubmitNewMod = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateNewCommunityModDraft(draft);
    if (!validation.valid || !validation.parsedCostZar) {
      setFormErrors(validation.errors);
      return;
    }

    const newEntry: CommunityModItem = {
      id: `user-mod-${vehicle.id}-${Date.now()}`,
      vehicleId: vehicle.id,
      title: draft.title.trim(),
      partBrands: draft.partBrands.trim(),
      category: draft.category,
      estimatedPartsAndFitmentZar: validation.parsedCostZar,
      fitmentHours: 2.0,
      gainKw: 0,
      gainNm: 0,
      weightDeltaKg: 0,
      measurableBenefitLabel: draft.measurableBenefitLabel.trim(),
      warrantyImpact: draft.warrantyImpact,
      saFuelAndAltitudeNote:
        'Community-submitted South African owner build log (95 RON / local road conditions).',
      communitySummary: draft.communitySummary.trim(),
      ownerUpvotes: 1,
      verifiedOwnerHandle: draft.ownerHandle.trim() || 'SA_Owner_Tip',
      verifiedOwnerRegion: draft.ownerRegion.trim() || 'South Africa',
      recommendedShopIds: [draft.recommendedShopId],
      isUserSubmitted: true,
    };

    setStoredState((prev) => ({
      ...prev,
      upvotedModIds: [...prev.upvotedModIds, newEntry.id],
      customMods: [newEntry, ...prev.customMods],
    }));

    setDraft({
      title: '',
      partBrands: '',
      category: 'Exhaust & Intake',
      estimatedCostZarInput: '',
      measurableBenefitLabel: '',
      communitySummary: '',
      warrantyImpact: 'Warranty-Friendly',
      recommendedShopId: defaultShopId,
      ownerHandle: '',
      ownerRegion: '',
    });
    setFormErrors({});
    setActiveCategory('all');
    setWarrantySafeOnly(false);
    setShowSubmitForm(false);
  };

  const warrantyColorClass = (tier: WarrantyImpactTier) => {
    if (tier === 'Warranty-Friendly') {
      return 'text-emerald-700 dark:text-emerald-400';
    }
    if (tier === 'Grey-Zone (Dealer Discretion)') {
      return 'text-amber-700 dark:text-amber-400';
    }
    return 'text-[#C93B2B] dark:text-[#EF5340]';
  };

  return (
    <section
      data-testid="community-mods-section"
      aria-labelledby={`community-mods-heading-${vehicle.id}`}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5"
    >
      {/* Header & Top Action */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{suite.platformLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {suite.mods.length} Owner-Proven Mods
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {suite.warrantySafeCount} Warranty-Friendly
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {suite.recommendedShops.length} Local SA Tuning Shops
            </span>
          </div>

          <h3
            id={`community-mods-heading-${vehicle.id}`}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
          >
            <Wrench
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
              aria-hidden="true"
            />
            <span>
              Community Mods - {vehicle.brand} {vehicle.model}
            </span>
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            Popular third-party aftermarket modifications run by South African{' '}
            {vehicle.brand} {vehicle.model} owners - calibrated for local 95 RON pump fuel, Highveld altitude, and regional road conditions, with direct links to reputable SA workshops.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenUpgradeRoadmap && (
            <button
              type="button"
              onClick={onOpenUpgradeRoadmap}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Staged Upgrade Planner
            </button>
          )}
          <button
            type="button"
            data-testid="community-mods-toggle-submit-btn"
            aria-expanded={showSubmitForm}
            onClick={() => setShowSubmitForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{showSubmitForm ? 'Cancel Mod Tip' : 'Share SA Mod Tip'}</span>
          </button>
        </div>
      </div>

      {/* Optional Owner Mod Submission Form */}
      {showSubmitForm && (
        <form
          data-testid="community-mods-submit-form"
          onSubmit={handleSubmitNewMod}
          noValidate
          className="border-b border-slate-200 dark:border-slate-800 pb-5 space-y-3.5 text-xs"
        >
          <div className="font-semibold text-slate-900 dark:text-white">
            Submit an Aftermarket Modification for {vehicle.brand} {vehicle.model}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label
                htmlFor={`mod-title-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                Modification / Part Name *
              </label>
              <input
                id={`mod-title-${vehicle.id}`}
                data-testid="community-mod-input-title"
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g., Billet Dogbone Mount Insert or Intercooler Kit"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              />
              {formErrors.title && (
                <p className="text-[11px] text-[#C93B2B] dark:text-[#EF5340]">
                  {formErrors.title}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`mod-brand-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                Aftermarket Brand *
              </label>
              <input
                id={`mod-brand-${vehicle.id}`}
                data-testid="community-mod-input-brand"
                type="text"
                value={draft.partBrands}
                onChange={(e) => setDraft({ ...draft, partBrands: e.target.value })}
                placeholder="e.g., RacingLine / ARB / Akrapovič"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              />
              {formErrors.partBrands && (
                <p className="text-[11px] text-[#C93B2B] dark:text-[#EF5340]">
                  {formErrors.partBrands}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`mod-cost-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                SA Parts + Fitment (ZAR) *
              </label>
              <input
                id={`mod-cost-${vehicle.id}`}
                data-testid="community-mod-input-cost"
                type="text"
                inputMode="numeric"
                value={draft.estimatedCostZarInput}
                onChange={(e) =>
                  setDraft({ ...draft, estimatedCostZarInput: e.target.value })
                }
                placeholder="e.g., 14500"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 font-mono text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              />
              {formErrors.estimatedCostZarInput && (
                <p className="text-[11px] text-[#C93B2B] dark:text-[#EF5340]">
                  {formErrors.estimatedCostZarInput}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                htmlFor={`mod-category-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                System Category
              </label>
              <select
                id={`mod-category-${vehicle.id}`}
                value={draft.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    category: e.target.value as CommunityModCategory,
                  })
                }
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              >
                {MOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`mod-warranty-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                Service / Warranty Impact
              </label>
              <select
                id={`mod-warranty-${vehicle.id}`}
                value={draft.warrantyImpact}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    warrantyImpact: e.target.value as WarrantyImpactTier,
                  })
                }
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              >
                {WARRANTY_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`mod-shop-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                SA Fitment / Tuning Shop *
              </label>
              <select
                id={`mod-shop-${vehicle.id}`}
                data-testid="community-mod-select-shop"
                value={draft.recommendedShopId}
                onChange={(e) =>
                  setDraft({ ...draft, recommendedShopId: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              >
                {Object.values(SA_REPUTABLE_TUNING_SHOPS)
                  .filter((s) => s.supportedCategories.includes(vehicle.category))
                  .map((shop) => (
                    <option key={shop.id} value={shop.id}>
                      {shop.name} ({shop.city})
                    </option>
                  ))}
              </select>
              {formErrors.recommendedShopId && (
                <p className="text-[11px] text-[#C93B2B] dark:text-[#EF5340]">
                  {formErrors.recommendedShopId}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                htmlFor={`mod-benefit-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                Measurable Benefit / Dyno Gain *
              </label>
              <input
                id={`mod-benefit-${vehicle.id}`}
                data-testid="community-mod-input-benefit"
                type="text"
                value={draft.measurableBenefitLabel}
                onChange={(e) =>
                  setDraft({ ...draft, measurableBenefitLabel: e.target.value })
                }
                placeholder="e.g., +15 kW or -25 mm ride height"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              />
              {formErrors.measurableBenefitLabel && (
                <p className="text-[11px] text-[#C93B2B] dark:text-[#EF5340]">
                  {formErrors.measurableBenefitLabel}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`mod-handle-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                Your Handle (Optional)
              </label>
              <input
                id={`mod-handle-${vehicle.id}`}
                type="text"
                value={draft.ownerHandle}
                onChange={(e) =>
                  setDraft({ ...draft, ownerHandle: e.target.value })
                }
                placeholder="e.g., Sipho_GP"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`mod-region-${vehicle.id}`}
                className="block font-medium text-slate-700 dark:text-slate-300"
              >
                City / Province (Optional)
              </label>
              <input
                id={`mod-region-${vehicle.id}`}
                type="text"
                value={draft.ownerRegion}
                onChange={(e) =>
                  setDraft({ ...draft, ownerRegion: e.target.value })
                }
                placeholder="e.g., Centurion, GP"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`mod-summary-${vehicle.id}`}
              className="block font-medium text-slate-700 dark:text-slate-300"
            >
              Real-World Fitment & Driving Notes *
            </label>
            <textarea
              id={`mod-summary-${vehicle.id}`}
              data-testid="community-mod-input-summary"
              rows={2}
              value={draft.communitySummary}
              onChange={(e) =>
                setDraft({ ...draft, communitySummary: e.target.value })
              }
              placeholder="Share NVH, Highveld 95 RON fuel behavior, or daily drivability impressions..."
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
            />
            {formErrors.communitySummary && (
              <p className="text-[11px] text-[#C93B2B] dark:text-[#EF5340]">
                {formErrors.communitySummary}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowSubmitForm(false);
                setFormErrors({});
              }}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="community-mod-submit-save-btn"
              className="px-4 py-1.5 rounded-md bg-[#C93B2B] text-white font-semibold hover:bg-[#b03224] transition-colors cursor-pointer whitespace-nowrap"
            >
              Post to Community Feed
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs, Warranty Toggle & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter community modifications by category"
          className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A]"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`community-mods-filter-${tab.id}`}
                aria-pressed={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#1A2130] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              data-testid="community-mods-warranty-safe-toggle"
              checked={warrantySafeOnly}
              onChange={(e) => setWarrantySafeOnly(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-[#C93B2B] focus:ring-[#C93B2B]"
            />
            <span>Warranty-Friendly Only</span>
          </label>

          <div className="inline-flex items-center gap-1.5">
            <label
              htmlFor={`community-mods-sort-${vehicle.id}`}
              className="text-slate-500 dark:text-slate-400 whitespace-nowrap"
            >
              Sort:
            </label>
            <select
              id={`community-mods-sort-${vehicle.id}`}
              data-testid="community-mods-sort-select"
              value={sortMode}
              onChange={(e) =>
                setSortMode(e.target.value as CommunityModSortMode)
              }
              className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] px-2.5 py-1 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
            >
              <option value="popular">Most Popular in SA</option>
              <option value="price-asc">Cost: Low to High</option>
              <option value="impact-desc">Highest Performance / Gain</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Selected Mods Build Estimate Bar (if user has shortlisted mods) */}
      {buildSummary.selectedCount > 0 && (
        <div
          data-testid="community-mods-build-summary"
          className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 rounded-md bg-slate-50 dark:bg-[#0E121A] text-xs"
        >
          <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-200">
            <span className="font-semibold text-slate-900 dark:text-white">
              Shortlisted Community Build ({buildSummary.selectedCount}{' '}
              {buildSummary.selectedCount === 1 ? 'mod' : 'mods'})
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
              {formatZar(buildSummary.totalZar)} est. installed
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              ~{buildSummary.totalFitmentHours} hrs workshop labour
            </span>
            {(buildSummary.totalGainKw > 0 || buildSummary.totalGainNm > 0) && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  +{formatPowerUnit(buildSummary.totalGainKw, undefined, unitSystem)} / +
                  {formatTorqueUnit(buildSummary.totalGainNm, unitSystem)}
                </span>
              </>
            )}
            {buildSummary.hasWarrantyRisk && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 dark:text-amber-400">
                  Check OEM drivetrain plan terms
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={clearBuildSelection}
            className="text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer whitespace-nowrap"
          >
            Reset Shortlist
          </button>
        </div>
      )}

      {/* Community Mods Feed */}
      {visibleMods.length === 0 ? (
        <div className="py-8 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
          <p>
            No community modifications match the selected category and warranty filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setWarrantySafeOnly(false);
            }}
            className="font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
          >
            Show All {suite.mods.length} Community Mods
          </button>
        </div>
      ) : (
        <div
          data-testid="community-mods-feed-list"
          className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800"
        >
          {visibleMods.map((mod) => {
            const votes = upvoteOverrides[mod.id] ?? mod.ownerUpvotes;
            const hasUpvoted = storedState.upvotedModIds.includes(mod.id);
            const isShortlisted = selectedModIds.includes(mod.id);
            const isTopPopular = mod.id === suite.mostPopularModId;
            const modShops = mod.recommendedShopIds
              .map((sid) => SA_REPUTABLE_TUNING_SHOPS[sid])
              .filter(Boolean);

            return (
              <article
                key={mod.id}
                data-testid={`community-mod-card-${mod.id}`}
                className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                {/* Left 8 cols: Mod Identity, Benefit, SA Notes & Linked Shops */}
                <div className="lg:col-span-8 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {mod.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.partBrands}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-medium ${warrantyColorClass(mod.warrantyImpact)}`}>
                      {mod.warrantyImpact}
                    </span>
                    {isTopPopular && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          #1 Most Installed by SA Owners
                        </span>
                      </>
                    )}
                    {mod.isUserSubmitted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          New Community Tip
                        </span>
                      </>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h4>

                  <div className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {mod.measurableBenefitLabel}
                    {(mod.gainKw > 0 || mod.gainNm > 0) && (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {' '}
                        (+{formatPowerUnit(mod.gainKw, undefined, unitSystem)}
                        {mod.gainNm > 0
                          ? ` / +${formatTorqueUnit(mod.gainNm, unitSystem)}`
                          : ''}
                        )
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mod.communitySummary}
                  </p>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    <strong className="font-medium text-slate-700 dark:text-slate-300">
                      SA Fuel & Road Context:
                    </strong>{' '}
                    {mod.saFuelAndAltitudeNote}
                  </p>

                  {/* Owner Attribution + Direct SA Tuning Shop Links */}
                  <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Logged by{' '}
                      <strong className="text-slate-700 dark:text-slate-300">
                        @{mod.verifiedOwnerHandle}
                      </strong>{' '}
                      ({mod.verifiedOwnerRegion})
                    </span>

                    {modShops.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span>SA Fitment:</span>
                          {modShops.map((shop) => (
                            <a
                              key={shop.id}
                              href={shop.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline whitespace-nowrap"
                            >
                              <span>{shop.name}</span>
                              <ArrowUpRight
                                className="w-3 h-3 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          ))}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right 4 cols: Installed Cost, Fitment Time, Upvote & Shortlist Actions */}
                <div className="lg:col-span-4 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-1 lg:pt-0">
                  <div className="lg:text-right">
                    <div className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatZar(mod.estimatedPartsAndFitmentZar)}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      Est. SA parts + ~{mod.fitmentHours.toFixed(1)} hr fitment
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center lg:justify-end gap-2">
                    <button
                      type="button"
                      data-testid={`community-mod-upvote-${mod.id}`}
                      aria-pressed={hasUpvoted}
                      aria-label={`Recommend ${mod.title} (${votes} South African owners)`}
                      onClick={() => toggleUpvote(mod.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        hasUpvoted
                          ? 'border-[#C93B2B] dark:border-[#EF5340] text-[#C93B2B] dark:text-[#EF5340] bg-red-50/40 dark:bg-red-950/20'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{votes}</span>
                    </button>

                    <button
                      type="button"
                      data-testid={`community-mod-shortlist-${mod.id}`}
                      aria-pressed={isShortlisted}
                      onClick={() => toggleBuildSelection(mod.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isShortlisted
                          ? 'border-emerald-600 dark:border-emerald-500 text-emerald-800 dark:text-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/30'
                          : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      {isShortlisted && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{isShortlisted ? 'Shortlisted' : 'Add to Build'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Reputable Local South African Tuning & Fitment Shops Directory */}
      <div
        data-testid="community-mods-sa-shops-directory"
        className="space-y-3 pt-1"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <MapPin
                className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
                aria-hidden="true"
              />
              <span>
                Reputable Local SA Tuning & Fitment Shops for {vehicle.brand}
              </span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Established South African performance ateliers, 4WD dyno labs, and specialist outfitters supporting {vehicle.brand} {vehicle.model} hardware.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold min-w-[185px]">
                  Workshop & SA Region
                </th>
                <th className="py-2 px-3 font-semibold min-w-[270px]">
                  Platform Specialties & Hardware Brands
                </th>
                <th className="py-2 px-3 font-semibold min-w-[210px]">
                  Dyno & Technical Capabilities
                </th>
                <th className="py-2 pl-3 font-semibold text-right whitespace-nowrap">
                  Website
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {suite.recommendedShops.map((shop) => (
                <tr
                  key={shop.id}
                  data-testid={`sa-tuning-shop-row-${shop.id}`}
                  className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/25 transition-colors"
                >
                  <td className="py-3 pr-3 space-y-0.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {shop.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {shop.city} · {shop.province}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                    {shop.specialtySummary}
                  </td>

                  <td className="py-3 px-3 text-[11px] text-slate-600 dark:text-slate-300">
                    {shop.equipmentAndAccreditations}
                  </td>

                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <a
                      href={shop.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`sa-tuning-shop-link-${shop.id}`}
                      aria-label={`Visit ${shop.name} website (${shop.city})`}
                      className="inline-flex items-center gap-1 font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline whitespace-nowrap"
                    >
                      <span>Visit Shop</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
