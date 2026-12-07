import { FormEvent, useEffect, useState } from 'react';
import { Sliders, CheckCircle2, Sparkles } from 'lucide-react';
import {
  DriverAgeBand,
  DriverOnboardingProfile,
  InsuranceExcessTier,
  ParkingSecurityTier,
  PowertrainType,
  PrimaryUseCase,
  ProfilePriority,
  SaProvince,
} from '../types/vehicle';
import { formatZar } from '../utils/calculations';

interface OnboardingProfilePanelProps {
  profile: DriverOnboardingProfile;
  isExpanded: boolean;
  onToggleExpand: (expanded: boolean) => void;
  onSaveProfile: (nextProfile: DriverOnboardingProfile) => void;
  onSkip: () => void;
}

const USE_CASE_LABELS: Record<PrimaryUseCase, string> = {
  'urban-commute': 'Urban Commute',
  'highway-touring': 'Highway Touring',
  'bakkie-overland': 'Bakkie & Overland',
  'track-weekend': 'Track & Weekend',
  'two-wheel-sport': 'Two-Wheel Sport',
};

const PRIORITY_LABELS: Record<ProfilePriority, string> = {
  'running-cost': 'Lowest Running Cost',
  'reliability-resale': 'Reliability & Resale',
  performance: 'Performance & Telemetry',
  'safety-family': 'SA Family Safety',
};

const POWERTRAIN_LABELS: Record<'any' | PowertrainType, string> = {
  any: 'Any Powertrain',
  EV: 'Pure Electric (EV)',
  PHEV: 'Plug-in Hybrid (PHEV)',
  HEV: 'Self-Charging Hybrid (HEV)',
  ICE: 'Petrol / Diesel (ICE)',
};

const AGE_BAND_LABELS: Record<DriverAgeBand, string> = {
  '18-24': '18-24 yrs (Young Driver)',
  '25-34': '25-34 yrs',
  '35-54': '35-54 yrs (Experienced)',
  '55+': '55+ yrs (Senior)',
};

const PROVINCE_LABELS: SaProvince[] = [
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Other SA',
];

const PARKING_LABELS: Record<ParkingSecurityTier, string> = {
  'locked-garage-tracker': 'Locked Garage + GPS Tracker',
  'complex-gated': 'Gated Complex / Carport',
  'street-open': 'Open Street Parking',
};

const EXCESS_LABELS: Record<InsuranceExcessTier, string> = {
  standard: 'Standard Excess',
  'low-zero': 'Low / R1.5k Excess',
  'high-excess': 'High Excess (Lower Premium)',
};

