import { useMemo } from 'react';
import { Award, CheckCircle2, ExternalLink } from 'lucide-react';
import type { VehicleListing } from '../types/vehicle';
import { buildThreeWayComparisonMatrix } from '../utils/threeWayCompare';

interface ThreeWayComparisonMatrixProps {
  vehicles: VehicleListing[];
}

export function ThreeWayComparisonMatrix({ vehicles }: ThreeWayComparisonMatrixProps) {
  const matrix = useMemo(() => buildThreeWayComparisonMatrix(vehicles), [vehicles]);

  if (matrix.entries.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Side-by-Side 3-Way Verified SA Car Comparison Matrix"
      className="mb-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            Side-by-Side 3-Way Verified SA Comparison Matrix
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Zero-assumption December 2026 SA retail specs (exact BigInt 60m / 10% deposit / 0% balloon @ 11.75% Prime)
          </p>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200">
          {matrix.entries.length} / 3 Verified Slots
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <th className="py-2.5 px-3 font-semibold w-44">Verified Metric</th>
              {matrix.entries.map((e) => (
                <th key={e.id} className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                  <div>{e.label}</div>
                  <div className="text-[11px] font-normal text-slate-500">{e.bodyStyle}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <tr>
              <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                SA Retail Price (ZAR)
              </td>
              {matrix.entries.map((e) => (
                <td key={e.id} className="py-2.5 px-3 font-mono tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-white">{e.priceFormatted}</span>
                  {matrix.lowestPriceId === e.id && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200">
                      Lowest
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                Est. Monthly Instalment
              </td>
              {matrix.entries.map((e) => (
                <td key={e.id} className="py-2.5 px-3 font-mono tabular-nums">
                  <span className="font-semibold text-violet-700 dark:text-violet-300">
                    {e.estimatedMonthlyFormatted} / mo
                  </span>
                  {matrix.lowestMonthlyId === e.id && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-200">
                      Best Monthly
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                Power Output (kW)
              </td>
              {matrix.entries.map((e) => (
                <td key={e.id} className="py-2.5 px-3 font-mono tabular-nums">
                  {e.powerKw !== null ? `${e.powerKw} kW` : 'Not published by OEM'}
                  {matrix.highestPowerId === e.id && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-200">
                      Most Power
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                Peak Torque (Nm)
              </td>
              {matrix.entries.map((e) => (
                <td key={e.id} className="py-2.5 px-3 font-mono tabular-nums">
                  {e.torqueNm !== null ? `${e.torqueNm} Nm` : 'Not published by OEM'}
                  {matrix.highestTorqueId === e.id && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-200">
                      Most Torque
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                Fuel / Energy Economy
              </td>
              {matrix.entries.map((e) => (
                <td key={e.id} className="py-2.5 px-3 font-mono tabular-nums">
                  {e.fuelSummary}
                  {matrix.bestFuelId === e.id && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200">
                      Most Efficient
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                Warranty & Service Plan
              </td>
              {matrix.entries.map((e) => (
                <td key={e.id} className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                  <div>Warranty: {e.warrantySummary}</div>
                  <div className="text-[11px] text-slate-500">Service: {e.servicePlanSummary}</div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">
                Verified Provenance
              </td>
              {matrix.entries.map((e) => (
                <td key={e.id} className="py-2.5 px-3">
                  <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{e.verifiedAt ?? 'Unverified'}</span>
                  </div>
                  {e.sourceUrl ? (
                    <a
                      href={e.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-violet-600 dark:text-violet-400 hover:underline mt-0.5"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-500">No source URL</span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
