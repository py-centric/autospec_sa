import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2, FolderPlus } from 'lucide-react';
import { SaProvince, VehicleListing } from '../../types/vehicle';
import { formatZarFromCents } from '../../utils/calculations';
import {
  estimateTradeInValuationCents,
  ServiceHistoryGrade,
  VehicleCondition,
} from '../../utils/enterpriseValuation';

interface ValuationWorkspaceProps {
  allVehicles: VehicleListing[];
  initialVehicleId?: string;
  initialTrimId?: string;
  onApplyTradeInToTco: (tradeInCents: bigint) => void;
  onAddOwnedToGarage: (entry: {
    vehicleId: string;
    trimId: string;
    modelYear: number;
    mileageKm: number;
    condition: VehicleCondition;
    serviceHistory: ServiceHistoryGrade;
    estimatedTradeInCents: bigint;
  }) => void;
}

export function ValuationWorkspace({
  allVehicles,
  initialVehicleId,
  initialTrimId,
  onApplyTradeInToTco,
  onAddOwnedToGarage,
}: ValuationWorkspaceProps) {
  const [vehicleId, setVehicleId] = useState<string>(initialVehicleId || allVehicles[0]?.id || '');
  const [trimId, setTrimId] = useState<string>(initialTrimId || '');
  const [modelYear, setModelYear] = useState<number>(2023);
  const [mileageKm, setMileageKm] = useState<number>(48000);
  const [condition, setCondition] = useState<VehicleCondition>('excellent');
  const [serviceHistory, setServiceHistory] = useState<ServiceHistoryGrade>('full-agent');
  const [province, setProvince] = useState<SaProvince>('Gauteng');
  const [actionFeedback, setActionFeedback] = useState<string>('');

  const selectedVehicle = useMemo(
    () => allVehicles.find((v) => v.id === vehicleId) ?? allVehicles[0],
    [allVehicles, vehicleId]
  );

  useEffect(() => {
    if (initialVehicleId) {
      setVehicleId(initialVehicleId);
    }
  }, [initialVehicleId]);

  useEffect(() => {
    if (selectedVehicle) {
      const validTrim = selectedVehicle.trims.find((t) => t.id === trimId);
      if (!validTrim) {
        setTrimId(selectedVehicle.trims[0]?.id ?? '');
      }
    }
  }, [selectedVehicle, trimId]);

  const selectedTrim = selectedVehicle?.trims.find((t) => t.id === trimId) ?? selectedVehicle?.trims[0];

  const valuation = useMemo(() => {
    if (!selectedVehicle) return null;
    return estimateTradeInValuationCents(
      selectedVehicle,
      {
        modelYear,
        mileageKm,
        condition,
        serviceHistory,
        province,
        referenceYear: 2026,
      },
      selectedTrim
    );
  }, [selectedVehicle, selectedTrim, modelYear, mileageKm, condition, serviceHistory, province]);

  if (!selectedVehicle || !valuation) return null;

  const maxCurve = valuation.fiveYearProjection[0]?.retailCents ?? 1n;

  return (
    <div className="space-y-6" data-testid="valuation-workspace">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          South African Vehicle Valuation &amp; Trade-In Estimator
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          Calibrated to verified December 2026 SA retail list pricing, segment retention curves, mileage variance, and regional market demand.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Controls */}
        <section
          aria-label="Valuation inputs"
          className="lg:col-span-5 rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Calculator className="w-4 h-4 text-[#5B21B6] dark:text-[#A78BFA]" aria-hidden="true" />
            Asset Specification &amp; Condition
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="val-vehicle" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                Vehicle Model
              </label>
              <select
                id="val-vehicle"
                data-testid="val-vehicle-select"
                value={selectedVehicle.id}
                onChange={(e) => {
                  setVehicleId(e.target.value);
                  setActionFeedback('');
                }}
                className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-3 py-2 text-xs font-medium"
              >
                {allVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.model} ({v.bodyStyle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="val-trim" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                Derivative / Trim
              </label>
              <select
                id="val-trim"
                data-testid="val-trim-select"
                value={selectedTrim?.id ?? ''}
                onChange={(e) => setTrimId(e.target.value)}
                className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-3 py-2 text-xs font-medium"
              >
                {selectedVehicle.trims.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="val-year" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Model Year
                </label>
                <select
                  id="val-year"
                  data-testid="val-year-select"
                  value={modelYear}
                  onChange={(e) => setModelYear(Number(e.target.value))}
                  className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-3 py-2 text-xs font-mono tabular-nums"
                >
                  {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="val-mileage" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Odometer (km)
                </label>
                <input
                  id="val-mileage"
                  data-testid="val-mileage-input"
                  type="number"
                  min={0}
                  max={350000}
                  step={5000}
                  value={mileageKm}
                  onChange={(e) => setMileageKm(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-3 py-2 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="val-condition" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Condition Grade
                </label>
                <select
                  id="val-condition"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as VehicleCondition)}
                  className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-3 py-2 text-xs font-medium"
                >
                  <option value="concours">Concours / Demo Mint</option>
                  <option value="excellent">Excellent (Clean DEKRA)</option>
                  <option value="good">Good (Minor Wear)</option>
                  <option value="fair">Fair (Reconditioning Needed)</option>
                </select>
              </div>

              <div>
                <label htmlFor="val-history" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Service History
                </label>
                <select
                  id="val-history"
                  value={serviceHistory}
                  onChange={(e) => setServiceHistory(e.target.value as ServiceHistoryGrade)}
                  className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-3 py-2 text-xs font-medium"
                >
                  <option value="full-agent">Full Franchise Agent FSH</option>
                  <option value="specialist">RMI / Specialist History</option>
                  <option value="partial">Partial / Unverified</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="val-province" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                South African Province
              </label>
              <select
                id="val-province"
                value={province}
                onChange={(e) => setProvince(e.target.value as SaProvince)}
                className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-3 py-2 text-xs font-medium"
              >
                <option value="Gauteng">Gauteng</option>
                <option value="Western Cape">Western Cape</option>
                <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                <option value="Eastern Cape">Eastern Cape</option>
                <option value="Other SA">Other SA Provinces</option>
              </select>
            </div>
          </div>
        </section>

        {/* Right: Valuation Output & 5-Year Curve */}
        <section
          aria-label="Valuation results"
          className="lg:col-span-7 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-[#5B21B6]/40 bg-[#5B21B6]/5 dark:bg-[#7C3AED]/15 p-4">
              <p className="text-[11px] font-mono uppercase text-[#5B21B6] dark:text-[#C4B5FD]">
                Dealer Trade-In Mid
              </p>
              <p
                data-testid="val-tradein-mid"
                className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white"
              >
                {formatZarFromCents(valuation.tradeInMidCents)}
              </p>
              <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                Range: {formatZarFromCents(valuation.tradeInLowCents)} -{' '}
                {formatZarFromCents(valuation.tradeInHighCents)}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-4">
              <p className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                Private Sale Est.
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatZarFromCents(valuation.privateRetailCents)}
              </p>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                Direct peer-to-peer ZAR
              </p>
            </div>

            <div className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-4">
              <p className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                Dealer Forecourt Retail
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {formatZarFromCents(valuation.dealerRetailCents)}
              </p>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {valuation.retentionPct}% of new list ({valuation.mileageDeltaPct >= 0 ? '+' : ''}
                {valuation.mileageDeltaPct}% km adj)
              </p>
            </div>
          </div>

          {/* 5-Year Residual Depreciation Bar Chart */}
          <div className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                5-Year Forward Depreciation Schedule (ZAR)
              </h2>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                New List: {formatZarFromCents(valuation.newListPriceCents)}
              </span>
            </div>

            <div className="space-y-2.5">
              {valuation.fiveYearProjection.map((point) => {
                const retailPct = Math.max(
                  12,
                  Math.round((Number(point.retailCents) / Number(maxCurve)) * 100)
                );
                const tradePct = Math.max(
                  10,
                  Math.round((Number(point.tradeInCents) / Number(maxCurve)) * 100)
                );
                return (
                  <div key={point.year} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="font-bold text-slate-900 dark:text-white">{point.year}</span>
                      <span className="text-slate-600 dark:text-slate-300">
                        Trade: {formatZarFromCents(point.tradeInCents)} / Retail:{' '}
                        {formatZarFromCents(point.retailCents)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded bg-[#F1EFF8] dark:bg-[#0B0F19] overflow-hidden relative">
                      <div
                        className="h-full bg-[#7C3AED]/35 rounded"
                        style={{ width: `${retailPct}%` }}
                      />
                      <div
                        className="h-full bg-[#5B21B6] rounded absolute top-0 left-0"
                        style={{ width: `${tradePct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E2DFEE] dark:border-[#1F2937] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="apply-tradein-tco-btn"
                onClick={() => {
                  onApplyTradeInToTco(valuation.tradeInMidCents);
                  setActionFeedback(
                    `Applied ${formatZarFromCents(valuation.tradeInMidCents)} trade-in equity to TCO Comparator.`
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Apply Trade-In to TCO
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="add-valued-garage-btn"
                onClick={() => {
                  onAddOwnedToGarage({
                    vehicleId: selectedVehicle.id,
                    trimId: selectedTrim?.id ?? '',
                    modelYear,
                    mileageKm,
                    condition,
                    serviceHistory,
                    estimatedTradeInCents: valuation.tradeInMidCents,
                  });
                  setActionFeedback('Added valued vehicle to Owned Garage Portfolio.');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
              >
                <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                Save to Garage Inventory
              </button>

              {actionFeedback && (
                <span
                  data-testid="valuation-feedback"
                  className="inline-flex items-center gap-1 text-xs font-mono text-emerald-700 dark:text-emerald-400"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {actionFeedback}
                </span>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