export function OnboardingProfilePanel({
  profile,
  isExpanded,
  onToggleExpand,
  onSaveProfile,
  onSkip,
}: OnboardingProfilePanelProps) {
  const [draft, setDraft] = useState<DriverOnboardingProfile>(profile);
  const [budgetError, setBudgetError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(draft.maxBudgetZar) || draft.maxBudgetZar < 100000) {
      setBudgetError('Enter a target ZAR budget of at least R 100 000.');
      return;
    }
    setBudgetError(null);
    onSaveProfile({ ...draft, completed: true });
  };

  if (!isExpanded) {
    return (
      <section
        aria-label="Driver onboarding profile summary"
        className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {profile.completed ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0" />
          )}
          {profile.completed ? (
            <div className="flex flex-wrap items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">
                Driver Match Profile Active:
              </span>
              <span className="font-mono tabular-nums">
                Max {formatZar(profile.maxBudgetZar)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{USE_CASE_LABELS[profile.primaryUse]}</span>
              <span aria-hidden="true">·</span>
              <span>{POWERTRAIN_LABELS[profile.preferredPowertrain]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {profile.monthlyKm.toLocaleString()} km/mo
              </span>
              <span aria-hidden="true">·</span>
              <span>{PRIORITY_LABELS[profile.priority]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                {profile.province ?? 'Gauteng'} · Age {profile.driverAgeBand ?? '35-54'} · {profile.noClaimBonusYears ?? 3}y NCB
              </span>
            </div>
          ) : (
            <div className="text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">
                Personalised Compatibility Scoring:
              </span>{' '}
              Complete the quick driver profile to rank SA cars & bikes by budget, EV/PHEV/HEV/ICE preference, and running costs.
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleExpand(true)}
          className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          {profile.completed ? 'Edit Driver Profile' : 'Set Driver Profile'}
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Driver onboarding profile form"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" />
            <span>SA Buyer Onboarding & Compatibility Match</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Tell us your South African budget, daily mileage, and powertrain preference to compute live compatibility scores across every model.
          </p>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
        >
          Skip Onboarding
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 text-xs">
          <div>
            <label
              htmlFor="onboard-budget"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Target Max Budget (ZAR)
            </label>
            <input
              id="onboard-budget"
              type="number"
              min={100000}
              max={10000000}
              step={50000}
              value={draft.maxBudgetZar}
              onChange={(e) => {
                setBudgetError(null);
                setDraft((d) => ({
                  ...d,
                  maxBudgetZar: Number(e.target.value) || 0,
                }));
              }}
              className="w-full px-3 py-2 text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white tabular-nums"
            />
            {budgetError && (
              <p className="text-[11px] text-[#C93B2B] dark:text-[#EF5340] mt-1">
                {budgetError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="onboard-use"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Primary Driving Use
            </label>
            <select
              id="onboard-use"
              value={draft.primaryUse}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  primaryUse: e.target.value as PrimaryUseCase,
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              {Object.entries(USE_CASE_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="onboard-powertrain"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Powertrain Preference
            </label>
            <select
              id="onboard-powertrain"
              value={draft.preferredPowertrain}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  preferredPowertrain: e.target.value as 'any' | PowertrainType,
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              {Object.entries(POWERTRAIN_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="onboard-km"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Monthly Distance
            </label>
            <select
              id="onboard-km"
              value={draft.monthlyKm}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  monthlyKm: Number(e.target.value),
                }))
              }
              className="w-full px-3 py-2 text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              <option value={800}>800 km / month (Light)</option>
              <option value={1500}>1 500 km / month (Typical)</option>
              <option value={2500}>2 500 km / month (High)</option>
              <option value={3500}>3 500 km / month (Fleet)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="onboard-priority"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Top Priority
            </label>
            <select
              id="onboard-priority"
              value={draft.priority}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  priority: e.target.value as ProfilePriority,
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
            >
              {Object.entries(PRIORITY_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SA Insurance Underwriting Profile Row */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            SA Insurance & Licence Profile (Powers Live Modal & Compare Quotes)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 text-xs">
            <div>
              <label
                htmlFor="onboard-age-band"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Driver Age Band
              </label>
              <select
                id="onboard-age-band"
                data-testid="onboard-age-band"
                value={draft.driverAgeBand ?? '35-54'}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    driverAgeBand: e.target.value as DriverAgeBand,
                  }))
                }
                className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {Object.entries(AGE_BAND_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="onboard-province"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                SA Province
              </label>
              <select
                id="onboard-province"
                data-testid="onboard-province"
                value={draft.province ?? 'Gauteng'}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    province: e.target.value as SaProvince,
                  }))
                }
                className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {PROVINCE_LABELS.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="onboard-ncb"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                No-Claim Bonus
              </label>
              <select
                id="onboard-ncb"
                data-testid="onboard-ncb"
                value={draft.noClaimBonusYears ?? 3}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    noClaimBonusYears: Number(e.target.value) as 0 | 1 | 3 | 5,
                  }))
                }
                className="w-full px-3 py-2 text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                <option value={0}>0 Years (New Policy)</option>
                <option value={1}>1 Year Claim-Free</option>
                <option value={3}>3 Years Claim-Free</option>
                <option value={5}>5+ Years Max NCB</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="onboard-parking"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Overnight Parking
              </label>
              <select
                id="onboard-parking"
                data-testid="onboard-parking"
                value={draft.parkingSecurity ?? 'locked-garage-tracker'}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    parkingSecurity: e.target.value as ParkingSecurityTier,
                  }))
                }
                className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {Object.entries(PARKING_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="onboard-excess"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Excess Tier
              </label>
              <select
                id="onboard-excess"
                data-testid="onboard-excess"
                value={draft.excessTier ?? 'standard'}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    excessTier: e.target.value as InsuranceExcessTier,
                  }))
                }
                className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {Object.entries(EXCESS_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={draft.includeMotorbikes}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  includeMotorbikes: e.target.checked,
                }))
              }
              className="accent-[#C93B2B] dark:accent-[#EF5340]"
            />
            <span>Include Motorbikes in Compatibility Match</span>
          </label>

          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:bg-[#B03123] dark:hover:bg-[#E04330] transition-colors cursor-pointer whitespace-nowrap"
          >
            Calculate Compatibility Scores
          </button>
        </div>
      </form>
    </section>
  );
}
