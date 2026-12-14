import { useRef } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bookmark,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Flame,
  History,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { UpcomingLaunch, VehicleListing } from '../types/vehicle';
import {
  DirectoryFilters,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  getEffectivePrice,
  getVehicleUserRating,
  RecentSearchEntry,
} from '../utils/calculations';
import { TranslucentStarRating } from './TranslucentStarRating';
import type { DetailTab } from './VehicleDetailModal';

interface RecentSearchesStripProps {
  searches: RecentSearchEntry[];
  onApplySearch: (filters: DirectoryFilters) => void;
  onRemoveSearch: (id: string) => void;
  onClearAll: () => void;
}

export function RecentSearchesStrip({
  searches,
  onApplySearch,
  onRemoveSearch,
  onClearAll,
}: RecentSearchesStripProps) {
  return (
    <section
      aria-label="Recent searches"
      data-testid="recent-searches-section"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
          <History className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" />
          <span>Recent Searches</span>
        </span>

        {searches.length === 0 ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Your last 5 search & filter configurations will appear here for one-click recall.
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {searches.map((entry, idx) => (
              <div
                key={entry.id}
                className="inline-flex items-center rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] overflow-hidden"
              >
                <button
                  type="button"
                  data-testid={`recent-search-btn-${idx}`}
                  onClick={() => onApplySearch(entry.filters)}
                  title={`Restore search: ${entry.label}`}
                  className="px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  {entry.label}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveSearch(entry.id)}
                  aria-label={`Remove recent search ${entry.label}`}
                  className="px-1.5 py-1 text-slate-400 hover:text-slate-800 dark:hover:text-white border-l border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {searches.length > 0 && (
        <button
          type="button"
          data-testid="clear-recent-searches-btn"
          onClick={onClearAll}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#C93B2B] dark:hover:text-[#EF5340] cursor-pointer shrink-0"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear History</span>
        </button>
      )}
    </section>
  );
}

interface TrendingCarouselProps {
  vehicles: VehicleListing[];
  savedIds: string[];
  onSelect: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
  onToggleSave: (vehicleId: string) => void;
}

export function TrendingVehiclesCarousel({
  vehicles,
  savedIds,
  onSelect,
  onToggleSave,
}: TrendingCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollTrack = (direction: 'prev' | 'next') => {
    if (!trackRef.current) return;
    const distance = direction === 'next' ? 340 : -340;
    trackRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  if (vehicles.length === 0) return null;

  return (
    <section
      aria-label="Trending vehicles in South Africa"
      data-testid="trending-carousel-section"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>Trending Vehicles in South Africa</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Most researched SA models based on showroom demand, demo discounts, and enthusiast comparisons.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="trending-prev-btn"
            onClick={() => scrollTrack('prev')}
            aria-label="Scroll trending vehicles left"
            className="p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-testid="trending-next-btn"
            onClick={() => scrollTrack('next')}
            aria-label="Scroll trending vehicles right"
            className="p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        data-testid="trending-carousel-track"
        className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
      >
        {vehicles.map((vehicle) => {
          const isSaved = savedIds.includes(vehicle.id);
          return (
            <article
              key={vehicle.id}
              data-testid={`trending-card-${vehicle.id}`}
              className="group/trend hover-motion-safe w-[290px] sm:w-[320px] shrink-0 snap-start bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md rounded-lg overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5"
            >
              <div className="relative aspect-[16/9] bg-slate-100 dark:bg-[#0E121A] border-b border-slate-200 dark:border-slate-800 overflow-hidden">
                <img
                  loading="lazy"
                  decoding="async"
                  src={vehicle.imageUrl}
                  alt={`${vehicle.brand} ${vehicle.model}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover-motion-safe transition-transform duration-200 group-hover/trend:scale-[1.03]"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-950/85 text-white font-mono text-[11px] font-bold">
                  #{vehicle.trendingRank} Trending
                </span>
                <div className="absolute bottom-2.5 left-2.5">
                  <TranslucentStarRating
                    rating={getVehicleUserRating(vehicle).rating}
                    compact
                  />
                </div>
                <div
                  data-testid={`trending-hover-actions-${vehicle.id}`}
                  className="hover-action-overlay no-print absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 p-1 rounded-md bg-slate-950/85 backdrop-blur-xs border border-white/15 opacity-0 pointer-events-none md:group-hover/trend:opacity-100 md:group-hover/trend:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto transition-opacity duration-150"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(vehicle, 'overview')}
                    className="px-2 py-0.5 rounded text-[10px] font-semibold text-white hover:bg-[#C93B2B] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Spec Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(vehicle, 'telemetry')}
                    className="px-2 py-0.5 rounded text-[10px] font-semibold text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Dyno
                  </button>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    <span>{formatPowertrainLabel(vehicle)}</span>
                    <span>{vehicle.powerKw} kW · {vehicle.performance.zeroTo100Sec}s</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {vehicle.brand} {vehicle.model}
                  </h3>
                  <div className="font-mono text-sm font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                    {formatZar(getEffectivePrice(vehicle))}
                  </div>
                  {vehicle.trendingReason && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {vehicle.trendingReason}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onSelect(vehicle)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(vehicle.id)}
                    aria-pressed={isSaved}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                      isSaved
                        ? 'border-amber-500/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

interface NewVehiclesSectionProps {
  vehicles: VehicleListing[];
  savedIds: string[];
  onSelect: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
  onToggleSave: (vehicleId: string) => void;
  onFilterAllNew: () => void;
}

export function NewVehiclesSection({
  vehicles,
  savedIds,
  onSelect,
  onToggleSave,
  onFilterAllNew,
}: NewVehiclesSectionProps) {
  const featuredNew = vehicles.slice(0, 6);

  return (
    <section
      aria-label="New South African showroom vehicles (December 2026)"
      data-testid="new-vehicles-section"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>New SA Showroom Vehicles (Dec 2026 Stock)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Factory-fresh December 2026 showroom stock with full South African warranties, service intervals, and official list pricing.
          </p>
        </div>
        <button
          type="button"
          onClick={onFilterAllNew}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
        >
          <span>Filter All New Stock ({vehicles.length})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {featuredNew.map((vehicle) => {
          const isSaved = savedIds.includes(vehicle.id);
          return (
            <div
              key={vehicle.id}
              className="group/new hover-motion-safe border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm rounded-lg p-4 bg-slate-50/60 dark:bg-[#0E121A] flex flex-col justify-between gap-3 transition-all duration-150 hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-3">
                <div className="w-20 h-16 rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-[#131822]">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={vehicle.imageUrl}
                    alt={`${vehicle.brand} ${vehicle.model}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover-motion-safe transition-transform duration-200 group-hover/new:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span className="truncate">{vehicle.year} New · {formatPowertrainLabel(vehicle)}</span>
                    <button
                      type="button"
                      onClick={() => onSelect(vehicle, 'trims')}
                      className="no-print text-[10px] font-sans font-semibold text-[#C93B2B] dark:text-[#EF5340] opacity-0 md:group-hover/new:opacity-100 focus:opacity-100 transition-opacity shrink-0 cursor-pointer hover:underline"
                    >
                      Trims →
                    </button>
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                    {vehicle.brand} {vehicle.model}
                  </h3>
                  <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {formatZar(getEffectivePrice(vehicle))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Output / Econ</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {vehicle.powerKw} kW · {formatEfficiency(vehicle)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Service Interval</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {vehicle.serviceSchedule.intervalKm.toLocaleString()} km /{' '}
                    {vehicle.serviceSchedule.intervalMonths} mo
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(vehicle)}
                  className="flex-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  Inspect Model
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(vehicle.id)}
                  aria-pressed={isSaved}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer transition-colors ${
                    isSaved
                      ? 'border-amber-500/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  {isSaved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface UpcomingLaunchesSectionProps {
  launches: UpcomingLaunch[];
  watchedIds: string[];
  onToggleWatch: (launchId: string) => void;
}

export function UpcomingLaunchesSection({
  launches,
  watchedIds,
  onToggleWatch,
}: UpcomingLaunchesSectionProps) {
  return (
    <section
      aria-label="Upcoming South African vehicle launches"
      data-testid="upcoming-launches-section"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>Upcoming SA Vehicle Launches (2027 Pipeline)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Confirmed local allocations, indicative ZAR pricing bands, and electrified models arriving on South African showroom floors.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
          {launches.length} Scheduled Models
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {launches.map((launch) => {
          const isWatching = watchedIds.includes(launch.id);
          return (
            <article
              key={launch.id}
              className="group/launch hover-motion-safe border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md rounded-lg overflow-hidden bg-slate-50/50 dark:bg-[#0E121A] flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5"
            >
              <div>
                <div className="relative aspect-[16/9] bg-slate-100 dark:bg-[#0B0E14] border-b border-slate-200 dark:border-slate-800 overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={launch.imageUrl}
                    alt={`${launch.brand} ${launch.model}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover-motion-safe transition-transform duration-200 group-hover/launch:scale-[1.03]"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-white/95 dark:bg-[#0B0E14]/95 border border-slate-300 dark:border-slate-700 font-mono text-[11px] font-semibold text-slate-900 dark:text-white">
                    {launch.expectedArrivalSA}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleWatch(launch.id)}
                    className="hover-action-overlay no-print absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-950/85 text-white text-[11px] font-semibold opacity-0 pointer-events-none md:group-hover/launch:opacity-100 md:group-hover/launch:pointer-events-auto focus:opacity-100 focus:pointer-events-auto transition-opacity duration-150 cursor-pointer hover:bg-[#C93B2B]"
                  >
                    <Bell className={`w-3 h-3 ${isWatching ? 'fill-current' : ''}`} aria-hidden="true" />
                    <span>{isWatching ? 'Alert Active' : 'Notify on Arrival'}</span>
                  </button>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>{launch.powertrainType} · {launch.bodyStyle}</span>
                    <span className="text-[#C93B2B] dark:text-[#EF5340] font-semibold text-right">
                      {launch.statusTag}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {launch.brand} {launch.model}
                  </h3>

                  <div className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    Est. {launch.estimatedPriceRangeZar}
                  </div>

                  <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
                    {launch.headlinePower} · {launch.headlineRangeOrPerf}
                  </div>

                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4 pt-1">
                    {launch.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2">
                <button
                  type="button"
                  data-testid={`watch-launch-btn-${launch.id}`}
                  aria-pressed={isWatching}
                  onClick={() => onToggleWatch(launch.id)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    isWatching
                      ? 'border-amber-500/70 dark:border-amber-400/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Bell className={`w-3.5 h-3.5 ${isWatching ? 'fill-current' : ''}`} />
                  <span>
                    {isWatching ? 'Watching Launch (In Saved)' : 'Watch Launch'}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
