import { useMemo, useState } from 'react';
import { Plus, Scale, Trash2, TrendingDown, Award } from 'lucide-react';
import { VehicleListing } from '../../types/vehicle';
import { formatEfficiency, formatZarFromCents } from '../../utils/calculations';
import {
  computeEnterpriseTcoCents,
  EnterpriseTcoInput,
  EnterpriseTenant,
} from '../../utils/enterpriseValuation';

interface CompareTcoWorkspaceProps {
  allVehicles: VehicleListing[];
  compareIds: string[];
  onAddCompare: (vehicleId: string) => void;
  onRemoveCompare: (vehicleId: string) => void;
  onLoadBenchmarkTrio: () => void;
  tenant: EnterpriseTenant;
  defaultPrimeRatePct: number;
  defaultMonthlyKm: number;
  petrol95CentsPerLitre: bigint;
  diesel50PpmCentsPerLitre: bigint;
  electricityCentsPerKwh: bigint;
  tradeInEquityCents: bigint;
  onChangeTradeInEquityCents: (cents: bigint) => void;
}

export function CompareTcoWorkspace({
  allVehicles,
  compareIds,
  onAddCompare,
  onRemoveCompare,
  onLoadBenchmarkTrio,
  tenant,
  defaultPrimeRatePct,
  defaultMonthlyKm,
  petrol95CentsPerLitre,
  diesel50PpmCentsPerLitre,
  electricityCentsPerKwh,
  tradeInEquityCents,
  onChangeTradeInEquityCents,
}: CompareTcoWorkspaceProps) {
  const [depositPct, setDepositPct] = useState<number>(10);
  const [balloonPct, setBalloonPct] = useState<number>(30);
  const [termMonths, setTermMonths] = useState<number>(72);
  const [primeRatePct, setPrimeRatePct] = useState<number>(defaultPrimeRatePct);
  const [monthlyKm, setMonthlyKm] = useState<number>(defaultMonthlyKm);
  const [addVehicleId, setAddVehicleId] = useState<string>('');

  const comparedVehicles = useMemo(
    () =>
      compareIds
        .map((id) => allVehicles.find((v) => v.id === id))
        .filter((v): v is VehicleListing => Boolean(v)),
    [compareIds, allVehicles]
  );

  const availableToAdd = useMemo(
    () => allVehicles.filter((v) => !compareIds.includes(v.id)),
    [allVehicles, compareIds]
  );

  const tcoInput: EnterpriseTcoInput = {
    depositPct,
    balloonPct,
    termMonths,
    primeRatePct,
    monthlyKm,
    petrol95CentsPerLitre,
    diesel50PpmCentsPerLitre,
    electricityCentsPerKwh,
    tradeInEquityCents,
    fleetDiscountBps: tenant.fleetDiscountBps,
  };

  const tcoRows = useMemo(
    () =>
      comparedVehicles.map((vehicle) => ({
        vehicle,
        tco: computeEnterpriseTcoCents(vehicle, tcoInput),
      })),
    [comparedVehicles, tcoInput]
  );

  const lowestTcoId = useMemo(() => {
    if (tcoRows.length < 2) return null;
    let best = tcoRows[0];
    for (const row of tcoRows) {
      if (row.tco.totalMonthlyTcoCents < best.tco.totalMonthlyTcoCents) {
        best = row;
      }
    }
    return best.vehicle.id;
  }, [tcoRows]);

  const highestResaleId = useMemo(() => {
    if (tcoRows.length < 2) return null;
    let best = tcoRows[0];
    for (const row of tcoRows) {
      if (row.vehicle.resaleRetention3YrPct > best.vehicle.resaleRetention3YrPct) {
        best = row;
      }
    }
    return best.vehicle.id;
  }, [tcoRows]);

  return (
    <div className="space-y-6" data-testid="compare-tco-workspace">
      {/* Header & Add Vehicle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Side-by-Side Spec &amp; Total Cost of Ownership (TCO) Comparator
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Exact integer-cent ZAR monthly instalment, Prime +2% shock test, fuel/energy, insurance, and residual value modeling.
          </p>
        </div>

        {comparedVehicles.length < 4 && (
          <div className="flex items-center gap-2">
            <select
              aria-label="Add vehicle to comparator"
              data-testid="compare-add-select"
              value={addVehicleId}
              onChange={(e) => setAddVehicleId(e.target.value)}
              className="rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="">Add vehicle to compare...</option>
              {availableToAdd.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.model} ({formatZarFromCents(v.basePriceCents)})
                </option>
              ))}
            </select>
            <button
              type="button"
              data-testid="compare-add-btn"
              disabled={!addVehicleId}
              onClick={() => {
                if (addVehicleId) {
                  onAddCompare(addVehicleId);
                  setAddVehicleId('');
                }
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#5B21B6] disabled:opacity-40 hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add
            </button>
          </div>
        )}
      </div>

      {/* Finance & Operating Assumptions Strip */}
      <section
        aria-label="TCO finance parameters"
        className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
      >
        <div>
          <label htmlFor="tco-deposit" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
            Deposit ({depositPct}%)
          </label>
          <input
            id="tco-deposit"
            type="range"
            min={0}
            max={40}
            step={5}
            value={depositPct}
            onChange={(e) => setDepositPct(Number(e.target.value))}
            className="w-full accent-[#5B21B6]"
          />
        </div>

        <div>
          <label htmlFor="tco-balloon" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
            Balloon ({balloonPct}%)
          </label>
          <input
            id="tco-balloon"
            type="range"
            min={0}
            max={40}
            step={5}
            value={balloonPct}
            onChange={(e) => setBalloonPct(Number(e.target.value))}
            className="w-full accent-[#5B21B6]"
          />
        </div>

        <div>
          <label htmlFor="tco-term" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
            Term (Months)
          </label>
          <select
            id="tco-term"
            value={termMonths}
            onChange={(e) => setTermMonths(Number(e.target.value))}
            className="w-full rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2 py-1 text-xs font-mono tabular-nums"
          >
            <option value={48}>48 months</option>
            <option value={60}>60 months</option>
            <option value={72}>72 months</option>
          </select>
        </div>

        <div>
          <label htmlFor="tco-prime" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
            Prime Rate (%)
          </label>
          <input
            id="tco-prime"
            type="number"
            step={0.25}
            min={7}
            max={18}
            value={primeRatePct}
            onChange={(e) => setPrimeRatePct(Number(e.target.value) || 11.25)}
            className="w-full rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2 py-1 text-xs font-mono tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="tco-km" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
            Monthly km
          </label>
          <input
            id="tco-km"
            type="number"
            step={100}
            min={300}
            max={10000}
            value={monthlyKm}
            onChange={(e) => setMonthlyKm(Math.max(300, Number(e.target.value) || 1500))}
            className="w-full rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2 py-1 text-xs font-mono tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="tco-tradein" className="block text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
            Trade-In Equity (ZAR)
          </label>
          <input
            id="tco-tradein"
            data-testid="tco-tradein-input"
            type="number"
            step={10000}
            min={0}
            value={Number(tradeInEquityCents / 100n)}
            onChange={(e) => {
              const rands = Math.max(0, Math.round(Number(e.target.value) || 0));
              onChangeTradeInEquityCents(BigInt(rands) * 100n);
            }}
            className="w-full rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2 py-1 text-xs font-mono tabular-nums"
          />
        </div>
      </section>

      {/* Empty State */}
      {tcoRows.length === 0 ? (
        <div
          data-testid="compare-empty-state"
          className="rounded-lg border border-dashed border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] p-10 text-center space-y-3"
        >
          <Scale className="w-8 h-8 mx-auto text-slate-400" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            No vehicles selected for comparison
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Select up to 4 verified South African vehicles from the Catalog or load a benchmark trio to compare monthly TCO, balloon shock exposure, and residual values.
          </p>
          <button
            type="button"
            data-testid="load-benchmark-trio-btn"
            onClick={onLoadBenchmarkTrio}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Load SA Benchmark Trio
          </button>
        </div>
      ) : (
        /* Side-by-Side Matrix Table */
        <div className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] overflow-x-auto">
          <table className="w-full text-xs border-collapse" data-testid="compare-matrix-table">
            <thead>
              <tr className="border-b border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19]">
                <th className="text-left p-4 font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 w-52">
                  Metric / Cost Line
                </th>
                {tcoRows.map(({ vehicle }) => (
                  <th key={vehicle.id} className="text-left p-4 min-w-[220px] align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[#5B21B6] dark:text-[#C4B5FD]">
                          {vehicle.brand} / {vehicle.powertrainType}
                        </span>
                        <p className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                          {vehicle.year} {vehicle.model}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveCompare(vehicle.id)}
                        aria-label={`Remove ${vehicle.brand} ${vehicle.model}`}
                        className="p-1 rounded text-slate-400 hover:text-red-500 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2DFEE] dark:divide-[#1F2937]">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-slate-400">
                  Net Vehicle Price (ZAR)
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-3 font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatZarFromCents(tco.netPriceCents)}
                  </td>
                ))}
              </tr>

              <tr className="bg-[#5B21B6]/5 dark:bg-[#7C3AED]/10">
                <th className="text-left px-4 py-3 font-bold text-slate-900 dark:text-white">
                  Total Monthly TCO
                </th>
                {tcoRows.map(({ vehicle, tco }) => {
                  const isWinner = vehicle.id === lowestTcoId;
                  return (
                    <td key={vehicle.id} className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold tabular-nums text-[#5B21B6] dark:text-[#C4B5FD]">
                          {formatZarFromCents(tco.totalMonthlyTcoCents)}/mo
                        </span>
                        {isWinner && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-600 text-white font-mono text-[10px] font-semibold">
                            <TrendingDown className="w-3 h-3" aria-hidden="true" />
                            Lowest
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Monthly Finance ({primeRatePct}%)
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                    {formatZarFromCents(tco.monthlyInstallmentCents)}/mo
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Prime +2% Shock Stress
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {formatZarFromCents(tco.monthlyInstallmentShockCents)}/mo
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Monthly Fuel / Energy ({monthlyKm} km)
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                    {formatZarFromCents(tco.monthlyEnergyCents)}/mo
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Monthly Insurance Estimate
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                    {formatZarFromCents(tco.monthlyInsuranceCents)}/mo
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Maintenance Reserve (5-Yr Avg)
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                    {formatZarFromCents(tco.monthlyMaintenanceReserveCents)}/mo
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Balloon Payment Due ({balloonPct}%)
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                    {formatZarFromCents(tco.balloonDueCents)}
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  3-Year Projected Residual
                </th>
                {tcoRows.map(({ vehicle, tco }) => {
                  const bestResale = vehicle.id === highestResaleId;
                  return (
                    <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                      <span className="font-semibold">{formatZarFromCents(tco.residual3YrCents)}</span>{' '}
                      <span className="text-slate-500">({vehicle.resaleRetention3YrPct}%)</span>
                      {bestResale && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#5B21B6]/15 text-[#5B21B6] dark:text-[#C4B5FD] text-[10px]">
                          <Award className="w-3 h-3" aria-hidden="true" />
                          Top
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  5-Year Projected Residual
                </th>
                {tcoRows.map(({ vehicle, tco }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                    {formatZarFromCents(tco.residual5YrCents)}
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Power &amp; Torque
                </th>
                {tcoRows.map(({ vehicle }) => (
                  <td key={vehicle.id} className="px-4 py-2.5 font-mono tabular-nums">
                    {vehicle.powerKw} kW / {vehicle.torqueNm} Nm
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Drivetrain &amp; Gearbox
                </th>
                {tcoRows.map(({ vehicle }) => (
                  <td key={vehicle.id} className="px-4 py-2.5">
                    {vehicle.drivetrain} / {vehicle.gearbox}
                  </td>
                ))}
              </tr>

              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-slate-600 dark:text-slate-400">
                  Efficiency &amp; Warranty
                </th>
                {tcoRows.map(({ vehicle }) => (
                  <td key={vehicle.id} className="px-4 py-2.5">
                    <div>{formatEfficiency(vehicle)}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{vehicle.warranty}</div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
