import { useEffect, useMemo, useState } from 'react';
import { Fuel, RotateCcw, Zap } from 'lucide-react';
import { VehicleListing, VehicleTrim } from '../types/vehicle';
import { formatZar } from '../utils/calculations';
import {
  calculateAnnualCommuteFuelCost,
  getDefaultFuelEnvironmentForVehicle,
  SA_DEC_2026_FUEL_PRICES,
  SaFuelPriceEnvironment,
  SaFuelPricingRegion,
} from '../utils/tyreFuelAndServiceTracker';

interface FuelCostCalculatorSectionProps {
  vehicle: VehicleListing;
  activeTrim?: VehicleTrim;
  defaultDailyCommuteKm?: number;
}

const DAILY_COMMUTE_PRESETS = [20, 45, 70, 110];

export function FuelCostCalculatorSection({
  vehicle,
  activeTrim,
  defaultDailyCommuteKm = 45,
}: FuelCostCalculatorSectionProps) {
  const [dailyCommuteKm, setDailyCommuteKm] = useState<number>(() =>
    Math.max(2, Math.min(400, Math.round(defaultDailyCommuteKm || 45)))
  );
  const [commuteDaysPerWeek, setCommuteDaysPerWeek] = useState<number>(5);
  const [weekendExtraKmPerWeek, setWeekendExtraKmPerWeek] = useState<number>(60);
  const [priceEnvironment, setPriceEnvironment] =
    useState<SaFuelPriceEnvironment>(() =>
      getDefaultFuelEnvironmentForVehicle(vehicle)
    );
  const [pricingRegion, setPricingRegion] =
    useState<SaFuelPricingRegion>('inland-reef');
  const [customPriceInput, setCustomPriceInput] = useState<string>('');

  useEffect(() => {
    setPriceEnvironment(getDefaultFuelEnvironmentForVehicle(vehicle));
    setCustomPriceInput('');
  }, [vehicle.id, vehicle.fuelType]);

  const parsedCustomPrice = useMemo(() => {
    const trimmed = customPriceInput.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isFinite(num) && num >= 8 && num <= 60 ? num : null;
  }, [customPriceInput]);

  const result = useMemo(
    () =>
      calculateAnnualCommuteFuelCost(
        vehicle,
        {
          dailyCommuteKm,
          commuteDaysPerWeek,
          weekendExtraKmPerWeek,
          priceEnvironment,
          pricingRegion,
          customPricePerLitreZar: parsedCustomPrice,
        },
        activeTrim
      ),
    [
      vehicle,
      dailyCommuteKm,
      commuteDaysPerWeek,
      weekendExtraKmPerWeek,
      priceEnvironment,
      pricingRegion,
      parsedCustomPrice,
      activeTrim,
    ]
  );

  const regionPrices = SA_DEC_2026_FUEL_PRICES[pricingRegion];

  return (
    <section
      data-testid="fuel-cost-calculator-section"
      aria-labelledby={`fuel-cost-heading-${vehicle.id}`}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-4 sm:p-6 space-y-5"
    >
      {/* Header & Petrol / Diesel Environment Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>DMRE Dec 2026 SA Pump Benchmarks</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Petrol 95: R {regionPrices.petrol95PerLitreZar.toFixed(2)}/L
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Diesel 50ppm: R {regionPrices.diesel50ppmPerLitreZar.toFixed(2)}/L
            </span>
          </div>

          <h3
            id={`fuel-cost-heading-${vehicle.id}`}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
          >
            <Fuel
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
              aria-hidden="true"
            />
            <span>Annual Commute Fuel Cost Calculator</span>
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            Estimate yearly South African fuel expenditure for {vehicle.brand}{' '}
            {vehicle.model} from your daily round-trip commute, and toggle between Petrol and Diesel pump price environments.
          </p>
        </div>

        {/* Petrol vs. Diesel Price Environment Toggle */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div
            role="group"
            aria-label="Fuel price environment"
            className="inline-flex items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-[#0E121A] w-full sm:w-auto"
          >
            <button
              type="button"
              data-testid="fuel-env-petrol"
              aria-pressed={priceEnvironment === 'petrol'}
              onClick={() => {
                setPriceEnvironment('petrol');
                setCustomPriceInput('');
              }}
              className={`flex-1 sm:flex-none min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                priceEnvironment === 'petrol'
                  ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Petrol (R {regionPrices.petrol95PerLitreZar.toFixed(2)}/L)
            </button>
            <button
              type="button"
              data-testid="fuel-env-diesel"
              aria-pressed={priceEnvironment === 'diesel'}
              onClick={() => {
                setPriceEnvironment('diesel');
                setCustomPriceInput('');
              }}
              className={`flex-1 sm:flex-none min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                priceEnvironment === 'diesel'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Diesel (R {regionPrices.diesel50ppmPerLitreZar.toFixed(2)}/L)
            </button>
          </div>
        </div>
      </div>

      {/* Inputs Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* Daily Commute Distance */}
        <div className="lg:col-span-5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor={`fuel-daily-commute-${vehicle.id}`}
              className="font-semibold text-slate-700 dark:text-slate-200"
            >
              Daily Commute Distance (Round-Trip)
            </label>
            <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
              {dailyCommuteKm} km / day
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <input
              id={`fuel-daily-commute-${vehicle.id}`}
              data-testid="fuel-daily-commute-input"
              type="number"
              min={2}
              max={400}
              step={1}
              value={dailyCommuteKm}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val)) {
                  setDailyCommuteKm(Math.max(2, Math.min(400, val)));
                }
              }}
              className="w-24 min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white tabular-nums"
            />
            <input
              aria-label="Daily round-trip commute distance slider"
              type="range"
              min={5}
              max={200}
              step={5}
              value={Math.min(200, dailyCommuteKm)}
              onChange={(e) => setDailyCommuteKm(Number(e.target.value))}
              className="flex-1 accent-[#C93B2B] cursor-pointer"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {DAILY_COMMUTE_PRESETS.map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setDailyCommuteKm(km)}
                className={`px-2 py-1 text-[11px] font-mono rounded border transition-colors cursor-pointer whitespace-nowrap ${
                  dailyCommuteKm === km
                    ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/10 text-[#C93B2B] dark:text-[#EF5340] font-semibold'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-600 dark:text-slate-300'
                }`}
              >
                {km} km/day
              </button>
            ))}
          </div>
        </div>

        {/* Commute Days & Weekend Extra */}
        <div className="lg:col-span-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3.5 grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor={`fuel-commute-days-${vehicle.id}`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Commute Days / Wk
            </label>
            <select
              id={`fuel-commute-days-${vehicle.id}`}
              data-testid="fuel-commute-days-select"
              value={commuteDaysPerWeek}
              onChange={(e) => setCommuteDaysPerWeek(Number(e.target.value))}
              className="w-full min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((days) => (
                <option key={days} value={days}>
                  {days} {days === 1 ? 'day' : 'days'} / wk
                </option>
              ))}
            </select>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {result.annualCommuteOnlyKm.toLocaleString()} km/yr work
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`fuel-weekend-km-${vehicle.id}`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Weekend Extra km
            </label>
            <input
              id={`fuel-weekend-km-${vehicle.id}`}
              type="number"
              min={0}
              max={1000}
              step={10}
              value={weekendExtraKmPerWeek}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val)) {
                  setWeekendExtraKmPerWeek(Math.max(0, Math.min(1000, val)));
                }
              }}
              className="w-full min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white tabular-nums"
            />
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {result.totalAnnualKm.toLocaleString()} km/yr total
            </div>
          </div>
        </div>

        {/* Region & Custom R/L Override */}
        <div className="lg:col-span-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3.5 space-y-2.5">
          <div className="space-y-1">
            <label
              htmlFor={`fuel-region-${vehicle.id}`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              SA Pricing Zone
            </label>
            <select
              id={`fuel-region-${vehicle.id}`}
              data-testid="fuel-pricing-region-select"
              value={pricingRegion}
              onChange={(e) =>
                setPricingRegion(e.target.value as SaFuelPricingRegion)
              }
              className="w-full min-h-[38px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="inland-reef">Inland / Gauteng Reef</option>
              <option value="coastal">Coastal (CPT / DBN / PE)</option>
            </select>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <label
                htmlFor={`fuel-custom-price-${vehicle.id}`}
                className="font-medium text-slate-600 dark:text-slate-300"
              >
                Custom Pump R/L
              </label>
              {customPriceInput && (
                <button
                  type="button"
                  onClick={() => setCustomPriceInput('')}
                  className="inline-flex items-center gap-1 text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <input
              id={`fuel-custom-price-${vehicle.id}`}
              type="number"
              min={8}
              max={60}
              step={0.05}
              placeholder={`Default R ${
                priceEnvironment === 'diesel'
                  ? regionPrices.diesel50ppmPerLitreZar.toFixed(2)
                  : regionPrices.petrol95PerLitreZar.toFixed(2)
              }`}
              value={customPriceInput}
              onChange={(e) => setCustomPriceInput(e.target.value)}
              className="w-full min-h-[38px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-white tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Output KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-1">
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-3.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Annual Fuel Expenditure ({priceEnvironment === 'diesel' ? 'Diesel' : 'Petrol'})
          </div>
          <div
            data-testid="fuel-annual-expenditure"
            className="font-mono text-xl sm:text-2xl font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-1"
          >
            {formatZar(result.annualTotalFuelCostZar)}
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
            Commute only: {formatZar(result.annualCommuteOnlyCostZar)}/yr
          </div>
        </div>

        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-3.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Monthly / Weekly Fuel Budget
          </div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {formatZar(result.monthlyFuelCostZar)}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/mo</span>
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
            {formatZar(result.weeklyFuelCostZar)}/wk · R {result.costPerKmZar.toFixed(2)}/km
          </div>
        </div>

        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-3.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Annual Fuel Volume
          </div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {result.annualLitresConsumed.toLocaleString()} L
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
            {result.consumptionL100kmUsed} L/100km @ R {result.effectivePricePerLitreZar.toFixed(2)}/L
          </div>
        </div>

        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-3.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Petrol vs. Diesel Delta (Same Distance)
          </div>
          <div
            data-testid="fuel-petrol-diesel-delta"
            className="font-mono text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1"
          >
            {formatZar(Math.abs(result.petrolVsDieselDeltaZar))}/yr
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
            Petrol {formatZar(result.petrolEnvironmentAnnualZar)} vs Diesel{' '}
            {formatZar(result.dieselEnvironmentAnnualZar)}
          </div>
        </div>
      </div>

      {/* EV Native Charging Savings Callout (when inspecting an EV) */}
      {result.isElectricVehicle &&
        result.evNativeAnnualElectricityZar !== null &&
        result.evSavingsVsSelectedFuelZar !== null && (
          <div className="rounded-md border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2">
              <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold text-emerald-900 dark:text-emerald-200">
                  EV Home + Public Charging Reality ({result.evKwhPer100km} kWh/100km)
                </div>
                <p className="text-emerald-800/90 dark:text-emerald-300/90 mt-0.5">
                  Actual annual electricity cost is{' '}
                  <strong className="font-mono tabular-nums">
                    {formatZar(result.evNativeAnnualElectricityZar)}/yr
                  </strong>
                   - saving{' '}
                  <strong className="font-mono tabular-nums">
                    {formatZar(result.evSavingsVsSelectedFuelZar)}/yr
                  </strong>{' '}
                  versus the equivalent SA {priceEnvironment} benchmark shown above.
                </p>
              </div>
            </div>
          </div>
        )}

      <p className="text-xs text-slate-600 dark:text-slate-400">
        {result.environmentContextNote}
      </p>
    </section>
  );
}
