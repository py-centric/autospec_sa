import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  Gauge,
  Scale,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar, getEffectivePrice } from '../utils/calculations';
import {
  calculatePowerToWeight,
  computeVehicleDrivabilityScore,
  formatDimensionMmUnit,
  formatDistanceKmUnit,
  formatEfficiencyWithUnits,
  formatPowerUnit,
  formatSpeedUnit,
  formatSprintTitle,
  formatTorqueUnit,
  getChassisAlignmentAndBalance,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';

interface CalmQuickScrollFeedProps {
  vehicles: VehicleListing[];
  unitSystem: UnitSystemConfig;
  onInspectVehicle: (vehicle: VehicleListing) => void;
  onCompareToggle: (id: string) => void;
  compareIds: string[];
}

export function CalmQuickScrollFeed({
  vehicles,
  unitSystem,
  onInspectVehicle,
  onCompareToggle,
  compareIds,
}: CalmQuickScrollFeedProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const safeIndex =
    vehicles.length === 0 ? 0 : Math.min(activeIndex, vehicles.length - 1);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.key === 'j' || e.key === 'J') {
        setActiveIndex((prev) => Math.min(vehicles.length - 1, prev + 1));
      } else if (e.key === 'k' || e.key === 'K') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vehicles.length]);

  if (vehicles.length === 0) {
    return null;
  }

  return (
    <section
      data-testid="calm-quick-scroll-feed"
      className="space-y-4"
      aria-label="Calm Quick-Scroll Vehicle Summary Feed"
    >
      {/* Calm Feed Header Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 flex items-center justify-center text-[#C93B2B] dark:text-[#EF5340]">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Calm Quick-Scroll Digest (&ldquo;Doom-Scroll&rdquo; Summary Stream)
              </h2>
              <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                Card {safeIndex + 1} of {vehicles.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Low-clutter 30-second car cards with Drivability Score, Power-to-Weight, Wheelbase, Weight Distribution & Factory Alignment. Use{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px]">
                J
              </kbd>{' '}
              /{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px]">
                K
              </kbd>{' '}
              or scroll vertically.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="calm-feed-prev-btn"
            disabled={safeIndex === 0}
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Prev (K)</span>
          </button>
          <button
            type="button"
            data-testid="calm-feed-next-btn"
            disabled={safeIndex >= vehicles.length - 1}
            onClick={() =>
              setActiveIndex((prev) => Math.min(vehicles.length - 1, prev + 1))
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#C93B2B] hover:bg-[#b23224] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <span>Next Car (J)</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Vertical Quick-Scroll Stream */}
      <div className="space-y-5">
        {vehicles.map((vehicle, idx) => {
          const drivability = computeVehicleDrivabilityScore(vehicle);
          const chassis = getChassisAlignmentAndBalance(vehicle);
          const ptw = calculatePowerToWeight(
            vehicle.powerKw,
            vehicle.powerHp,
            vehicle.performance.kerbWeightKg,
            unitSystem
          );
          const isFocused = idx === safeIndex;
          const isCompared = compareIds.includes(vehicle.id);
          const effectivePrice = getEffectivePrice(vehicle);

          return (
            <article
              key={vehicle.id}
              data-testid={`calm-scroll-card-${vehicle.id}`}
              onClick={() => setActiveIndex(idx)}
              className={`rounded-xl border transition-all overflow-hidden bg-white dark:bg-[#131822] ${
                isFocused
                  ? 'border-[#C93B2B] dark:border-[#EF5340] ring-2 ring-[#C93B2B]/20 shadow-md'
                  : 'border-slate-200 dark:border-slate-800 shadow-xs'
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Visual Hero Column (5 cols) */}
                <div className="lg:col-span-5 relative min-h-[240px] bg-slate-900 flex flex-col justify-between p-4 text-white">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={vehicle.imageUrl}
                    alt={`${vehicle.year} ${vehicle.brand} ${vehicle.model}`}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/30" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded bg-slate-950/85 border border-slate-700 font-mono text-[11px] font-semibold">
                      #{idx + 1} · {vehicle.bodyStyle} · {vehicle.drivetrain.split('(')[0].trim()}
                    </span>
                    <div
                      data-testid={`calm-card-drivability-${vehicle.id}`}
                      className="px-2.5 py-1 rounded-md bg-emerald-600 text-white font-mono text-xs font-extrabold shadow-sm flex items-center gap-1"
                    >
                      <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Drivability {drivability.overallScore}/100</span>
                    </div>
                  </div>

                  <div className="relative z-10 space-y-1 pt-16">
                    <div className="text-xs font-mono uppercase tracking-wider text-slate-300">
                      {vehicle.year} {vehicle.brand} ({vehicle.generation})
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      {vehicle.model}
                    </h3>
                    <div className="flex flex-wrap items-baseline gap-2 pt-1">
                      <span className="font-mono text-lg font-bold text-emerald-400">
                        {formatZar(effectivePrice)}
                      </span>
                      <span className="text-xs text-slate-300">
                        · {drivability.tierLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Calm Digest Column (7 cols) */}
                <div className="lg:col-span-7 p-4 sm:p-5 flex flex-col justify-between space-y-4">
                  {/* 30-Second Plain-English Verdict */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#C93B2B] dark:text-[#EF5340]">
                      30-Second Quick Summary
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {drivability.headlineVerdict}
                    </p>
                  </div>

                  {/* 4 Unit-Aware Key Stat Tiles */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[10.5px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                        Output & Sprint
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {formatPowerUnit(vehicle.powerKw, vehicle.powerHp, unitSystem)}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {formatTorqueUnit(vehicle.torqueNm, unitSystem)} ·{' '}
                        {formatSprintTitle(unitSystem)}{' '}
                        {vehicle.performance.zeroTo100Sec !== null
                          ? `${vehicle.performance.zeroTo100Sec.toFixed(1)}s`
                          : 'N/A'}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[10.5px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                        Power-to-Weight
                      </div>
                      <div className="font-mono text-sm font-bold text-[#C93B2B] dark:text-[#EF5340] mt-0.5">
                        {ptw.primaryLabel}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Top:{' '}
                        {vehicle.performance.topSpeedKmh !== null
                          ? formatSpeedUnit(vehicle.performance.topSpeedKmh, unitSystem)
                          : 'Not stated by OEM'}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[10.5px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                        Wheelbase & Balance
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {formatDimensionMmUnit(chassis.wheelbaseMm, unitSystem)}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {chassis.weightDistributionFrontPct}% F / {chassis.weightDistributionRearPct}% R
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[10.5px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                        Economy & Range
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {formatEfficiencyWithUnits(vehicle, unitSystem)}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Range: {formatDistanceKmUnit(vehicle.claimedRangeKm, unitSystem)}
                      </div>
                    </div>
                  </div>

                  {/* Quick Pros, Watch-out & Factory Alignment Pill */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1">
                      <div className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Why Buy It</span>
                      </div>
                      <p className="text-emerald-950/85 dark:text-emerald-200/90 line-clamp-2">
                        {vehicle.everydayPros[0]} · {vehicle.everydayPros[1]}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 space-y-1">
                      <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Key Watch-Out</span>
                      </div>
                      <p className="text-amber-950/85 dark:text-amber-200/90 line-clamp-2">
                        {vehicle.everydayCons[0]}
                      </p>
                    </div>
                  </div>

                  {/* Factory Alignment & Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Wrench className="w-3 h-3 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                        <span>
                          OEM Camber F/R: {chassis.factoryAlignment.frontCamberDeg}° /{' '}
                          {chassis.factoryAlignment.rearCamberDeg}°
                        </span>
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Scale className="w-3 h-3 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                        <span>
                          Toe F/R: {chassis.factoryAlignment.frontToeLabel} /{' '}
                          {chassis.factoryAlignment.rearToeLabel}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCompareToggle(vehicle.id);
                        }}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                          isCompared
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                            : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isCompared ? 'Compared ✓' : '+ Compare'}
                      </button>

                      <button
                        type="button"
                        data-testid={`calm-open-modal-${vehicle.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectVehicle(vehicle);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C93B2B] hover:bg-[#b23224] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Full Specs & Provenance</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
