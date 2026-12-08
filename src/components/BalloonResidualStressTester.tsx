import { useMemo, useState } from 'react';
import { AlertTriangle, ShieldCheck, TrendingUp } from 'lucide-react';
import {
  evaluateBalloonStress,
  formatZarCents,
  type StressTermMonths,
} from '../utils/balloonStressTester';
import { renderAmortisationWaterfallSvg } from '../utils/amortisationWaterfallSvg';

interface BalloonResidualStressTesterProps {
  vehicleLabel: string;
  vehiclePriceCents: bigint;
  basePrimeRatePct?: number;
}

const STRESS_TERMS: StressTermMonths[] = [48, 60, 72];

export function BalloonResidualStressTester({
  vehicleLabel,
  vehiclePriceCents,
  basePrimeRatePct = 11.75,
}: BalloonResidualStressTesterProps) {
  const [primeDeltaPct, setPrimeDeltaPct] = useState<number>(0);
  const [depositPct, setDepositPct] = useState<number>(10);
  const [balloonPct, setBalloonPct] = useState<number>(30);
  const [termMonths, setTermMonths] = useState<StressTermMonths>(60);

  const stress = useMemo(
    () =>
      evaluateBalloonStress({
        vehiclePriceCents,
        depositPct,
        balloonPct,
        termMonths,
        basePrimeRatePct,
        primeDeltaPct,
      }),
    [vehiclePriceCents, depositPct, balloonPct, termMonths, basePrimeRatePct, primeDeltaPct]
  );

  const shockStyles =
    stress.shockLevel === 'severe'
      ? 'border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
      : stress.shockLevel === 'moderate'
        ? 'border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
        : 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';

  return (
    <section
      aria-label="SA Balloon Payment vs Residual True-Cost Stress-Tester"
      className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            SA Balloon Payment vs. Residual True-Cost Stress-Tester
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Exact integer-cent (BigInt) NCA stress model for {vehicleLabel} ({formatZarCents(vehiclePriceCents)})
          </p>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-200">
          Prime {primeDeltaPct >= 0 ? `+${primeDeltaPct.toFixed(2)}%` : `${primeDeltaPct.toFixed(2)}%`} ({stress.effectiveRatePct.toFixed(2)}%)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
        <label className="block">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            <span>SARB Prime Shock</span>
            <span className="font-mono">{primeDeltaPct >= 0 ? `+${primeDeltaPct.toFixed(2)}%` : `${primeDeltaPct.toFixed(2)}%`}</span>
          </div>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.25}
            value={primeDeltaPct}
            onChange={(e) => setPrimeDeltaPct(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>-2.0%</span>
            <span>Base {basePrimeRatePct}%</span>
            <span>+2.0%</span>
          </div>
        </label>

        <label className="block">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            <span>Deposit</span>
            <span className="font-mono">{depositPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            step={5}
            value={depositPct}
            onChange={(e) => setDepositPct(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
          <div className="text-[10px] text-slate-500 font-mono">
            {formatZarCents(stress.withBalloon.depositCents)} upfront
          </div>
        </label>

        <label className="block">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            <span>Balloon / Residual</span>
            <span className="font-mono">{balloonPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            step={5}
            value={balloonPct}
            onChange={(e) => setBalloonPct(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
          <div className="text-[10px] text-slate-500 font-mono">
            {formatZarCents(stress.withBalloon.balloonLumpSumCents)} final cliff
          </div>
        </label>

        <div>
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Finance Term
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {STRESS_TERMS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTermMonths(t)}
                className={`py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                  termMonths === t
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {t}m
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            With {balloonPct}% Balloon
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {formatZarCents(stress.withBalloon.monthlyInstalmentInclAdminCents)} / mo
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-mono">
            Total Interest: {formatZarCents(stress.withBalloon.totalInterestCents)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">
            Final Lump Sum: {formatZarCents(stress.withBalloon.balloonLumpSumCents)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            Standard 0% Balloon
          </div>
          <div className="text-lg font-mono font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {formatZarCents(stress.withoutBalloon.monthlyInstalmentInclAdminCents)} / mo
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-mono">
            Total Interest: {formatZarCents(stress.withoutBalloon.totalInterestCents)}
          </div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 font-mono">
            Final Lump Sum: R 0.00 (Owned outright)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            True-Cost Delta & Rate Shock
          </div>
          <div className="text-lg font-mono font-bold text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
            +{formatZarCents(stress.extraInterestPenaltyCents)} interest
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-mono">
            Monthly Relief: {formatZarCents(stress.monthlyReliefCents)} / mo
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">
            Prime Shock Delta: {stress.rateShockMonthlyDeltaCents >= 0n ? '+' : ''}
            {formatZarCents(stress.rateShockMonthlyDeltaCents)} / mo
          </div>
        </div>
      </div>

      <div className="mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3 overflow-x-auto">
        <div
          className="min-w-[480px]"
          dangerouslySetInnerHTML={{
            __html: renderAmortisationWaterfallSvg({
              vehicleLabel,
              termMonths,
              stress,
              theme: 'light',
            }),
          }}
        />
      </div>

      <div className={`rounded-xl border p-3.5 text-xs flex items-start gap-2.5 ${shockStyles}`}>
        {stress.shockLevel === 'none' ? (
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        )}
        <span>{stress.shockWarningMessage}</span>
      </div>
    </section>
  );
}
