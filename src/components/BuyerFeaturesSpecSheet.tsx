import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CircleDot,
  MinusCircle,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BuyerFeatureCategory,
  FeatureAvailability,
  getBuyerFeaturesSpecSheet,
} from '../data/saBuyerFeatures';
import { VehicleListing } from '../types/vehicle';

interface BuyerFeaturesSpecSheetProps {
  vehicle: VehicleListing;
  baseTrimIdx: number;
  onChangeTrimIdx: (idx: number) => void;
}

const CATEGORIES: Array<'All' | BuyerFeatureCategory> = [
  'All',
  'Seating & Cabin Comfort',
  'Infotainment & Connectivity',
  'Driver Assistance & Safety',
  'Electronics & Performance Limiters',
];

function AvailabilityIndicator({ status }: { status: FeatureAvailability }) {
  if (status === 'Standard') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Standard</span>
      </span>
    );
  }
  if (status === 'Optional') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">
        <CircleDot className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Optional</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap">
      <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Not Available</span>
    </span>
  );
}

export function BuyerFeaturesSpecSheet({
  vehicle,
  baseTrimIdx,
  onChangeTrimIdx,
}: BuyerFeaturesSpecSheetProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | BuyerFeatureCategory>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'All' | 'Standard' | 'Optional'
  >('All');

  const activeTrim = vehicle.trims[baseTrimIdx] ?? vehicle.trims[0];

  const sheet = useMemo(
    () => getBuyerFeaturesSpecSheet(vehicle, activeTrim?.id),
    [vehicle, activeTrim?.id]
  );

  const filteredItems = useMemo(() => {
    return sheet.items.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      if (availabilityFilter !== 'All' && item.availability !== availabilityFilter) {
        return false;
      }
      return true;
    });
  }, [sheet.items, categoryFilter, availabilityFilter]);

  const groupedCategories = useMemo(() => {
    const order: BuyerFeatureCategory[] = [
      'Seating & Cabin Comfort',
      'Infotainment & Connectivity',
      'Driver Assistance & Safety',
      'Electronics & Performance Limiters',
    ];
    return order
      .map((cat) => ({
        category: cat,
        items: filteredItems.filter((i) => i.category === cat),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredItems]);

  return (
    <section
      data-testid="buyer-features-spec-sheet"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4 bg-white dark:bg-[#131822]"
    >
      {/* Header + Trim Selector */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <SlidersHorizontal
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
              aria-hidden="true"
            />
            <span>Comfort, Tech, ADAS & Limiter Spec Sheet</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Trim-verified SA buyer checklist: heated, ventilated & massaging seats, wired/wireless Android Auto, adaptive cruise control, center lane keep, sunroof, electronic soft limiter & redline RPM.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs no-print">
          <label
            htmlFor="buyer-features-trim-select"
            className="font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap"
          >
            Trim Spec:
          </label>
          <select
            id="buyer-features-trim-select"
            data-testid="buyer-features-trim-select"
            value={baseTrimIdx}
            onChange={(e) => onChangeTrimIdx(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-medium cursor-pointer"
          >
            {vehicle.trims.map((t, idx) => (
              <option key={t.id} value={idx}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Availability Summary & Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3.5 py-2.5 text-xs">
        <div
          data-testid="buyer-features-summary"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums"
        >
          <span className="font-sans font-semibold text-slate-800 dark:text-slate-200">
            {sheet.trimName}:
          </span>
          <span className="text-emerald-700 dark:text-emerald-400 font-bold">
            {sheet.standardCount} Standard
          </span>
          <span className="text-amber-700 dark:text-amber-400 font-bold">
            {sheet.optionalCount} Optional
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            {sheet.unavailableCount} Not Available
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter buyer features by availability"
          className="inline-flex items-center p-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131822] no-print"
        >
          {(['All', 'Standard', 'Optional'] as const).map((avail) => (
            <button
              key={avail}
              type="button"
              data-testid={`features-avail-${avail.toLowerCase()}`}
              onClick={() => setAvailabilityFilter(avail)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                availabilityFilter === avail
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {avail}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div
        role="group"
        aria-label="Filter buyer features by category"
        className="flex flex-wrap gap-1.5 no-print"
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            data-testid={`features-cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
            onClick={() => setCategoryFilter(cat)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-[#C93B2B] dark:bg-[#EF5340] border-[#C93B2B] dark:border-[#EF5340] text-white'
                : 'bg-white dark:bg-[#0E121A] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grouped Spec Sheet Tables */}
      {groupedCategories.length === 0 ? (
        <div className="p-5 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
          No features match the selected category and availability filter.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedCategories.map((group) => (
            <div
              key={group.category}
              className="border border-slate-200/90 dark:border-slate-800 rounded-lg overflow-hidden"
            >
              <div className="px-3.5 py-2 bg-slate-50 dark:bg-[#0E121A] border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-mono uppercase tracking-wider font-bold text-slate-600 dark:text-slate-400">
                {group.category}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {group.items.map((item) => (
                      <tr
                        key={item.id}
                        data-testid={`buyer-feature-row-${item.id}`}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-800/25 transition-colors"
                      >
                        <th className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white w-[230px] sm:w-[260px] align-top">
                          {item.label}
                        </th>
                        <td className="py-2.5 px-3 w-[130px] align-top">
                          <AvailabilityIndicator status={item.availability} />
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300 leading-relaxed align-top">
                          {item.detail}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
