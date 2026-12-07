import { useEffect, useMemo, useState } from 'react';
import { Scale, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { VehicleListing, VehicleTrim } from '../types/vehicle';
import { UnitSystemConfig } from '../data/saChassisAndDrivabilitySpecs';
import {
  buildVehicleComponentWeightBreakdown,
  ComponentWeightCategory,
  formatWeightValue,
  simulateLightweightingPackage,
} from '../utils/vehicleComponentWeights';

interface VehicleElementWeightsSectionProps {
  vehicle: VehicleListing;
  activeTrim?: VehicleTrim;
  unitSystem: UnitSystemConfig;
}

const CATEGORY_TABS: Array<'All' | ComponentWeightCategory> = [
  'All',
  'Body & Closures',
  'Powertrain & Energy',
  'Chassis & Unsprung',
  'Interior & Cabin',
];

const CATEGORY_BAR_COLORS: Record<ComponentWeightCategory, string> = {
  'Body & Closures': 'bg-[#C93B2B] dark:bg-[#EF5340]',
  'Powertrain & Energy': 'bg-slate-900 dark:bg-slate-200',
  'Chassis & Unsprung': 'bg-amber-600 dark:bg-amber-500',
  'Interior & Cabin': 'bg-sky-600 dark:bg-sky-500',
};

export function VehicleElementWeightsSection({
  vehicle,
  activeTrim,
  unitSystem,
}: VehicleElementWeightsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ComponentWeightCategory>('All');
  const [sortBy, setSortBy] = useState<'heaviest' | 'lightest' | 'category'>('heaviest');
  const [displayUnit, setDisplayUnit] = useState<'kg' | 'lbs'>(unitSystem.massUnit);
  const [selectedUpgradeIds, setSelectedUpgradeIds] = useState<string[]>([]);

  useEffect(() => {
    setDisplayUnit(unitSystem.massUnit);
  }, [unitSystem.massUnit]);

  useEffect(() => {
    setSelectedUpgradeIds([]);
    setSelectedCategory('All');
  }, [vehicle.id, activeTrim?.id]);

  const breakdown = useMemo(
    () => buildVehicleComponentWeightBreakdown(vehicle, activeTrim),
    [vehicle, activeTrim]
  );

  const effectivePowerKw = activeTrim?.powerKw ?? vehicle.powerKw;

  const lightweightSim = useMemo(
    () => simulateLightweightingPackage(breakdown, effectivePowerKw, selectedUpgradeIds),
    [breakdown, effectivePowerKw, selectedUpgradeIds]
  );

  const upgradableItems = useMemo(
    () => breakdown.items.filter((item) => Boolean(item.lightweightUpgrade)),
    [breakdown.items]
  );

  const visibleItems = useMemo(() => {
    const filtered =
      selectedCategory === 'All'
        ? breakdown.items
        : breakdown.items.filter((item) => item.category === selectedCategory);
    const list = [...filtered];
    if (sortBy === 'heaviest') {
      list.sort((a, b) => b.weightKg - a.weightKg);
    } else if (sortBy === 'lightest') {
      list.sort((a, b) => a.weightKg - b.weightKg);
    }
    return list;
  }, [breakdown.items, selectedCategory, sortBy]);

  const isImperial = displayUnit === 'lbs';

  const toggleUpgrade = (id: string) => {
    setSelectedUpgradeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      data-testid="vehicle-element-weights-section"
      aria-labelledby={`element-weights-heading-${vehicle.id}`}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-4 sm:p-5 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Component Mass Audit</span>
            <span aria-hidden="true">·</span>
            <span>{breakdown.trimName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {breakdown.items.length} Major Elements
            </span>
          </div>
          <h3
            id={`element-weights-heading-${vehicle.id}`}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 text-balance"
          >
            <Scale className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0" aria-hidden="true" />
            <span>Elemental Weight Breakdown</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Component-level mass breakdown for the {vehicle.brand} {vehicle.model} totalling{' '}
            <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
              {formatWeightValue(breakdown.kerbWeightKg, isImperial)}
            </strong>{' '}
            kerb weight - itemizing the engine block, transmission, hood, doors, chassis, and unsprung assemblies.
          </p>
        </div>

        {/* Unit Switcher */}
        <div
          role="group"
          aria-label="Component weight unit toggle"
          className="inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 text-xs shrink-0"
        >
          <button
            type="button"
            data-testid="element-weights-unit-kg"
            onClick={() => setDisplayUnit('kg')}
            className={`px-3 py-1.5 font-semibold rounded transition-colors cursor-pointer ${
              !isImperial
                ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Metric (kg)
          </button>
          <button
            type="button"
            data-testid="element-weights-unit-lbs"
            onClick={() => setDisplayUnit('lbs')}
            className={`px-3 py-1.5 font-semibold rounded transition-colors cursor-pointer ${
              isImperial
                ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Imperial (lbs)
          </button>
        </div>
      </div>

      {/* 4-Card Mass Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
          <div className="text-slate-500 dark:text-slate-400">Total Kerb Weight</div>
          <div
            data-testid="element-weights-kerb-total"
            className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
          >
            {formatWeightValue(breakdown.kerbWeightKg, isImperial)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            100.0% accounted
          </div>
        </div>

        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
          <div className="text-slate-500 dark:text-slate-400">Sprung Chassis Mass</div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {formatWeightValue(breakdown.sprungMassKg, isImperial)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {(100 - breakdown.unsprungSharePct).toFixed(1)}% of total
          </div>
        </div>

        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
          <div className="text-slate-500 dark:text-slate-400">Unsprung Rotating Mass</div>
          <div className="font-mono text-lg font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5">
            {formatWeightValue(breakdown.unsprungMassKg, isImperial)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {breakdown.unsprungSharePct}% (Wheels, Tyres, Brakes)
          </div>
        </div>

        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
          <div className="text-slate-500 dark:text-slate-400">Front / Rear Axle Load</div>
          <div className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {formatWeightValue(breakdown.frontMassKg, isImperial)} /{' '}
            {formatWeightValue(breakdown.rearMassKg, isImperial)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Static kerb axle split
          </div>
        </div>
      </div>

      {/* Category Distribution Bar */}
      <div className="space-y-2">
        <div className="h-3 w-full rounded-sm overflow-hidden flex bg-slate-200 dark:bg-slate-800">
          {breakdown.categoryTotals.map((cat) => (
            <div
              key={cat.category}
              title={`${cat.category}: ${formatWeightValue(cat.weightKg, isImperial)} (${cat.sharePct}%)`}
              className={`${CATEGORY_BAR_COLORS[cat.category]} h-full transition-all duration-200`}
              style={{ width: `${cat.sharePct}%` }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
          {breakdown.categoryTotals.map((cat) => (
            <span key={cat.category} className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <span
                className={`w-2.5 h-2.5 rounded-xs inline-block ${CATEGORY_BAR_COLORS[cat.category]}`}
                aria-hidden="true"
              />
              <span className="font-sans font-medium">{cat.category}:</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatWeightValue(cat.weightKg, isImperial)}
              </span>
              <span className="text-slate-400">({cat.sharePct}%)</span>
            </span>
          ))}
        </div>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter vehicle components by subsystem"
          className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 text-xs"
        >
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                data-testid={`weight-cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1.5 rounded font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor={`weight-sort-${vehicle.id}`} className="text-slate-500 dark:text-slate-400 font-medium">
            Sort:
          </label>
          <select
            id={`weight-sort-${vehicle.id}`}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'heaviest' | 'lightest' | 'category')}
            className="min-h-[36px] px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-800 dark:text-slate-100 font-medium"
          >
            <option value="heaviest">Heaviest First</option>
            <option value="lightest">Lightest First</option>
            <option value="category">Assembly Order</option>
          </select>
        </div>
      </div>

      {/* Component Weights Table */}
      <div className="space-y-1.5">
        <div className="sm:hidden text-[11px] text-slate-500 dark:text-slate-400">
          Swipe horizontally to view full material &amp; weight share columns →
        </div>
        <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs min-w-[640px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#0E121A] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3 font-semibold">Vehicle Element / Assembly</th>
                <th className="py-2.5 px-3 font-semibold">Construction Material</th>
                <th className="py-2.5 px-3 font-semibold">Zone</th>
                <th className="py-2.5 px-3 font-semibold text-right">Weight</th>
                <th className="py-2.5 px-3 font-semibold w-36">Share of Kerb</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {visibleItems.map((item) => {
                const isUpgraded = selectedUpgradeIds.includes(item.id) && item.lightweightUpgrade;
                const displayKg = isUpgraded
                  ? Math.max(1, Math.round((item.weightKg - item.lightweightUpgrade!.savingsKg) * 10) / 10)
                  : item.weightKg;
                return (
                  <tr
                    key={item.id}
                    data-testid={`element-weight-row-${item.id}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-[#0E121A]/70 transition-colors"
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.category}
                        {item.isUnsprung ? ' · Unsprung Mass' : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {isUpgraded ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          {item.lightweightUpgrade!.material} (Upgraded)
                        </span>
                      ) : (
                        item.material
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.zone}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      {formatWeightValue(displayKg, isImperial)}
                      {isUpgraded && (
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          -{formatWeightValue(item.lightweightUpgrade!.savingsKg, isImperial)}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-xs bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full ${CATEGORY_BAR_COLORS[item.category]}`}
                            style={{ width: `${Math.min(100, item.sharePct * 2.5)}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums w-11 text-right">
                          {item.sharePct.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Lightweighting Weight-Reduction Simulator */}
      {upgradableItems.length > 0 && (
        <div
          data-testid="lightweighting-simulator-box"
          className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E121A] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span>Lightweighting Swap Simulator</span>
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Select aftermarket carbon, forged alloy, or titanium swaps to calculate kerb weight drop and power-to-weight gain.
              </p>
            </div>
            {selectedUpgradeIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedUpgradeIds([])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset Stock Weight</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {upgradableItems.map((item) => {
              const upgrade = item.lightweightUpgrade!;
              const checked = selectedUpgradeIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  data-testid={`lightweight-swap-${item.id}`}
                  className={`flex items-start gap-2.5 p-2.5 rounded-md border transition-colors cursor-pointer ${
                    checked
                      ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/25'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] hover:border-slate-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleUpgrade(item.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-slate-900 dark:text-white leading-snug">
                      {upgrade.label}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      Replaces {item.name.split('(')[0].trim()} ·{' '}
                      <strong className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                        -{formatWeightValue(upgrade.savingsKg, isImperial)}
                      </strong>
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400">Simulated Kerb Weight</div>
              <div
                data-testid="lightweight-new-kerb"
                className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
              >
                {formatWeightValue(lightweightSim.newKerbWeightKg, isImperial)}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Total Mass Saved</div>
              <div
                data-testid="lightweight-total-saved"
                className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5"
              >
                -{formatWeightValue(lightweightSim.totalSavingsKg, isImperial)}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Power-to-Weight</div>
              <div
                data-testid="lightweight-new-ptw"
                className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
              >
                {lightweightSim.newKwPerTonne} kW/t
                {lightweightSim.kwPerTonneGain > 0 && (
                  <span className="text-emerald-700 dark:text-emerald-400 ml-1">
                    (+{lightweightSim.kwPerTonneGain})
                  </span>
                )}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Est. 0-100 km/h Impact</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {lightweightSim.estimatedZeroTo100DeltaSec < 0
                  ? `${lightweightSim.estimatedZeroTo100DeltaSec}s faster`
                  : 'Stock baseline'}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
