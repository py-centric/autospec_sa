import { useEffect, useMemo, useState } from 'react';
import { Calculator, ArrowUpRight, Info } from 'lucide-react';
import { SA_VEHICLES } from '../data/saVehicles';
import { VehicleListing } from '../types/vehicle';
import {
  calculateOwnershipBreakdown,
  calculateVehicleFinance,
  formatZar,
  getEffectivePrice,
} from '../utils/calculations';
import { BalloonResidualStressTester } from './BalloonResidualStressTester';

interface FinanceCalculatorViewProps {
  initialVehicleId?: string | null;
  onInspectVehicle?: (vehicle: VehicleListing) => void;
}

const TERM_OPTIONS = [36, 48, 60, 72] as const;

export function FinanceCalculatorView({
  initialVehicleId,
  onInspectVehicle,
}: FinanceCalculatorViewProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    initialVehicleId && SA_VEHICLES.some((v) => v.id === initialVehicleId)
      ? initialVehicleId
      : SA_VEHICLES[0].id
  );
  const [selectedTrimIdx, setSelectedTrimIdx] = useState(0);
  const [useCustomPrice, setUseCustomPrice] = useState(false);
  const [customPriceZar, setCustomPriceZar] = useState(824500);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  const [depositPct, setDepositPct] = useState(10);
  const [tradeInZar, setTradeInZar] = useState(0);
  const [balloonPct, setBalloonPct] = useState(25);
  const [termMonths, setTermMonths] = useState<number>(60);
  const [interestRatePct, setInterestRatePct] = useState(11.75);
  const [includeFees, setIncludeFees] = useState(true);

  useEffect(() => {
    if (initialVehicleId && SA_VEHICLES.some((v) => v.id === initialVehicleId)) {
      setSelectedVehicleId(initialVehicleId);
      setSelectedTrimIdx(0);
      setUseCustomPrice(false);
      setSelectedAddonIds([]);
    }
  }, [initialVehicleId]);

  const selectedVehicle = useMemo(
    () => SA_VEHICLES.find((v) => v.id === selectedVehicleId) ?? SA_VEHICLES[0],
    [selectedVehicleId]
  );

  const selectedTrim = selectedVehicle.trims[selectedTrimIdx] ?? selectedVehicle.trims[0];

  const baseVehiclePriceZar = useCustomPrice
    ? customPriceZar
    : selectedTrim
    ? selectedTrim.specialPriceZar ?? selectedTrim.priceZar
    : getEffectivePrice(selectedVehicle);

  const addonsTotalZar = useMemo(() => {
    if (useCustomPrice) return 0;
    return selectedVehicle.addons
      .filter((a) => selectedAddonIds.includes(a.id))
      .reduce((sum, a) => sum + a.costZar, 0);
  }, [useCustomPrice, selectedVehicle, selectedAddonIds]);

  const grossVehiclePriceZar = baseVehiclePriceZar + addonsTotalZar;
  const depositZar = Math.round(grossVehiclePriceZar * (depositPct / 100));

  const finance = useMemo(
    () =>
      calculateVehicleFinance({
        vehiclePriceZar: baseVehiclePriceZar,
        addonsTotalZar,
        depositZar,
        tradeInZar,
        balloonPct,
        termMonths,
        interestRatePct,
        initiationFeeZar: includeFees ? 1208 : 0,
        monthlyAdminFeeZar: includeFees ? 69 : 0,
      }),
    [
      baseVehiclePriceZar,
      addonsTotalZar,
      depositZar,
      tradeInZar,
      balloonPct,
      termMonths,
      interestRatePct,
      includeFees,
    ]
  );

  const ownership = useMemo(
    () =>
      calculateOwnershipBreakdown(selectedVehicle, {
        annualKm: 18000,
        ownershipYears: 5,
        selectedAddonIds,
      }),
    [selectedVehicle, selectedAddonIds]
  );

  const termMatrix = useMemo(
    () =>
      TERM_OPTIONS.map((months) => ({
        months,
        result: calculateVehicleFinance({
          vehiclePriceZar: baseVehiclePriceZar,
          addonsTotalZar,
          depositZar,
          tradeInZar,
          balloonPct,
          termMonths: months,
          interestRatePct,
          initiationFeeZar: includeFees ? 1208 : 0,
          monthlyAdminFeeZar: includeFees ? 69 : 0,
        }),
      })),
    [
      baseVehiclePriceZar,
      addonsTotalZar,
      depositZar,
      tradeInZar,
      balloonPct,
      interestRatePct,
      includeFees,
    ]
  );

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const totalOutlayDenominator = Math.max(1, finance.totalCostOfCreditZar);
  const equitySharePct = Math.round(
    (finance.upfrontEquityZar / totalOutlayDenominator) * 100
  );
  const capitalRepaidPct = Math.round(
    (Math.max(0, finance.financedPrincipalZar - finance.balloonAmountZar) /
      totalOutlayDenominator) *
      100
  );
  const balloonSharePct = Math.round(
    (finance.balloonAmountZar / totalOutlayDenominator) * 100
  );
  const interestSharePct = Math.max(
    0,
    100 - equitySharePct - capitalRepaidPct - balloonSharePct
  );

  return (
    <div data-testid="finance-calculator-view" className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            South African NCA Instalment Sale & Residual Model · VAT Included
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2.5">
            <Calculator className="w-6 h-6 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>SA Vehicle Finance Calculator</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Calculate monthly instalments with deposit, trade-in equity, balloon residual, SA Prime-linked interest rates, and total monthly motoring cost.
          </p>
        </div>

        {!useCustomPrice && onInspectVehicle && (
          <button
            type="button"
            onClick={() => onInspectVehicle(selectedVehicle)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <span>Inspect {selectedVehicle.model}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Controls */}
        <section className="lg:col-span-5 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Vehicle & Deal Structure
            </h2>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomPrice}
                onChange={(e) => setUseCustomPrice(e.target.checked)}
                className="accent-[#C93B2B] dark:accent-[#EF5340]"
              />
              <span>Custom ZAR Price</span>
            </label>
          </div>

          {!useCustomPrice ? (
            <div className="space-y-3 text-xs">
              <div>
                <label
                  htmlFor="finance-vehicle-select"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Select Directory Vehicle
                </label>
                <select
                  id="finance-vehicle-select"
                  value={selectedVehicle.id}
                  onChange={(e) => {
                    setSelectedVehicleId(e.target.value);
                    setSelectedTrimIdx(0);
                    setSelectedAddonIds([]);
                  }}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-medium"
                >
                  {SA_VEHICLES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.model} ({formatZar(getEffectivePrice(v))})
                    </option>
                  ))}
                </select>
              </div>

              {selectedVehicle.trims.length > 1 && (
                <div>
                  <label
                    htmlFor="finance-trim-select"
                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Trim Grade
                  </label>
                  <select
                    id="finance-trim-select"
                    value={selectedTrimIdx}
                    onChange={(e) => setSelectedTrimIdx(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                  >
                    {selectedVehicle.trims.map((t, idx) => (
                      <option key={t.id} value={idx}>
                        {t.name} ({formatZar(t.specialPriceZar ?? t.priceZar)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedVehicle.addons.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <div className="font-semibold text-slate-700 dark:text-slate-300">
                    Optional SA Dealership Add-ons
                  </div>
                  {selectedVehicle.addons.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="accent-[#C93B2B] dark:accent-[#EF5340]"
                          />
                          <span className="text-slate-800 dark:text-slate-200 truncate">
                            {addon.name}
                          </span>
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white shrink-0 tabular-nums">
                          +{formatZar(addon.costZar)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs">
              <label
                htmlFor="finance-custom-price"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Custom Vehicle Purchase Price (ZAR)
              </label>
              <input
                id="finance-custom-price"
                type="number"
                min={80000}
                max={12000000}
                step={10000}
                value={customPriceZar}
                onChange={(e) => setCustomPriceZar(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono"
              />
            </div>
          )}

          {/* Deposit Slider */}
          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label
                htmlFor="finance-deposit-pct"
                className="font-semibold text-slate-700 dark:text-slate-300"
              >
                Cash Deposit ({depositPct}%)
              </label>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {formatZar(depositZar)}
              </span>
            </div>
            <input
              id="finance-deposit-pct"
              data-testid="finance-deposit-input"
              type="range"
              min={0}
              max={50}
              step={5}
              value={depositPct}
              onChange={(e) => setDepositPct(Number(e.target.value))}
              className="w-full accent-[#C93B2B] dark:accent-[#EF5340]"
            />
          </div>

          {/* Trade-In Equity */}
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <label
                htmlFor="finance-tradein"
                className="font-semibold text-slate-700 dark:text-slate-300"
              >
                Trade-In Net Equity (ZAR)
              </label>
              <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                {formatZar(tradeInZar)}
              </span>
            </div>
            <input
              id="finance-tradein"
              data-testid="finance-tradein-input"
              type="number"
              min={0}
              max={5000000}
              step={10000}
              value={tradeInZar}
              onChange={(e) => setTradeInZar(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono"
            />
          </div>

          {/* Balloon / Residual */}
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <label
                htmlFor="finance-balloon-pct"
                className="font-semibold text-slate-700 dark:text-slate-300"
              >
                Balloon / Residual ({balloonPct}%)
              </label>
              <span
                data-testid="finance-balloon-amount"
                className="font-mono font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums"
              >
                {formatZar(finance.balloonAmountZar)}
              </span>
            </div>
            <input
              id="finance-balloon-pct"
              data-testid="finance-balloon-input"
              type="range"
              min={0}
              max={40}
              step={5}
              value={balloonPct}
              onChange={(e) => setBalloonPct(Number(e.target.value))}
              className="w-full accent-[#C93B2B] dark:accent-[#EF5340]"
            />
          </div>

          {/* Term Selector */}
          <div className="space-y-1.5 text-xs">
            <div className="font-semibold text-slate-700 dark:text-slate-300">
              Finance Term (Months)
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TERM_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  data-testid={`finance-term-${m}`}
                  onClick={() => setTermMonths(m)}
                  className={`py-2 rounded-md border font-mono font-semibold cursor-pointer transition-colors ${
                    termMonths === m
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {m} mo
                </button>
              ))}
            </div>
          </div>

          {/* Interest Rate & NCA Fees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div>
              <label
                htmlFor="finance-rate"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Interest Rate (% p.a.)
              </label>
              <input
                id="finance-rate"
                data-testid="finance-rate-input"
                type="number"
                min={0}
                max={24}
                step={0.25}
                value={interestRatePct}
                onChange={(e) => setInterestRatePct(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="flex items-end">
              <label className="w-full flex items-center gap-2 px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={includeFees}
                  onChange={(e) => setIncludeFees(e.target.checked)}
                  className="accent-[#C93B2B] dark:accent-[#EF5340]"
                />
                <span>SA NCA Fees (R1,208 + R69/mo)</span>
              </label>
            </div>
          </div>
        </section>

        {/* Right: Results, Breakdown & Term Comparison */}
        <div className="lg:col-span-7 space-y-6">
          {/* Primary KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Estimated Monthly Instalment ({termMonths} Months)
              </div>
              <div
                data-testid="finance-monthly-instalment"
                className="font-mono text-3xl font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-1"
              >
                {formatZar(finance.monthlyInstalmentInclAdminZar)}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  {' '}
                  / mo
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-mono tabular-nums">
                Financed Principal: {formatZar(finance.financedPrincipalZar)} · Rate:{' '}
                {interestRatePct.toFixed(2)}%
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Final Balloon Due at Month {termMonths}
              </div>
              <div
                data-testid="finance-balloon-summary"
                className="font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-1"
              >
                {formatZar(finance.balloonAmountZar)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                {balloonPct === 0
                  ? 'Zero residual - vehicle fully paid off after final instalment'
                  : `${balloonPct}% residual must be settled, refinanced, or traded at term end`}
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Total Interest & Monthly Admin Fees
              </div>
              <div
                data-testid="finance-total-interest"
                className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-1"
              >
                {formatZar(finance.totalInterestZar + finance.totalAdminFeesZar)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5 tabular-nums">
                Interest {formatZar(finance.totalInterestZar)} + Admin{' '}
                {formatZar(finance.totalAdminFeesZar)}
              </div>
            </div>

            <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Total Cost of Credit (Vehicle + Finance)
              </div>
              <div
                data-testid="finance-total-credit"
                className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-1"
              >
                {formatZar(finance.totalCostOfCreditZar)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5 tabular-nums">
                Vehicle Price: {formatZar(finance.grossPriceZar)}
              </div>
            </div>
          </section>

          {/* Capital Allocation Visual Bar */}
          <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Total Cost Allocation Over {termMonths} Months
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                100% = {formatZar(finance.totalCostOfCreditZar)}
              </span>
            </div>

            <div className="h-3.5 w-full rounded-md overflow-hidden flex bg-slate-100 dark:bg-slate-800">
              {equitySharePct > 0 && (
                <div
                  style={{ width: `${equitySharePct}%` }}
                  className="bg-emerald-600 dark:bg-emerald-500"
                  title={`Deposit & Trade-In: ${equitySharePct}%`}
                />
              )}
              {capitalRepaidPct > 0 && (
                <div
                  style={{ width: `${capitalRepaidPct}%` }}
                  className="bg-slate-800 dark:bg-slate-300"
                  title={`Amortized Capital: ${capitalRepaidPct}%`}
                />
              )}
              {balloonSharePct > 0 && (
                <div
                  style={{ width: `${balloonSharePct}%` }}
                  className="bg-amber-500 dark:bg-amber-400"
                  title={`Balloon Settlement: ${balloonSharePct}%`}
                />
              )}
              {interestSharePct > 0 && (
                <div
                  style={{ width: `${interestSharePct}%` }}
                  className="bg-[#C93B2B] dark:bg-[#EF5340]"
                  title={`Interest & Fees: ${interestSharePct}%`}
                />
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
              <div>
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold block">
                  Deposit + Trade-In
                </span>
                <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                  {formatZar(finance.upfrontEquityZar)} ({equitySharePct}%)
                </span>
              </div>
              <div>
                <span className="text-slate-800 dark:text-slate-200 font-semibold block">
                  Amortized Principal
                </span>
                <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                  {formatZar(
                    Math.max(0, finance.financedPrincipalZar - finance.balloonAmountZar)
                  )}{' '}
                  ({capitalRepaidPct}%)
                </span>
              </div>
              <div>
                <span className="text-amber-700 dark:text-amber-400 font-semibold block">
                  Balloon Settlement
                </span>
                <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                  {formatZar(finance.balloonAmountZar)} ({balloonSharePct}%)
                </span>
              </div>
              <div>
                <span className="text-[#C93B2B] dark:text-[#EF5340] font-semibold block">
                  Interest & Fees
                </span>
                <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                  {formatZar(finance.totalInterestZar + finance.totalAdminFeesZar)} (
                  {interestSharePct}%)
                </span>
              </div>
            </div>
          </section>

          {/* Term Comparison Table */}
          <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Term Comparison (36 / 48 / 60 / 72 Months)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Term</th>
                    <th className="py-2 px-3 font-semibold">Monthly Instalment</th>
                    <th className="py-2 px-3 font-semibold">Balloon ({balloonPct}%)</th>
                    <th className="py-2 px-3 font-semibold">Total Interest</th>
                    <th className="py-2 pl-3 font-semibold">Total Credit Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {termMatrix.map(({ months, result }) => {
                    const isSelected = months === termMonths;
                    return (
                      <tr
                        key={months}
                        className={
                          isSelected
                            ? 'bg-[#C93B2B]/5 dark:bg-[#EF5340]/10 font-semibold'
                            : ''
                        }
                      >
                        <td className="py-2.5 pr-3 font-mono text-slate-900 dark:text-white tabular-nums">
                          {months} mo
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                          {formatZar(result.monthlyInstalmentInclAdminZar)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {formatZar(result.balloonAmountZar)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {formatZar(result.totalInterestZar)}
                        </td>
                        <td className="py-2.5 pl-3 font-mono text-slate-900 dark:text-white tabular-nums">
                          {formatZar(result.totalCostOfCreditZar)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {!useCustomPrice && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Combined SA monthly budget for{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {selectedVehicle.brand} {selectedVehicle.model}
                  </strong>
                  : {formatZar(finance.monthlyInstalmentInclAdminZar)} instalment +{' '}
                  {formatZar(ownership.monthlyCostDuringPlanZar)} estimated in-plan fuel,
                  insurance & tyre wear ={' '}
                  <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                    {formatZar(
                      finance.monthlyInstalmentInclAdminZar +
                        ownership.monthlyCostDuringPlanZar
                    )}{' '}
                    / mo
                  </strong>
                  .
                </span>
              </div>
            )}
          </section>
        </div>
      </div>

      <BalloonResidualStressTester
        vehicleLabel={`${selectedVehicle.brand} ${selectedVehicle.model}`}
        vehiclePriceCents={
          useCustomPrice
            ? BigInt(Math.round(customPriceZar * 100))
            : (selectedVehicle.basePriceCents ?? BigInt(Math.round(getEffectivePrice(selectedVehicle) * 100)))
        }
        basePrimeRatePct={interestRatePct}
      />
    </div>
  );
}
