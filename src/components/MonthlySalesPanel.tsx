import { useMemo } from 'react';
import { BarChart3, TrendingDown, TrendingUp } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { getMonthlySalesSummary } from '../utils/calculations';

interface MonthlySalesPanelProps {
  vehicles: VehicleListing[];
  onSelectVehicle: (vehicle: VehicleListing) => void;
  onSortBySales: () => void;
  isSortedBySales: boolean;
}

export function MonthlySalesPanel({
  vehicles,
  onSelectVehicle,
  onSortBySales,
  isSortedBySales,
}: MonthlySalesPanelProps) {
  const summary = useMemo(() => getMonthlySalesSummary(vehicles), [vehicles]);
  const topLeaders = summary.topSellers.slice(0, 6);
  const maxUnits = topLeaders[0]?.monthlySales.unitsSold ?? 1;

  return (
    <section
      data-testid="monthly-sales-panel"
      aria-label="Monthly South African vehicle sales metrics"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              SA Monthly Car & Motorbike Sales ({summary.monthLabel})
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tracked South African dealer retail & fleet registrations across directory models · Click any model to inspect platform & specs.
          </p>
        </div>

        <button
          type="button"
          data-testid="sort-by-sales-btn"
          onClick={onSortBySales}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
            isSortedBySales
              ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
              : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          {isSortedBySales ? 'Sorted by Monthly Volume' : 'Rank Directory by Monthly Sales'}
        </button>
      </div>

      {/* KPI Strip */}
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Total Tracked Retail Volume
          </dt>
          <dd className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {summary.totalUnitsSold.toLocaleString()} units
          </dd>
          <dd className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
            {summary.avgMomChangePct >= 0 ? '+' : ''}
            {summary.avgMomChangePct}% weighted MoM
          </dd>
        </div>

        <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Cars, SUVs & Bakkies
          </dt>
          <dd className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {summary.carUnitsSold.toLocaleString()} units
          </dd>
          <dd className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            {((summary.carUnitsSold / Math.max(1, summary.totalUnitsSold)) * 100).toFixed(1)}% of tracked SA mix
          </dd>
        </div>

        <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Electrified (EV / PHEV / HEV)
          </dt>
          <dd className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {summary.electrifiedUnitsSold.toLocaleString()} units
          </dd>
          <dd className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            Corolla Cross HEV · EX30 EV · Q8 PHEV
          </dd>
        </div>

        <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            Performance & Adventure Bikes
          </dt>
          <dd className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {summary.bikeUnitsSold.toLocaleString()} units
          </dd>
          <dd className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            BMW R 1300 GS · Panigale V4 S · R1M
          </dd>
        </div>
      </dl>

      {/* Top Monthly Volume Leaderboard */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Top Monthly SA Volume Models ({summary.monthLabel})
          </span>
          <span className="font-mono">Units Sold & MoM Delta</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {topLeaders.map((vehicle, index) => {
            const { unitsSold, momChangePct, segmentName, segmentRank } = vehicle.monthlySales;
            const barWidthPct = Math.max(6, Math.round((unitsSold / maxUnits) * 100));
            const isPositive = momChangePct >= 0;

            return (
              <button
                key={vehicle.id}
                type="button"
                data-testid={`sales-row-${vehicle.id}`}
                onClick={() => onSelectVehicle(vehicle)}
                className="group/sales hover-motion-safe text-left p-3 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 hover:shadow-sm hover:-translate-y-0.5 bg-white dark:bg-[#0E121A] transition-all duration-150 cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate flex items-center gap-2">
                      <span>
                        <span className="font-mono text-slate-400 mr-1.5">#{index + 1}</span>
                        {vehicle.brand} {vehicle.model}
                      </span>
                      <span
                        data-testid={`sales-hover-cta-${vehicle.id}`}
                        className="no-print text-[10px] font-semibold text-[#C93B2B] dark:text-[#EF5340] opacity-0 md:group-hover/sales:opacity-100 group-focus-visible/sales:opacity-100 transition-opacity shrink-0"
                      >
                        Inspect Spec Sheet →
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      Rank #{segmentRank} in {segmentName} · {vehicle.platformInfo.parentCompany}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                      {unitsSold.toLocaleString()} units
                    </div>
                    <div
                      className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                        isPositive
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#C93B2B] dark:text-[#EF5340]'
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>
                        {isPositive ? '+' : ''}
                        {momChangePct.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C93B2B] dark:bg-[#EF5340] transition-all duration-200 group-hover/sales:brightness-110"
                    style={{ width: `${barWidthPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
