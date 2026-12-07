import { useEffect, useMemo, useState } from 'react';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  calculateOwnershipBreakdown,
  calculateResaleProjection,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  getEffectivePrice,
  ServiceHistoryType,
  VehicleCondition,
} from '../utils/calculations';

interface ResaleCalculatorViewProps {
  initialVehicleId?: string | null;
}

export function ResaleCalculatorView({ initialVehicleId }: ResaleCalculatorViewProps) {
  const defaultVehicle =
    SA_VEHICLES.find((v) => v.id === initialVehicleId) ?? SA_VEHICLES[1]; // Toyota Hilux default

  const [selectedVehicleId, setSelectedVehicleId] = useState(defaultVehicle.id);
  const [purchasePrice, setPurchasePrice] = useState(getEffectivePrice(defaultVehicle));
  const [baseRetention, setBaseRetention] = useState(defaultVehicle.resaleRetention3YrPct);
  const [fuelEconomy, setFuelEconomy] = useState(defaultVehicle.fuelEconomyL100km);
  const [years, setYears] = useState(4);
  const [annualKm, setAnnualKm] = useState(18000);
  const [condition, setCondition] = useState<VehicleCondition>('excellent');
  const [serviceHistory, setServiceHistory] = useState<ServiceHistoryType>('full-agent');
  const [depositPct, setDepositPct] = useState(10);
  const [interestRatePct, setInterestRatePct] = useState(11.75);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  const activeVehicle = useMemo(
    () => SA_VEHICLES.find((v) => v.id === selectedVehicleId) ?? defaultVehicle,
    [selectedVehicleId, defaultVehicle]
  );

  useEffect(() => {
    if (!initialVehicleId) return;
    const found = SA_VEHICLES.find((v) => v.id === initialVehicleId);
    if (found) {
      setSelectedVehicleId(found.id);
      setPurchasePrice(getEffectivePrice(found));
      setBaseRetention(found.resaleRetention3YrPct);
      setFuelEconomy(found.fuelEconomyL100km);
      setSelectedAddonIds([]);
    }
  }, [initialVehicleId]);

  const handleVehiclePick = (id: string) => {
    setSelectedVehicleId(id);
    setSelectedAddonIds([]);
    const v = SA_VEHICLES.find((item) => item.id === id);
    if (v) {
      setPurchasePrice(getEffectivePrice(v));
      setBaseRetention(v.resaleRetention3YrPct);
      setFuelEconomy(v.fuelEconomyL100km);
    }
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const ownershipBreakdown = useMemo(
    () =>
      calculateOwnershipBreakdown(activeVehicle, {
        annualKm,
        ownershipYears: years,
        selectedAddonIds,
      }),
    [activeVehicle, annualKm, years, selectedAddonIds]
  );

  const effectivePurchaseWithAddons = purchasePrice + ownershipBreakdown.addonsTotalZar;

  const projection = useMemo(
    () =>
      calculateResaleProjection({
        purchasePriceZar: effectivePurchaseWithAddons,
        baseRetention3YrPct: baseRetention,
        ownershipYears: years,
        annualKm,
        condition,
        serviceHistory,
        fuelEconomyL100km: fuelEconomy ?? 7.5,
        depositPct,
        interestRatePct,
      }),
    [
      effectivePurchaseWithAddons,
      baseRetention,
      years,
      annualKm,
      condition,
      serviceHistory,
      fuelEconomy,
      depositPct,
      interestRatePct,
    ]
  );

  const monthlyEnergyZar = Math.round(ownershipBreakdown.annualEnergyOrFuelZar / 12);

  // SVG Depreciation Curve Geometry
  const svgW = 580;
  const svgH = 220;
  const padL = 68;
  const padR = 24;
  const padT = 20;
  const padB = 30;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxVal = Math.max(
    effectivePurchaseWithAddons,
    ...projection.yearlyCurve.map((p) => p.estimatedValueZar)
  );

  const getX = (year: number) => padL + (year / Math.max(1, years)) * plotW;
  const getY = (val: number) => padT + plotH - (val / Math.max(1, maxVal)) * plotH;

  const linePath = projection.yearlyCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(pt.year).toFixed(1)} ${getY(pt.estimatedValueZar).toFixed(1)}`)
    .join(' ');

  return (
    <section className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          South African Resale Value & Cost of Ownership Calculator
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Model depreciation, optional add-ons, stock tyre replacement cycles, and monthly running costs during and after your service & warranty plan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="lg:col-span-5 border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-4"
        >
          <div>
            <label
              htmlFor="resale-vehicle-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Load Model Benchmark from SA Directory
            </label>
            <select
              id="resale-vehicle-select"
              value={selectedVehicleId}
              onChange={(e) => handleVehiclePick(e.target.value)}
              className="w-full px-3 py-2 text-sm font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white"
            >
              {SA_VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.model} ({v.resaleRetention3YrPct}% 3-yr retention)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="resale-price-input"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Purchase Price (ZAR)
              </label>
              <input
                id="resale-price-input"
                type="number"
                min={80000}
                max={15000000}
                step={5000}
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="resale-years-select"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Ownership Term
              </label>
              <select
                id="resale-years-select"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} {yr === 1 ? 'Year' : 'Years'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label
                htmlFor="resale-km-range"
                className="font-semibold text-slate-600 dark:text-slate-400"
              >
                Annual Mileage
              </label>
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {annualKm.toLocaleString()} km / yr
              </span>
            </div>
            <input
              id="resale-km-range"
              type="range"
              min={5000}
              max={45000}
              step={1000}
              value={annualKm}
              onChange={(e) => setAnnualKm(Number(e.target.value))}
              className="w-full accent-[#C93B2B] dark:accent-[#EF5340]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="resale-condition"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Vehicle Condition
              </label>
              <select
                id="resale-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as VehicleCondition)}
                className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white"
              >
                <option value="concours">Concours / Garage Queen</option>
                <option value="excellent">Excellent</option>
                <option value="good">Good (Daily Wear)</option>
                <option value="fair">Fair (Needs Reconditioning)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="resale-history"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Service History
              </label>
              <select
                id="resale-history"
                value={serviceHistory}
                onChange={(e) => setServiceHistory(e.target.value as ServiceHistoryType)}
                className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white"
              >
                <option value="full-agent">Full Franchise Agent History</option>
                <option value="specialist">Independent Specialist FSH</option>
                <option value="partial">Partial / Missing Stamps</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label
                htmlFor="resale-deposit"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Finance Deposit (%)
              </label>
              <input
                id="resale-deposit"
                type="number"
                min={0}
                max={60}
                value={depositPct}
                onChange={(e) => setDepositPct(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="resale-rate"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                SA Interest Rate (% p.a.)
              </label>
              <input
                id="resale-rate"
                type="number"
                min={5}
                max={22}
                step={0.25}
                value={interestRatePct}
                onChange={(e) => setInterestRatePct(Number(e.target.value) || 11.75)}
                className="w-full px-3 py-2 text-sm font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* Optional Dealership Add-ons */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-400">
                Optional Add-ons ({formatPowertrainLabel(activeVehicle)})
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                +{formatZar(ownershipBreakdown.addonsTotalZar)}
              </span>
            </div>
            <div className="space-y-1.5">
              {activeVehicle.addons.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className="flex items-center justify-between gap-2 text-xs py-1 cursor-pointer text-slate-700 dark:text-slate-300"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="accent-[#C93B2B] dark:accent-[#EF5340]"
                      />
                      <span className="truncate">{addon.name}</span>
                    </span>
                    <span className="font-mono tabular-nums shrink-0 text-slate-900 dark:text-white">
                      +{formatZar(addon.costZar)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </form>

        {/* Results & Curve Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Projected Value (Yr {years})
              </div>
              <div
                data-testid="projected-resale-value"
                className="font-mono text-lg font-bold text-slate-900 dark:text-white mt-1 tabular-nums"
              >
                {formatZar(projection.projectedFinalValueZar)}
              </div>
              <div className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                {projection.projectedRetentionPct}% retained
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Total Depreciation
              </div>
              <div className="font-mono text-lg font-bold text-[#C93B2B] dark:text-[#EF5340] mt-1 tabular-nums">
                {formatZar(projection.totalDepreciationZar)}
              </div>
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {formatZar(projection.monthlyDepreciationZar)} / mo
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Est. Finance Payment
              </div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {formatZar(projection.monthlyFinanceEstimateZar)}
              </div>
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {years * 12} months @ {interestRatePct}%
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {activeVehicle.powertrainType === 'EV' ? 'Est. Charging Cost' : 'Est. Monthly Energy'}
              </div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {formatZar(monthlyEnergyZar)}
              </div>
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {formatEfficiency(activeVehicle)}
              </div>
            </div>
          </div>

          {/* Tyres & In-Plan vs Post-Plan Ownership Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Stock Tyres ({activeVehicle.stockTyres.expectedLifeKm.toLocaleString()} km)
              </div>
              <div className="font-mono text-base font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {formatZar(activeVehicle.stockTyres.replacementSetZar)} set
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                {activeVehicle.stockTyres.brandAndModel}
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
              <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                Running Cost (In-Plan)
              </div>
              <div className="font-mono text-base font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {formatZar(ownershipBreakdown.monthlyCostDuringPlanZar)} / mo
              </div>
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {formatZar(ownershipBreakdown.annualCostDuringPlanZar)} / yr
              </div>
            </div>

            <div className="border border-[#C93B2B]/40 dark:border-[#EF5340]/40 rounded-lg p-4 bg-white dark:bg-[#131822]">
              <div className="text-xs text-[#C93B2B] dark:text-[#EF5340] font-semibold">
                After Service & Warranty
              </div>
              <div className="font-mono text-base font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {formatZar(ownershipBreakdown.monthlyCostAfterPlanZar)} / mo
              </div>
              <div className="font-mono text-xs text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                +{formatZar(ownershipBreakdown.postPlanMonthlyIncreaseZar)} / mo post-plan
              </div>
            </div>
          </div>

          {/* SVG Depreciation Chart */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822]">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3">
              Projected ZAR Market Value Curve
            </h3>
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label="Projected vehicle resale value curve over selected years"
            >
              {[0.25, 0.5, 0.75, 1].map((t) => {
                const y = padT + plotH * (1 - t);
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
                    >
                      R{Math.round((maxVal * t) / 1000)}k
                    </text>
                  </g>
                );
              })}

              <path
                d={linePath}
                fill="none"
                className="stroke-[#C93B2B] dark:stroke-[#EF5340]"
                strokeWidth={2.5}
              />

              {projection.yearlyCurve.map((pt) => (
                <g key={pt.year}>
                  <circle
                    cx={getX(pt.year)}
                    cy={getY(pt.estimatedValueZar)}
                    r={4}
                    className="fill-[#C93B2B] dark:fill-[#EF5340]"
                  />
                  <text
                    x={getX(pt.year)}
                    y={svgH - 8}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
                  >
                    Yr {pt.year}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Year-by-Year Schedule Table */}
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822]">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">Year</th>
                  <th className="py-2.5 px-4 text-right">Est. Mileage</th>
                  <th className="py-2.5 px-4 text-right">Retained %</th>
                  <th className="py-2.5 px-4 text-right">Est. Trade / Private Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {projection.yearlyCurve.map((pt) => (
                  <tr key={pt.year}>
                    <td className="py-2.5 px-4 font-mono text-slate-700 dark:text-slate-300">
                      Year {pt.year}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {pt.totalMileageKm.toLocaleString()} km
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {pt.retentionPct}%
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatZar(pt.estimatedValueZar)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
