import { RefObject, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Car,
  ChevronRight,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { VehicleListing } from '../../types/vehicle';
import {
  DirectoryFilters,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  formatZarFromCents,
} from '../../utils/calculations';
import { decodeVin, isPotentialVinQuery, SAMPLE_SA_VINS } from '../../utils/vinDecoder';
import { EnterpriseTenant } from '../../utils/enterpriseValuation';

interface CatalogWorkspaceProps {
  vehicles: VehicleListing[];
  allVehicles: VehicleListing[];
  filters: DirectoryFilters;
  onChangeFilters: (updater: (prev: DirectoryFilters) => DirectoryFilters) => void;
  onResetFilters: () => void;
  compareIds: string[];
  savedIds: string[];
  onToggleCompare: (vehicleId: string) => void;
  onToggleSave: (vehicleId: string) => void;
  onInspectVehicle: (vehicle: VehicleListing) => void;
  tenant: EnterpriseTenant;
  searchInputRef: RefObject<HTMLInputElement | null>;
  inspectTriggerRef: React.RefObject<HTMLElement | null>;
  isLoading: boolean;
  onTriggerProfileSetup: () => void;
}

export function CatalogWorkspace({
  vehicles,
  allVehicles,
  filters,
  onChangeFilters,
  onResetFilters,
  compareIds,
  savedIds,
  onToggleCompare,
  onToggleSave,
  onInspectVehicle,
  tenant,
  searchInputRef,
  inspectTriggerRef,
  isLoading,
  onTriggerProfileSetup,
}: CatalogWorkspaceProps) {
  const [vinError, setVinError] = useState<string>('');

  const brands = useMemo(
    () => Array.from(new Set(allVehicles.map((v) => v.brand))).sort(),
    [allVehicles]
  );
  const bodyStyles = useMemo(
    () => Array.from(new Set(allVehicles.map((v) => v.bodyStyle))).sort(),
    [allVehicles]
  );

  const totalTrims = useMemo(
    () => allVehicles.reduce((sum, v) => sum + v.trims.length, 0),
    [allVehicles]
  );
  const electrifiedCount = useMemo(
    () =>
      allVehicles.filter(
        (v) =>
          v.powertrainType === 'EV' ||
          v.powertrainType === 'PHEV' ||
          v.powertrainType === 'HEV'
      ).length,
    [allVehicles]
  );
  const medianEntryCents = useMemo(() => {
    const sorted = [...allVehicles].map((v) => v.basePriceCents).sort((a, b) => (a < b ? -1 : 1));
    return sorted[Math.floor(sorted.length / 2)] ?? 0n;
  }, [allVehicles]);

  const vinResult = useMemo(() => {
    const trimmed = filters.query.trim();
    if (!isPotentialVinQuery(trimmed)) return null;
    return decodeVin(trimmed, allVehicles);
  }, [filters.query, allVehicles]);

  const handleSearchChange = (value: string) => {
    setVinError('');
    onChangeFilters((prev) => ({ ...prev, query: value }));
    const cleaned = value.trim().toUpperCase();
    if (cleaned.length === 17) {
      const decoded = decodeVin(cleaned, allVehicles);
      if (!decoded.valid) {
        setVinError(decoded.error ?? 'Invalid ISO 3779 VIN format.');
      }
    }
  };

  return (
    <div className="space-y-6" data-testid="catalog-workspace">
      {/* Executive KPI Strip */}
      <section aria-label="Catalog intelligence summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Verified SA Models',
            value: String(allVehicles.length),
            meta: 'NaTIS / OEM Dec 2026',
          },
          {
            label: 'Audited Derivatives',
            value: String(totalTrims),
            meta: 'Integer ZAR cents',
          },
          {
            label: 'Median Entry Price',
            value: formatZarFromCents(medianEntryCents),
            meta: tenant.fleetDiscountBps > 0 ? `Fleet -${(tenant.fleetDiscountBps / 100).toFixed(1)}% active` : 'National retail list',
          },
          {
            label: 'Electrified Lineup',
            value: `${electrifiedCount} models`,
            meta: 'EV / PHEV / HEV',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] px-4 py-3"
          >
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {kpi.label}
            </p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {kpi.value}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{kpi.meta}</p>
          </div>
        ))}
      </section>

      {/* Search, VIN Decoder & Filter Bar */}
      <section
        aria-label="Vehicle catalog filters"
        className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-4 space-y-3"
      >
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Search by brand, model, engine code, or 17-character VIN
            </label>
            <input
              ref={searchInputRef}
              id="catalog-search"
              data-testid="catalog-search-input"
              type="text"
              value={filters.query}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search make, model, engine code, or 17-char NaTIS VIN (press /)"
              className="w-full pl-9 pr-3 py-2 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTriggerProfileSetup}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#5B21B6] dark:text-[#A78BFA]" aria-hidden="true" />
              Profile
            </button>
            <button
              type="button"
              data-testid="reset-filters-btn"
              onClick={() => {
                setVinError('');
                onResetFilters();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* Sample VIN quick triggers */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Quick VIN Decode:
          </span>
          {SAMPLE_SA_VINS.slice(0, 3).map((sample) => (
            <button
              key={sample.vin}
              type="button"
              onClick={() => handleSearchChange(sample.vin)}
              className="px-3 py-1.5 min-h-[44px] rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] font-mono text-slate-700 dark:text-slate-300 hover:border-[#7C3AED] cursor-pointer transition-colors"
            >
              {sample.label}
            </button>
          ))}
        </div>

        {/* VIN Error State */}
        {vinError && (
          <div
            role="alert"
            data-testid="vin-error-banner"
            className="rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 flex items-center gap-2 text-xs text-red-800 dark:text-red-300"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{vinError}</span>
          </div>
        )}

        {/* Valid VIN Decoded Banner */}
        {vinResult && vinResult.valid && (
          <div
            data-testid="vin-decoded-banner"
            className="rounded-md border border-[#5B21B6]/30 dark:border-[#7C3AED]/50 bg-[#5B21B6]/5 dark:bg-[#7C3AED]/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#5B21B6] dark:text-[#C4B5FD]" aria-hidden="true" />
              <span className="font-mono font-bold">{vinResult.vin}</span>
              <span className="text-slate-600 dark:text-slate-300">
                {vinResult.manufacturer} ({vinResult.year ?? 'Year N/A'}) - {vinResult.plantOrigin}
              </span>
            </div>
            {vinResult.matchedVehicle && (
              <button
                type="button"
                onClick={() => onInspectVehicle(vinResult.matchedVehicle!)}
                className="px-2.5 py-1 rounded bg-[#5B21B6] text-white font-semibold hover:bg-[#4C1D95] cursor-pointer transition-colors"
              >
                Inspect {vinResult.matchedVehicle.brand} {vinResult.matchedVehicle.model}
              </button>
            )}
          </div>
        )}

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-1">
          <select
            aria-label="Filter by brand"
            data-testid="filter-brand"
            value={filters.brand}
            onChange={(e) => onChangeFilters((prev) => ({ ...prev, brand: e.target.value }))}
            className="rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Brands ({brands.length})</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by body style"
            data-testid="filter-body"
            value={filters.bodyStyle}
            onChange={(e) => onChangeFilters((prev) => ({ ...prev, bodyStyle: e.target.value }))}
            className="rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Body Styles</option>
            {bodyStyles.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by powertrain"
            data-testid="filter-powertrain"
            value={filters.powertrainFilter}
            onChange={(e) =>
              onChangeFilters((prev) => ({
                ...prev,
                powertrainFilter: e.target.value as DirectoryFilters['powertrainFilter'],
              }))
            }
            className="rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Powertrains</option>
            <option value="EV">Battery Electric (EV)</option>
            <option value="PHEV">Plug-in Hybrid (PHEV)</option>
            <option value="HEV">Hybrid (HEV)</option>
            <option value="ICE-Petrol">Petrol (ICE)</option>
            <option value="ICE-Diesel">Diesel (ICE)</option>
          </select>

          <select
            aria-label="Filter by price ceiling"
            data-testid="filter-price"
            value={filters.maxPriceZar === null ? 'all' : String(filters.maxPriceZar)}
            onChange={(e) =>
              onChangeFilters((prev) => ({
                ...prev,
                maxPriceZar: e.target.value === 'all' ? null : Number(e.target.value),
              }))
            }
            className="rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="all">Any ZAR Budget</option>
            <option value="400000">Up to {formatZar(400000)}</option>
            <option value="650000">Up to {formatZar(650000)}</option>
            <option value="1000000">Up to {formatZar(1000000)}</option>
            <option value="1500000">Up to {formatZar(1500000)}</option>
          </select>

          <select
            aria-label="Sort catalog"
            data-testid="filter-sort"
            value={filters.sortBy}
            onChange={(e) =>
              onChangeFilters((prev) => ({
                ...prev,
                sortBy: e.target.value as DirectoryFilters['sortBy'],
              }))
            }
            className="rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="power-desc">Output: Highest kW</option>
            <option value="reliability-desc">Reliability Index</option>
          </select>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span data-testid="catalog-results-count" className="font-mono tabular-nums">
          Showing <strong className="text-slate-900 dark:text-white">{vehicles.length}</strong> of{' '}
          {allVehicles.length} verified South African models
        </span>
        <span className="hidden sm:inline font-mono">
          Pricing invariant: Integer ZAR cents [INV-ZAR-CENTS]
        </span>
      </div>

      {/* Loading Skeleton State */}
      {isLoading ? (
        <div
          aria-busy="true"
          data-testid="catalog-loading-skeleton"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] overflow-hidden animate-pulse"
            >
              <div className="h-44 bg-slate-200 dark:bg-slate-800" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-6 w-1/2 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        /* Polished Empty State */
        <div
          data-testid="catalog-empty-state"
          className="rounded-lg border border-dashed border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] p-10 text-center space-y-3"
        >
          <Car className="w-8 h-8 mx-auto text-slate-400" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            No vehicles match the active filter criteria
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Broaden your brand, body style, powertrain, or ZAR price ceiling to explore all verified December 2026 South African models.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset All Filters
          </button>
        </div>
      ) : (
        /* Fortune-500 3-Column Vehicle Grid */
        <div
          data-testid="catalog-grid"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {vehicles.map((vehicle) => {
            const isCompared = compareIds.includes(vehicle.id);
            const isSaved = savedIds.includes(vehicle.id);
            const discountCents =
              (vehicle.basePriceCents * BigInt(Math.max(0, tenant.fleetDiscountBps))) / 10000n;
            const netPriceCents = vehicle.basePriceCents - discountCents;

            return (
              <article
                key={vehicle.id}
                data-testid={`vehicle-card-${vehicle.id}`}
                tabIndex={0}
                onClick={(e) => {
                  inspectTriggerRef.current = e.currentTarget as HTMLElement;
                  onInspectVehicle(vehicle);
                }}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    inspectTriggerRef.current = e.currentTarget as HTMLElement;
                    onInspectVehicle(vehicle);
                  }
                }}
                className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] hover:border-[#7C3AED]/60 hover:shadow-md overflow-hidden flex flex-col cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
              >
                <div className="relative h-44 bg-slate-900 overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={vehicle.imageUrl}
                    alt={`${vehicle.year} ${vehicle.brand} ${vehicle.model}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-slate-950/80 text-white font-mono text-[10px] font-semibold border border-white/15">
                      {vehicle.powertrainType}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950/80 text-slate-200 font-mono text-[10px] border border-white/15">
                      {vehicle.trims.length} {vehicle.trims.length === 1 ? 'trim' : 'trims'}
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950/80 text-emerald-300 font-mono text-[10px] border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    {vehicle.verifiedAt}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {vehicle.brand} / {vehicle.bodyStyle}
                        </p>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                          {vehicle.year} {vehicle.model}
                        </h3>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-base font-bold tabular-nums text-[#5B21B6] dark:text-[#C4B5FD]">
                          {formatZarFromCents(netPriceCents)}
                        </p>
                        <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                          {discountCents > 0n ? 'Fleet Net' : 'From List'}
                        </p>
                      </div>
                    </div>

                    <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded border border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2 py-1.5">
                        <dt className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                          Output
                        </dt>
                        <dd className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          {vehicle.powerKw} kW
                        </dd>
                      </div>
                      <div className="rounded border border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2 py-1.5">
                        <dt className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                          Torque
                        </dt>
                        <dd className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          {vehicle.torqueNm} Nm
                        </dd>
                      </div>
                      <div className="rounded border border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2 py-1.5">
                        <dt className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                          3-Yr Resale
                        </dt>
                        <dd className="font-mono text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                          {vehicle.resaleRetention3YrPct}%
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-2.5 text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {vehicle.gearbox} / {formatEfficiency(vehicle)} / {formatPowertrainLabel(vehicle)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2DFEE] dark:border-[#1F2937] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`compare-toggle-${vehicle.id}`}
                        aria-label={
                          isCompared
                            ? `Remove ${vehicle.year} ${vehicle.brand} ${vehicle.model} from comparison`
                            : `Compare ${vehicle.year} ${vehicle.brand} ${vehicle.model}`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleCompare(vehicle.id);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold border cursor-pointer transition-colors ${
                          isCompared
                            ? 'bg-[#5B21B6] text-white border-[#5B21B6]'
                            : 'border-[#E2DFEE] dark:border-[#273247] text-slate-700 dark:text-slate-300 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30]'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                        {isCompared ? 'Compared' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        data-testid={`save-toggle-${vehicle.id}`}
                        aria-label={
                          isSaved
                            ? `Remove ${vehicle.year} ${vehicle.brand} ${vehicle.model} from shortlist`
                            : `Add ${vehicle.year} ${vehicle.brand} ${vehicle.model} to shortlist`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(vehicle.id);
                        }}
                        className={`p-1.5 rounded border cursor-pointer transition-colors ${
                          isSaved
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'border-[#E2DFEE] dark:border-[#273247] text-slate-700 dark:text-slate-300 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30]'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      data-testid={`inspect-btn-${vehicle.id}`}
                      aria-label={`Inspect ${vehicle.year} ${vehicle.brand} ${vehicle.model} specification`}
                      onClick={(e) => {
                        e.stopPropagation();
                        inspectTriggerRef.current = e.currentTarget as HTMLElement;
                        onInspectVehicle(vehicle);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#F1EFF8] dark:bg-[#161F30] hover:bg-[#5B21B6] hover:text-white dark:hover:bg-[#7C3AED] text-[#5B21B6] dark:text-[#C4B5FD] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Inspect
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
