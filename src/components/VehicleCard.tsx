import { useState } from 'react';
import { CarFront, Bike, ArrowUpRight, Check, Plus, Flag, Bookmark, Eye } from 'lucide-react';
import { VehicleListing, ViewPersona } from '../types/vehicle';
import type { DetailTab } from './VehicleDetailModal';
import {
  calculateOwnershipBreakdown,
  CompatibilityResult,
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
  formatDimensionMmUnit,
  formatDistanceKmUnit,
  formatEfficiencyWithUnits,
  formatPowerUnit,
  formatSprintTitle,
  formatTorqueUnit,
  getChassisAlignmentAndBalance,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';
import { TranslucentStarRating } from './TranslucentStarRating';

interface VehicleCardProps {
  vehicle: VehicleListing;
  persona: ViewPersona;
  unitSystem?: UnitSystemConfig;
  isCompared: boolean;
  isSaved: boolean;
  compatibility?: CompatibilityResult;
  showCompatibility?: boolean;
  annualKmEstimate?: number;
  onSelect: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
  onQuickView?: (vehicle: VehicleListing) => void;
  onToggleCompare: (vehicleId: string) => void;
  onToggleSave: (vehicleId: string) => void;
}

const LISTING_TYPE_LABEL: Record<VehicleListing['listingType'], string> = {
  new: 'New SA Showroom',
  demo: 'Demo Special',
  preowned: 'Pre-Owned',
};

export function VehicleCard({
  vehicle,
  persona,
  unitSystem = DEFAULT_UNIT_SYSTEM,
  isCompared,
  isSaved,
  compatibility,
  showCompatibility = false,
  annualKmEstimate = 18000,
  onSelect,
  onQuickView,
  onToggleCompare,
  onToggleSave,
}: VehicleCardProps) {
  const [imgError, setImgError] = useState(false);
  const effectivePrice = getEffectivePrice(vehicle);
  const discount = getDiscountAmount(vehicle);
  const activeRecalls = getActiveRecalls(vehicle);
  const hasRecallFlag = activeRecalls.length > 0;
  const userRating = getVehicleUserRating(vehicle);
  const drivability = computeVehicleDrivabilityScore(vehicle);
  const chassis = getChassisAlignmentAndBalance(vehicle);
  const ptw = calculatePowerToWeight(
    vehicle.powerKw,
    vehicle.powerHp,
    vehicle.performance.kerbWeightKg,
    unitSystem
  );

  const ownership = calculateOwnershipBreakdown(vehicle, {
    annualKm: annualKmEstimate,
    ownershipYears: 5,
    selectedAddonIds: [],
  });

  return (
    <article
      data-testid={`vehicle-card-${vehicle.id}`}
      className="group/card hover-motion-safe flex flex-col bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md rounded-lg overflow-hidden transition-all duration-150 hover:-translate-y-0.5"
    >
      {/* 4:3 Image Frame with Overlay Badges (Active SA Recalls Flag + Direct Compare Toggle) */}
      <div className="relative aspect-[4/3] w-full bg-slate-100 dark:bg-[#0E121A] overflow-hidden border-b border-slate-200 dark:border-slate-800">
        {!imgError ? (
          <img
            loading="lazy"
            decoding="async"
            src={vehicle.imageUrl}
            alt={`${vehicle.year} ${vehicle.brand} ${vehicle.model}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover hover-motion-safe transition-transform duration-200 group-hover/card:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-slate-400 dark:text-slate-500">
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

        {/* Top-Left: Active Unaddressed SA Recalls Flag */}
        {hasRecallFlag && (
          <button
            type="button"
            onClick={() => onSelect(vehicle, 'recalls')}
            data-testid={`recall-flag-${vehicle.id}`}
            title={`${activeRecalls.length} active unaddressed SA recall(s) - click to inspect`}
            className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#0B0E14]/95 border border-[#C93B2B]/60 dark:border-[#EF5340]/70 text-slate-900 dark:text-white text-[11px] font-semibold shadow-sm hover:bg-white dark:hover:bg-[#0B0E14] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
          >
            <Flag
              className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340] fill-[#C93B2B]/20 dark:fill-[#EF5340]/20 shrink-0"
              aria-hidden="true"
            />
            <span>Recalls</span>
          </button>
        )}

        {/* Top-Right: Direct Card Compare Toggle Badge */}
        <button
          type="button"
          onClick={() => onToggleCompare(vehicle.id)}
          aria-pressed={isCompared}
          aria-label={`Quick compare ${vehicle.brand} ${vehicle.model}`}
          data-testid={`card-compare-badge-${vehicle.id}`}
          className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B] ${
            isCompared
              ? 'bg-[#C93B2B] dark:bg-[#EF5340] border-[#C93B2B] dark:border-[#EF5340] text-white'
              : 'bg-white/95 dark:bg-[#0B0E14]/95 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-[#131822]'
          }`}
        >
          {isCompared ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
          <span>{isCompared ? 'Compared' : 'Compare'}</span>
        </button>

        {/* Bottom-Left: Translucent User Star Rating */}
        <div className="absolute bottom-2.5 left-2.5">
          <TranslucentStarRating
            rating={userRating.rating}
            reviewCount={userRating.reviewCount}
            testId={`card-star-rating-${vehicle.id}`}
          />
        </div>

        {/* Bottom-Right: Drivability Score Badge */}
        <span
          data-testid={`card-drivability-badge-${vehicle.id}`}
          className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-md bg-slate-950/85 border border-white/20 text-emerald-400 font-mono text-[10.5px] font-bold shadow-xs"
          title={`${drivability.tierLabel}: ${drivability.headlineVerdict}`}
        >
          Drivability {drivability.overallScore}/100
        </span>

        {/* Center-Band Desktop Hover & Focus Quick Actions (never overlaps corner badges) */}
        <div
          data-testid={`card-hover-actions-${vehicle.id}`}
          className="hover-action-overlay no-print absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-center gap-1.5 opacity-0 pointer-events-none md:group-hover/card:opacity-100 md:group-hover/card:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto transition-opacity duration-150"
        >
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-950/85 backdrop-blur-xs border border-white/15 shadow-lg">
            {onQuickView && (
              <button
                type="button"
                data-testid={`card-hover-quick-view-${vehicle.id}`}
                onClick={() => onQuickView(vehicle)}
                className="px-2.5 py-1 rounded text-[11px] font-semibold text-white bg-[#C93B2B] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
              >
                Quick View
              </button>
            )}
            <button
              type="button"
              data-testid={`card-hover-spec-${vehicle.id}`}
              onClick={() => onSelect(vehicle, 'overview')}
              className="px-2.5 py-1 rounded text-[11px] font-semibold text-white hover:bg-[#C93B2B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Spec Sheet
            </button>
            <button
              type="button"
              data-testid={`card-hover-trims-${vehicle.id}`}
              onClick={() => onSelect(vehicle, 'trims')}
              className="px-2.5 py-1 rounded text-[11px] font-semibold text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Trims ({vehicle.trims.length})
            </button>
            <button
              type="button"
              data-testid={`card-hover-track-${vehicle.id}`}
              onClick={() => onSelect(vehicle, hasRecallFlag ? 'recalls' : 'telemetry')}
              className="px-2.5 py-1 rounded text-[11px] font-semibold text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {hasRecallFlag ? 'Recalls' : 'Dyno & Track'}
            </button>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col gap-3.5">
        {/* Clean Unboxed Metadata Line + Compatibility Score */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="truncate">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {LISTING_TYPE_LABEL[vehicle.listingType]}
            </span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {formatPowertrainLabel(vehicle)}
            </span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{vehicle.year}</span>
          </div>
          {showCompatibility && compatibility ? (
            <span
              data-testid={`compatibility-score-${vehicle.id}`}
              className={`font-mono text-[11px] font-bold shrink-0 tabular-nums ${
                compatibility.scorePct >= 82
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : compatibility.scorePct >= 66
                  ? 'text-slate-800 dark:text-slate-200'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {compatibility.scorePct}% Match
            </span>
          ) : vehicle.trims.length > 1 ? (
            <span className="font-mono text-[11px] shrink-0 text-slate-500 dark:text-slate-400">
              {vehicle.trims.length} Trims
            </span>
          ) : null}
        </div>

        {/* Title & Pricing */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {vehicle.brand} {vehicle.model}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[235px]">
              {vehicle.bodyStyle} · {vehicle.gearbox} · {vehicle.drivetrain}
            </p>
            <p className="text-[10.5px] font-mono text-emerald-700 dark:text-emerald-400 mt-0.5 truncate max-w-[235px]">
              Verified {vehicle.verifiedAt} ·{' '}
              <a
                href={vehicle.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="underline hover:opacity-80"
              >
                SA Source
              </a>
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
              {formatZar(effectivePrice)}
            </div>
            {discount > 0 && (
              <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                Save {formatZar(discount)}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Persona Content */}
        {persona !== 'enthusiast' ? (
          <div className="flex flex-col gap-3 flex-1">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
              {vehicle.everydaySummary}
            </p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Output & Torque</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {formatPowerUnit(vehicle.powerKw, vehicle.powerHp, unitSystem)} /{' '}
                  {formatTorqueUnit(vehicle.torqueNm, unitSystem)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Fuel Economy</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {formatEfficiencyWithUnits(vehicle, unitSystem)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Engine & Transmission</dt>
                <dd className="font-mono font-medium text-slate-900 dark:text-white mt-0.5 truncate">
                  {vehicle.engineCode}
                </dd>
                <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {vehicle.gearbox} · {vehicle.drivetrain}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Trims & Plan</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {vehicle.trims.length} verified trims
                </dd>
                <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {vehicle.servicePlan}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className="flex flex-col gap-3 flex-1">
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
              {vehicle.engineCode} · {vehicle.gearbox.split('(')[0].trim()} · {vehicle.drivetrain}
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Output & Torque</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {formatPowerUnit(vehicle.powerKw, vehicle.powerHp, unitSystem)} /{' '}
                  {formatTorqueUnit(vehicle.torqueNm, unitSystem)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {formatSprintTitle(unitSystem)}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {vehicle.performance.zeroTo100Sec !== null
                    ? `${vehicle.performance.zeroTo100Sec}s`
                    : 'Not stated by OEM'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Wheelbase & Camber</dt>
                <dd className="font-mono font-medium text-slate-900 dark:text-white mt-0.5 truncate">
                  {formatDimensionMmUnit(chassis.wheelbaseMm, unitSystem)}
                </dd>
                <dd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  F/R: {chassis.factoryAlignment.frontCamberDeg}° / {chassis.factoryAlignment.rearCamberDeg}°
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  {vehicle.nurburgring ? 'Nürburgring' : vehicle.modifiedBuild ? 'Modified Spec' : 'Claimed Range'}
                </dt>
                <dd className="font-mono font-semibold text-[#C93B2B] dark:text-[#EF5340] mt-0.5 truncate tabular-nums">
                  {vehicle.nurburgring
                    ? vehicle.nurburgring.lapTime
                    : vehicle.modifiedBuild
                    ? `${formatPowerUnit(vehicle.modifiedBuild.measuredOutputKw, undefined, unitSystem)} Tuned`
                    : `${formatDistanceKmUnit(vehicle.claimedRangeKm, unitSystem)} · ${formatEfficiencyWithUnits(vehicle, unitSystem)}`}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Card Actions */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2">
            {onQuickView && (
              <button
                type="button"
                data-testid={`card-quick-view-btn-${vehicle.id}`}
                onClick={() => onQuickView(vehicle)}
                aria-label={`Quick view ${vehicle.brand} ${vehicle.model}`}
                className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-slate-100 hover:border-[#C93B2B] dark:hover:border-[#EF5340] hover:text-[#C93B2B] dark:hover:text-[#EF5340] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
              >
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Quick View</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelect(vehicle)}
              className="group/inspect flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B]"
            >
              <span className="truncate">Inspect Specs</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover/inspect:translate-x-0.5 group-hover/inspect:-translate-y-0.5" />
            </button>
          </div>

          <div className="grid gap-2 grid-cols-2">
            <button
              type="button"
              onClick={() => onToggleSave(vehicle.id)}
              aria-pressed={isSaved}
              data-testid={`card-save-btn-${vehicle.id}`}
              aria-label={
                isSaved
                  ? `Remove ${vehicle.brand} ${vehicle.model} from saved watchlist`
                  : `Save ${vehicle.brand} ${vehicle.model} to watchlist`
              }
              className={`inline-flex items-center justify-center gap-1 min-h-[34px] px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B] ${
                isSaved
                  ? 'border-amber-500/70 dark:border-amber-400/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 shrink-0 ${isSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(vehicle.id)}
              aria-label={
                isCompared
                  ? `Remove ${vehicle.brand} ${vehicle.model} from comparison`
                  : `Add ${vehicle.brand} ${vehicle.model} to comparison`
              }
              className={`inline-flex items-center justify-center gap-1 min-h-[34px] px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B2B] ${
                isCompared
                  ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340]'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isCompared ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Plus className="w-3.5 h-3.5 shrink-0" />}
              <span>{isCompared ? 'Compared' : 'Compare'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
