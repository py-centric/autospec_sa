import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar, getEffectivePrice } from '../utils/calculations';
import {
  calculateGenericInsuranceEstimate,
  InsuranceCoverTier,
} from '../utils/saInsuranceAndTimeline';

export interface InsuranceEstimateSectionProps {
  vehicle: VehicleListing;
}

const COVER_OPTIONS: Array<{ id: InsuranceCoverTier; label: string }> = [
  { id: 'comprehensive', label: 'Comprehensive' },
  { id: 'third-party-fire-theft', label: '3rd Party, Fire & Theft' },
  { id: 'third-party-only', label: '3rd Party Only' },
];

export function InsuranceEstimateSection({
  vehicle,
}: InsuranceEstimateSectionProps) {
  const [selectedTrimId, setSelectedTrimId] = useState<string>('listed');
  const [coverTier, setCoverTier] = useState<InsuranceCoverTier>('comprehensive');

  useEffect(() => {
    setSelectedTrimId('listed');
    setCoverTier('comprehensive');
  }, [vehicle.id]);

  const activeMarketValueZar = useMemo(() => {
    if (selectedTrimId === 'listed') {
      return getEffectivePrice(vehicle);
    }
    const trim = vehicle.trims.find((t) => t.id === selectedTrimId);
    if (!trim) return getEffectivePrice(vehicle);
    return trim.specialPriceZar ?? trim.priceZar;
  }, [selectedTrimId, vehicle]);

  const estimate = useMemo(
    () =>
      calculateGenericInsuranceEstimate(vehicle, {
        marketValueOverrideZar: activeMarketValueZar,
        coverTier,
      }),
    [vehicle, activeMarketValueZar, coverTier]
  );

  return (
    <section
      data-testid="modal-insurance-estimate-section"
      aria-label="Insurance Estimate"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-5"
    >
      {/* Header & Interactive Sum-Insured / Cover Controls */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340] shrink-0"
              aria-hidden="true"
            />
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              South African Short-Term Motor Benchmark
            </span>
            <span aria-hidden="true">·</span>
            <span>{estimate.segmentLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{estimate.marketValueBracket}</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Insurance Estimate
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Generic monthly premium range modelled from the vehicle’s South African market value (
            <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {formatZar(estimate.marketValueZar)}
            </span>
            ) and segment risk profile. Compare binding quotes directly with registered SA insurers below.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-3 shrink-0">
          {vehicle.trims.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <label
                htmlFor="insurance-trim-value-select"
                className="font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap"
              >
                Market Value:
              </label>
              <select
                id="insurance-trim-value-select"
                data-testid="insurance-trim-value-select"
                value={selectedTrimId}
                onChange={(e) => setSelectedTrimId(e.target.value)}
                className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white text-xs font-medium max-w-[230px]"
              >
                <option value="listed">
                  Listed Stock ({formatZar(getEffectivePrice(vehicle))})
                </option>
                {vehicle.trims.map((trim) => (
                  <option key={trim.id} value={trim.id}>
                    {trim.name} ({formatZar(trim.specialPriceZar ?? trim.priceZar)})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            role="group"
            aria-label="Insurance cover tier"
            className="inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800"
          >
            {COVER_OPTIONS.map((opt) => {
              const active = coverTier === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`insurance-cover-${opt.id}`}
                  aria-pressed={active}
                  onClick={() => setCoverTier(opt.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-[#1A2230] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary Monthly Premium Range & Segment Actuarial Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between rounded-lg bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Generic Monthly Premium Range ({estimate.coverTierLabel})
            </div>
            <div
              data-testid="insurance-generic-monthly-range"
              className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums"
            >
              {formatZar(estimate.monthlyLowZar)} - {formatZar(estimate.monthlyHighZar)}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                {' '}
                / mo
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              Midpoint ~{formatZar(estimate.monthlyMidpointZar)}/mo ·{' '}
              {formatZar(estimate.annualLowZar)} - {formatZar(estimate.annualHighZar)}/yr
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Annual Rate Band</dt>
              <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {estimate.annualRateLowPct}% - {estimate.annualRateHighPct}% of value
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Typical Standard Excess</dt>
              <dd className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {estimate.indicativeExcessLowZar === 0
                  ? `R 0 - ${formatZar(estimate.indicativeExcessHighZar)}`
                  : `${formatZar(estimate.indicativeExcessLowZar)} - ${formatZar(
                      estimate.indicativeExcessHighZar
                    )}`}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs">
          <div className="space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-white">
              Segment & Market-Value Underwriting Factors
            </div>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4 leading-relaxed">
              {estimate.underwritingNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>

          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                Security Requirement:
              </strong>{' '}
              {estimate.trackerRequirement}
            </span>
          </div>
        </div>
      </div>

      {/* Major South African Insurance Providers Links */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Compare Quotes from Major South African Insurance Providers
          </h4>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Direct links to authorised SA short-term insurers (FAIS FSP licensed)
          </span>
        </div>

        <div
          data-testid="sa-insurance-providers-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          {estimate.providers.map((provider) => (
            <a
              key={provider.id}
              href={provider.quoteUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`sa-insurer-link-${provider.id}`}
              className="group flex flex-col justify-between rounded-md border border-slate-200 dark:border-slate-800 hover:border-[#C93B2B] dark:hover:border-[#EF5340] bg-white dark:bg-[#0E121A] p-3.5 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340] transition-colors">
                    {provider.name}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-slate-400 group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{provider.domainLabel}</span>
                  {provider.isSegmentRecommended && (
                    <>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Strong {vehicle.bodyStyle} Fit
                      </span>
                    </>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug pt-0.5">
                  {provider.shortTagline}
                </p>
              </div>

              <div className="pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  {provider.fspNote}
                </span>
                <span className="font-semibold text-[#C93B2B] dark:text-[#EF5340] whitespace-nowrap shrink-0">
                  Get Quote
                </span>
              </div>
            </a>
          ))}
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Indicative estimate only - actual premiums depend on individual underwriting (driver age, claims history, overnight address, and tracker fitment) and do not constitute financial advice under the FAIS Act.
        </p>
      </div>
    </section>
  );
}
