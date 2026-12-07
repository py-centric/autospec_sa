import { Bookmark, ArrowRight, Trash2, GitCompare } from 'lucide-react';
import { UpcomingLaunch, VehicleListing, ViewPersona } from '../types/vehicle';
import { CompatibilityResult } from '../utils/calculations';
import { VehicleCard } from './VehicleCard';
import type { DetailTab } from './VehicleDetailModal';

interface SavedWatchlistViewProps {
  savedVehicles: VehicleListing[];
  watchedLaunches: UpcomingLaunch[];
  persona: ViewPersona;
  compareIds: string[];
  compatibilityMap: Record<string, CompatibilityResult>;
  showCompatibility: boolean;
  annualKmEstimate: number;
  onSelectVehicle: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
  onQuickView?: (vehicle: VehicleListing) => void;
  onToggleCompare: (vehicleId: string) => void;
  onToggleSave: (vehicleId: string) => void;
  onClearAllSaved: () => void;
  onToggleWatchLaunch: (launchId: string) => void;
  onCompareFirstTwo: (ids: string[]) => void;
  onBrowseDirectory: () => void;
}

export function SavedWatchlistView({
  savedVehicles,
  watchedLaunches,
  persona,
  compareIds,
  compatibilityMap,
  showCompatibility,
  annualKmEstimate,
  onSelectVehicle,
  onQuickView,
  onToggleCompare,
  onToggleSave,
  onClearAllSaved,
  onToggleWatchLaunch,
  onCompareFirstTwo,
  onBrowseDirectory,
}: SavedWatchlistViewProps) {
  const totalSaved = savedVehicles.length + watchedLaunches.length;

  return (
    <div data-testid="saved-watchlist-view" className="space-y-6">
      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Personal Research Shortlist · Saved Locally
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">
            Saved Vehicles & Watchlist ({totalSaved})
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Review shortlisted South African vehicles, launch alerts, post-plan ownership costs, and side-by-side comparisons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {savedVehicles.length >= 2 && (
            <button
              type="button"
              onClick={() =>
                onCompareFirstTwo(savedVehicles.slice(0, 4).map((v) => v.id))
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Compare Saved (Up to 4)</span>
            </button>
          )}
          {totalSaved > 0 && (
            <button
              type="button"
              data-testid="clear-all-saved-btn"
              onClick={onClearAllSaved}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Watchlist</span>
            </button>
          )}
        </div>
      </div>

      {totalSaved === 0 ? (
        <div
          data-testid="saved-empty-state"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center space-y-3"
        >
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 mx-auto">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Your South African Watchlist is empty
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Click Save on any showroom, demo, pre-owned, motorbike, or upcoming SA launch card to track pricing, recalls, and service costs here.
          </p>
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer"
          >
            <span>Browse SA Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {savedVehicles.length > 0 && (
            <section aria-label="Saved directory vehicles" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Shortlisted Vehicles ({savedVehicles.length})
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Click Saved on any card to remove it from your watchlist
                </span>
              </div>
              <div
                data-testid="saved-vehicles-grid"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {savedVehicles.map((vehicle) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    persona={persona}
                    isCompared={compareIds.includes(vehicle.id)}
                    isSaved={true}
                    compatibility={compatibilityMap[vehicle.id]}
                    showCompatibility={showCompatibility}
                    annualKmEstimate={annualKmEstimate}
                    onSelect={onSelectVehicle}
                    onQuickView={onQuickView}
                    onToggleCompare={onToggleCompare}
                    onToggleSave={onToggleSave}
                  />
                ))}
              </div>
            </section>
          )}

          {watchedLaunches.length > 0 && (
            <section aria-label="Watched upcoming SA launches" className="space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Watched Upcoming SA Launches ({watchedLaunches.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {watchedLaunches.map((launch) => (
                  <div
                    key={launch.id}
                    className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                          {launch.expectedArrivalSA}
                        </span>
                        <span className="font-mono">{launch.powertrainType}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {launch.brand} {launch.model}
                      </h3>
                      <div className="font-mono text-sm font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                        {launch.estimatedPriceRangeZar}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {launch.headlinePower} · {launch.headlineRangeOrPerf}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWatchLaunch(launch.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Launch Alert</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
