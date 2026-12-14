import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Bookmark,
  CarFront,
  Check,
  Flag,
  GitCompare,
  Plus,
  X,
} from 'lucide-react';
import { VehicleListing, ViewPersona } from '../types/vehicle';
import type { DetailTab } from './VehicleDetailModal';
import {
  calculateOwnershipBreakdown,
  formatPowertrainLabel,
  formatZar,
  getActiveRecalls,
  getDiscountAmount,
  getEffectivePrice,
  getVehicleUserRating,
} from '../utils/calculations';
import {
  calculatePowerToWeight,
  computeVehicleDrivabilityScore,
  DEFAULT_UNIT_SYSTEM,
  formatDistanceKmUnit,
  formatEfficiencyWithUnits,
  formatPowerUnit,
  formatTorqueUnit,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import {
  buildQuickCompareRows,
  pickDefaultComparisonRival,
} from '../utils/quickViewCompare';

interface VehicleQuickViewModalProps {
  vehicle: VehicleListing;
  allVehicles: VehicleListing[];
  persona: ViewPersona;
  unitSystem?: UnitSystemConfig;
  compareIds: string[];
  isSaved: boolean;
  annualKmEstimate?: number;
  onClose: () => void;
  onToggleCompare: (vehicleId: string) => void;
  onCompareWithRival: (primaryId: string, rivalId: string) => void;
  onToggleSave: (vehicleId: string) => void;
  onOpenFullSpecs: (vehicle: VehicleListing, initialTab?: DetailTab, trimId?: string) => void;
}

const LISTING_TYPE_LABEL: Record<VehicleListing['listingType'], string> = {
  new: 'New SA Showroom',
  demo: 'Demo Special',
  preowned: 'Pre-Owned',
};

export function VehicleQuickViewModal({
  vehicle,
  allVehicles,
  persona,
  unitSystem = DEFAULT_UNIT_SYSTEM,
  compareIds,
  isSaved,
  annualKmEstimate = 18000,
  onClose,
  onToggleCompare,
  onCompareWithRival,
  onToggleSave,
  onOpenFullSpecs,
}: VehicleQuickViewModalProps) {
  const [imgError, setImgError] = useState(false);
  const [selectedTrimId, setSelectedTrimId] = useState<string>(
    vehicle.trims[0]?.id ?? ''
  );

  const defaultRival = useMemo(
    () => pickDefaultComparisonRival(vehicle, allVehicles, compareIds),
    [vehicle, allVehicles, compareIds]
  );

  const [rivalId, setRivalId] = useState<string>(defaultRival?.id ?? '');

  useEffect(() => {
    setImgError(false);
    setSelectedTrimId(vehicle.trims[0]?.id ?? '');
    const nextRival = pickDefaultComparisonRival(vehicle, allVehicles, compareIds);
    setRivalId(nextRival?.id ?? '');
  }, [vehicle.id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const activeTrim =
    vehicle.trims.find((t) => t.id === selectedTrimId) ?? vehicle.trims[0];
  const effectivePrice =
    activeTrim?.specialPriceZar ?? activeTrim?.priceZar ?? getEffectivePrice(vehicle);
  const listPrice = activeTrim?.priceZar ?? vehicle.basePriceZar;
  const discount =
    activeTrim?.specialPriceZar && activeTrim.specialPriceZar < activeTrim.priceZar
      ? activeTrim.priceZar - activeTrim.specialPriceZar
      : getDiscountAmount(vehicle);

  const effectiveKw = activeTrim?.powerKw ?? vehicle.powerKw;
  const effectiveHp = Math.round(effectiveKw * 1.341);
  const effectiveNm = activeTrim?.torqueNm ?? vehicle.torqueNm;
  const effectiveGearbox = activeTrim?.gearbox ?? vehicle.gearbox;
  const effectiveDrivetrain = activeTrim?.drivetrain ?? vehicle.drivetrain;

  const isCompared = compareIds.includes(vehicle.id);
  const activeRecalls = useMemo(() => getActiveRecalls(vehicle), [vehicle]);
  const userRating = useMemo(() => getVehicleUserRating(vehicle), [vehicle]);
  const drivability = useMemo(() => computeVehicleDrivabilityScore(vehicle), [vehicle]);
  const ptw = useMemo(
    () =>
      calculatePowerToWeight(
        effectiveKw,
        effectiveHp,
        vehicle.performance.kerbWeightKg,
        unitSystem
      ),
    [effectiveKw, effectiveHp, vehicle.performance.kerbWeightKg, unitSystem]
  );

  const ownership = useMemo(
    () =>
      calculateOwnershipBreakdown(vehicle, {
        annualKm: annualKmEstimate,
        ownershipYears: 5,
        selectedAddonIds: [],
      }),
    [vehicle, annualKmEstimate]
  );

  const rivalOptions = useMemo(
    () => allVehicles.filter((item) => item.id !== vehicle.id),
    [allVehicles, vehicle.id]
  );

  const selectedRival = useMemo(
    () =>
      rivalOptions.find((item) => item.id === rivalId) ??
      defaultRival ??
      rivalOptions[0] ??
      null,
    [rivalOptions, rivalId, defaultRival]
  );

  const quickCompareRows = useMemo(
    () =>
      selectedRival
        ? buildQuickCompareRows(vehicle, selectedRival, activeTrim, unitSystem)
        : [],
    [vehicle, selectedRival, activeTrim, unitSystem]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-modal-title"
      data-testid="vehicle-quick-view-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs p-0 sm:p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-4xl max-h-[92vh] flex flex-col bg-white dark:bg-[#131822] text-slate-900 dark:text-slate-100 rounded-t-xl sm:rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                Quick View
              </span>
              <span aria-hidden="true">·</span>
              <span>{LISTING_TYPE_LABEL[vehicle.listingType]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                {formatPowertrainLabel(vehicle)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{vehicle.dealerLocation}</span>
            </div>
            <h2
              id="quick-view-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight mt-0.5"
            >
              {vehicle.year} {vehicle.brand} {vehicle.model}
            </h2>
          </div>

          <button
            type="button"
            data-testid="quick-view-close-btn"
            onClick={onClose}
            aria-label="Close quick view modal"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Primary Split: Photo + Trim Selector (Left) | Pricing & 6 Key Specs (Right) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Left Media & Trim Switcher */}
            <div className="md:col-span-5 space-y-3">
              <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800">
                {!imgError ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={vehicle.imageUrl}
                    alt={`${vehicle.year} ${vehicle.brand} ${vehicle.model}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-slate-400">
                    {vehicle.category === 'motorbike' ? (
                      <Bike className="w-10 h-10" />
                    ) : (
                      <CarFront className="w-10 h-10" />
                    )}
                    <span className="text-xs font-medium text-center">
                      {vehicle.brand} {vehicle.model}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-mono tabular-nums">
                  {userRating.rating.toFixed(1)}/5 ({userRating.reviewCount} SA reviews)
                </span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  Drivability {drivability.overallScore}/100
                </span>
              </div>

              {activeRecalls.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenFullSpecs(vehicle, 'recalls', activeTrim?.id)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-[#C93B2B]/40 bg-[#C93B2B]/5 dark:bg-[#EF5340]/10 text-xs text-[#C93B2B] dark:text-[#EF5340] font-semibold hover:bg-[#C93B2B]/10 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Flag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {activeRecalls.length} active SA recall{activeRecalls.length > 1 ? 's' : ''}
                    </span>
                  </span>
                  <span>Inspect →</span>
                </button>
              )}

              {/* Interactive Trim Selector */}
              {vehicle.trims.length > 1 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Select Trim Spec
                  </div>
                  <div
                    role="group"
                    aria-label="Quick view trim selector"
                    className="flex flex-wrap gap-1.5"
                  >
                    {vehicle.trims.map((trim) => {
                      const active = trim.id === activeTrim?.id;
                      return (
                        <button
                          key={trim.id}
                          type="button"
                          data-testid={`quick-view-trim-${trim.id}`}
                          onClick={() => setSelectedTrimId(trim.id)}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {trim.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Pricing, Summary & Core Spec Grid */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {activeTrim ? `${activeTrim.name} · ` : ''}SA Retail Price (incl. VAT)
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span
                      data-testid="quick-view-price"
                      className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums"
                    >
                      {formatZar(effectivePrice)}
                    </span>
                    {discount > 0 && (
                      <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                        {formatZar(listPrice)}
                      </span>
                    )}
                  </div>
                </div>
                {discount > 0 && (
                  <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Save {formatZar(discount)}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {persona === 'enthusiast'
                  ? `${vehicle.engineCode} · ${vehicle.everydaySummary}`
                  : vehicle.everydaySummary}
              </p>

              {/* 6-Metric Spec Grid */}
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800">
                  <dt className="text-slate-500 dark:text-slate-400">Power &amp; Torque</dt>
                  <dd
                    data-testid="quick-view-power"
                    className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums"
                  >
                    {formatPowerUnit(effectiveKw, effectiveHp, unitSystem)}
                  </dd>
                  <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatTorqueUnit(effectiveNm, unitSystem)}
                  </dd>
                </div>

                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800">
                  <dt className="text-slate-500 dark:text-slate-400">0-100 / Top Speed</dt>
                  <dd className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {vehicle.performance.zeroTo100Sec}s
                  </dd>
                  <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {vehicle.performance.topSpeedKmh} km/h
                  </dd>
                </div>

                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800">
                  <dt className="text-slate-500 dark:text-slate-400">Efficiency &amp; Range</dt>
                  <dd className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {formatEfficiencyWithUnits(vehicle, unitSystem)}
                  </dd>
                  <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatDistanceKmUnit(vehicle.claimedRangeKm, unitSystem)}
                  </dd>
                </div>

                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800">
                  <dt className="text-slate-500 dark:text-slate-400">Drivetrain</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                    {effectiveDrivetrain}
                  </dd>
                  <dd className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {effectiveGearbox.split('(')[0].trim()}
                  </dd>
                </div>

                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800">
                  <dt className="text-slate-500 dark:text-slate-400">Kerb Mass &amp; P/W</dt>
                  <dd className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {vehicle.performance.kerbWeightKg !== null
                      ? `${vehicle.performance.kerbWeightKg.toLocaleString('en-ZA')} kg`
                      : 'Not stated by OEM'}
                  </dd>
                  <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {ptw.primaryLabel}
                  </dd>
                </div>

                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800">
                  <dt className="text-slate-500 dark:text-slate-400">Post-Plan Running</dt>
                  <dd className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {formatZar(ownership.monthlyCostAfterPlanZar)}/mo
                  </dd>
                  <dd className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {vehicle.servicePlan}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Dedicated Compare Option & Instant Head-to-Head Preview */}
          <section
            data-testid="quick-view-compare-section"
            aria-label="Quick compare option"
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-4 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <GitCompare className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                  <span>Quick Compare Option</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Add to your comparison tray ({compareIds.length}/4 selected) or benchmark directly against an SA rival.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="quick-view-toggle-compare-btn"
                  aria-pressed={isCompared}
                  onClick={() => onToggleCompare(vehicle.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B] ${
                    isCompared
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {isCompared ? (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isCompared ? 'Added to Compare' : 'Add to Compare'}</span>
                </button>

                {selectedRival && (
                  <button
                    type="button"
                    data-testid="quick-view-open-compare-btn"
                    onClick={() => onCompareWithRival(vehicle.id, selectedRival.id)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
                  >
                    <span>Open Full Side-by-Side Compare</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {selectedRival && (
              <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="quick-view-rival-select"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Compare directly against:
                  </label>
                  <select
                    id="quick-view-rival-select"
                    data-testid="quick-view-rival-select"
                    value={selectedRival.id}
                    onChange={(e) => setRivalId(e.target.value)}
                    className="min-h-[36px] max-w-full sm:max-w-xs px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-xs font-medium text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
                  >
                    {rivalOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.year} {option.brand} {option.model} ({formatZar(getEffectivePrice(option))})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822]">
                  <table
                    data-testid="quick-view-compare-table"
                    className="w-full text-left border-collapse text-xs"
                  >
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-600 dark:text-slate-400">
                        <th className="py-2 px-3 font-semibold">Metric</th>
                        <th className="py-2 px-3 font-semibold text-slate-900 dark:text-white">
                          {vehicle.brand} {vehicle.model}
                        </th>
                        <th className="py-2 px-3 font-semibold">
                          {selectedRival.brand} {selectedRival.model}
                        </th>
                        <th className="py-2 px-3 font-semibold text-right">Advantage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {quickCompareRows.map((row) => (
                        <tr key={row.id}>
                          <td className="py-2 px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {row.label}
                          </td>
                          <td
                            className={`py-2 px-3 font-mono tabular-nums whitespace-nowrap ${
                              row.winner === 'primary'
                                ? 'font-bold text-emerald-700 dark:text-emerald-400'
                                : 'font-medium text-slate-900 dark:text-white'
                            }`}
                          >
                            {row.primaryDisplay}
                          </td>
                          <td
                            className={`py-2 px-3 font-mono tabular-nums whitespace-nowrap ${
                              row.winner === 'rival'
                                ? 'font-bold text-slate-900 dark:text-white'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {row.rivalDisplay}
                          </td>
                          <td
                            className={`py-2 px-3 text-right font-mono text-[11px] tabular-nums whitespace-nowrap ${
                              row.winner === 'primary'
                                ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                                : row.winner === 'rival'
                                ? 'text-slate-500 dark:text-slate-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {row.deltaLabel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Bottom Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] shrink-0">
          <button
            type="button"
            data-testid="quick-view-save-btn"
            aria-pressed={isSaved}
            onClick={() => onToggleSave(vehicle.id)}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B] ${
              isSaved
                ? 'border-amber-500/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 shrink-0 ${isSaved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isSaved ? 'Saved to Watchlist' : 'Save to Watchlist'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Close
            </button>
            <button
              type="button"
              data-testid="quick-view-full-specs-btn"
              onClick={() => onOpenFullSpecs(vehicle, 'overview', activeTrim?.id)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
            >
              <span>Open Full Spec Sheet</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
