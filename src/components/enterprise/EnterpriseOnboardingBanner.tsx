import { useState } from 'react';
import { CheckCircle2, SlidersHorizontal, X } from 'lucide-react';
import { DriverOnboardingProfile, PowertrainType, PrimaryUseCase } from '../../types/vehicle';
import { formatZar } from '../../utils/calculations';

interface EnterpriseOnboardingBannerProps {
  profile: DriverOnboardingProfile;
  open: boolean;
  onApply: (profile: DriverOnboardingProfile) => void;
  onDismiss: () => void;
}

export function EnterpriseOnboardingBanner({
  profile,
  open,
  onApply,
  onDismiss,
}: EnterpriseOnboardingBannerProps) {
  const [maxBudgetZar, setMaxBudgetZar] = useState<number>(profile.maxBudgetZar);
  const [primaryUse, setPrimaryUse] = useState<PrimaryUseCase>(profile.primaryUse);
  const [preferredPowertrain, setPreferredPowertrain] = useState<'any' | PowertrainType>(
    profile.preferredPowertrain
  );
  const [monthlyKm, setMonthlyKm] = useState<number>(profile.monthlyKm);

  if (!open) return null;

  return (
    <section
      aria-label="Procurement profile onboarding"
      data-testid="onboarding-banner"
      className="rounded-lg border border-[#5B21B6]/30 dark:border-[#7C3AED]/40 bg-white dark:bg-[#111827] p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-md bg-[#5B21B6]/10 dark:bg-[#7C3AED]/20 text-[#5B21B6] dark:text-[#C4B5FD] flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Configure Procurement &amp; TCO Benchmark Profile
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Set your target ZAR budget ceiling, monthly mileage, and powertrain preference to calibrate catalog fit scores and TCO projections.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss onboarding profile"
          className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="onboard-budget" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
            Budget Ceiling ({formatZar(maxBudgetZar)})
          </label>
          <input
            id="onboard-budget"
            type="range"
            min={250000}
            max={2500000}
            step={50000}
            value={maxBudgetZar}
            onChange={(e) => setMaxBudgetZar(Number(e.target.value))}
            className="w-full accent-[#5B21B6]"
          />
        </div>

        <div>
          <label htmlFor="onboard-use" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
            Primary Duty Cycle
          </label>
          <select
            id="onboard-use"
            value={primaryUse}
            onChange={(e) => setPrimaryUse(e.target.value as PrimaryUseCase)}
            className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="urban-commute">Urban Commute &amp; Corporate</option>
            <option value="highway-touring">Highway &amp; Inter-City Touring</option>
            <option value="bakkie-overland">Commercial Bakkie / 4x4 Fleet</option>
            <option value="track-weekend">Executive Performance</option>
          </select>
        </div>

        <div>
          <label htmlFor="onboard-powertrain" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
            Powertrain Target
          </label>
          <select
            id="onboard-powertrain"
            value={preferredPowertrain}
            onChange={(e) => setPreferredPowertrain(e.target.value as 'any' | PowertrainType)}
            className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="any">All Powertrains (ICE / Hybrid / EV)</option>
            <option value="ICE">ICE (Petrol / Diesel)</option>
            <option value="HEV">Hybrid (HEV)</option>
            <option value="PHEV">Plug-In Hybrid (PHEV)</option>
            <option value="EV">Battery Electric (EV)</option>
          </select>
        </div>

        <div>
          <label htmlFor="onboard-km" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
            Monthly Distance (km)
          </label>
          <input
            id="onboard-km"
            type="number"
            min={300}
            max={12000}
            step={100}
            value={monthlyKm}
            onChange={(e) => setMonthlyKm(Math.max(300, Number(e.target.value) || 1500))}
            className="w-full rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onDismiss}
          className="px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
        >
          Skip for now
        </button>
        <button
          type="button"
          data-testid="onboarding-apply-btn"
          onClick={() =>
            onApply({
              ...profile,
              completed: true,
              maxBudgetZar,
              primaryUse,
              preferredPowertrain,
              monthlyKm,
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          Apply Procurement Profile
        </button>
      </div>
    </section>
  );
}
