import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  Info,
  MapPin,
  Shield,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import {
  getSafetyRegionAndAirbagSpec,
  KeySafetySpecDifference,
} from '../data/saSafetyAndMaintenanceSpecs';

interface SafetyRegionAirbagPanelProps {
  vehicle: VehicleListing;
}

function differenceChipClasses(severity: KeySafetySpecDifference['severity']): string {
  switch (severity) {
    case 'difference':
      return 'bg-amber-50 dark:bg-amber-950/45 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200';
    case 'caution':
      return 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200';
    case 'match':
    default:
      return 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200';
  }
}

export function SafetyRegionAirbagPanel({
  vehicle,
}: SafetyRegionAirbagPanelProps) {
  const spec = useMemo(() => getSafetyRegionAndAirbagSpec(vehicle), [vehicle]);
  const [showSpecDiffDetails, setShowSpecDiffDetails] = useState<boolean>(true);

  const airbagDelta =
    spec.zaMarketSpec.airbagCount - spec.testedVersionSpec.airbagCount;

  const varianceCount = spec.keySpecDifferenceTags.filter(
    (tag) => tag.severity !== 'match'
  ).length;

  const matchBadgeTone =
    spec.zaSpecMatchStatus === 'Identical to Tested Spec'
      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
      : spec.zaSpecMatchStatus === 'Significant Differences in ZA'
      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
      : 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300';

  const infoBadgeTone =
    varianceCount === 0
      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/60'
      : spec.zaSpecMatchStatus === 'Significant Differences in ZA'
      ? 'border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 hover:bg-amber-100/80 dark:hover:bg-amber-950/70'
      : 'border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 hover:bg-sky-100/80 dark:hover:bg-sky-950/60';

  return (
    <section
      data-testid="safety-region-airbags-panel"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-5"
    >
      {/* Top Header: Rating, Tested Region, ZA-Spec Equivalence & Key Spec Differences Info Badge */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Crash Safety Rating: Tested NCAP Spec vs. South African (ZA) Market</span>
          </h3>
          <div
            data-testid="safety-tested-region"
            className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300"
          >
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
              <Globe className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Tested Region: {spec.testedRegion}</span>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {spec.ratingAgency} ({spec.testYear})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            data-testid="safety-star-rating"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums"
          >
            {spec.stars > 0 ? (
              <>
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                <span>{spec.stars} / 5 Stars</span>
              </>
            ) : (
              <span>ECE Active Rider Safety</span>
            )}
          </span>

          <span
            data-testid="safety-za-match-badge"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-semibold ${matchBadgeTone}`}
          >
            {spec.zaSpecMatchStatus === 'Significant Differences in ZA' ? (
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{spec.zaSpecMatchStatus}</span>
          </span>

          {/* Interactive Info Badge: Key Spec Differences (Airbags, Active Safety Suite, Plant) */}
          <button
            type="button"
            data-testid="safety-spec-diff-info-badge"
            aria-expanded={showSpecDiffDetails}
            onClick={() => setShowSpecDiffDetails((prev) => !prev)}
            className={`no-print inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold transition-colors cursor-pointer ${infoBadgeTone}`}
          >
            <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {varianceCount > 0
                ? `Key Spec Differences (${varianceCount})`
                : 'Spec Match Info'}
            </span>
            {showSpecDiffDetails ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Key Spec Differences Info Callout Strip (Airbag Count, Active Safety Suite, Build Origin) */}
      {showSpecDiffDetails && (
        <div
          data-testid="safety-spec-diff-details"
          className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E121A] p-3.5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Info className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>Key Spec Differences: Tested Version vs. ZA Showroom Model</span>
            </div>
            {!spec.isMotorbike && airbagDelta !== 0 && (
              <span
                data-testid="safety-airbag-delta-badge"
                className="font-mono text-[11px] font-bold px-2 py-0.5 rounded border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 tabular-nums"
              >
                Airbag Count Delta: {airbagDelta > 0 ? `+${airbagDelta}` : airbagDelta} in ZA ({spec.zaMarketSpec.airbagCount} ZA vs. {spec.testedVersionSpec.airbagCount} Tested)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {spec.keySpecDifferenceTags.map((tag) => (
              <div
                key={tag.label}
                data-testid="safety-spec-diff-chip"
                className={`rounded-md border p-2.5 space-y-1 ${differenceChipClasses(tag.severity)}`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {tag.severity === 'difference' ? (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : tag.severity === 'caution' ? (
                    <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{tag.label}</span>
                </div>
                <p className="text-[11px] leading-snug opacity-90">{tag.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison: Tested NCAP / Global NCAP Version vs. South African (ZA) Configuration */}
      <div
        data-testid="safety-tested-vs-za-comparison"
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {/* Column 1: Tested NCAP / Global NCAP Version */}
        <div
          data-testid="safety-tested-version-card"
          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Tested Crash-Test Version
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {spec.testedVersionSpec.ratingLabel}
                </div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              {spec.ratingAgency}
            </span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Test Region & Plant</dt>
              <dd className="font-semibold text-slate-900 dark:text-white text-right">
                {spec.testedVersionSpec.buildOrigin}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Airbag Count</dt>
              <dd className="font-mono font-bold text-slate-900 dark:text-white tabular-nums text-right">
                {spec.isMotorbike
                  ? '0 Chassis Airbags'
                  : `${spec.testedVersionSpec.airbagCount} Airbags`}
              </dd>
            </div>
            <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80">
              <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                Active Safety Suite (ADAS)
              </dt>
              <dd className="text-slate-800 dark:text-slate-200 leading-relaxed">
                {spec.testedVersionSpec.activeSafetySuite}
              </dd>
            </div>
            <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80">
              <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                Structural / Test Basis
              </dt>
              <dd className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {spec.testedVersionSpec.structuralNote}
              </dd>
            </div>
          </dl>
        </div>

        {/* Column 2: South African (ZA) Market Configuration */}
        <div
          data-testid="safety-za-market-card"
          className="rounded-lg border border-[#C93B2B]/35 dark:border-[#EF5340]/40 bg-white dark:bg-[#151B26] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#C93B2B] dark:text-[#EF5340]">
                  South African (ZA) Market Spec
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {spec.zaMarketSpec.ratingLabel}
                </div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] border border-[#C93B2B]/25 dark:border-[#EF5340]/30">
              ZA Sold
            </span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">ZA Source Plant</dt>
              <dd className="font-semibold text-slate-900 dark:text-white text-right">
                {spec.zaMarketSpec.buildOrigin}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Airbag Count</dt>
              <dd className="flex items-center gap-1.5 font-mono font-bold tabular-nums text-right">
                <span
                  className={
                    airbagDelta < 0
                      ? 'text-amber-700 dark:text-amber-300'
                      : 'text-slate-900 dark:text-white'
                  }
                >
                  {spec.isMotorbike
                    ? '0 Chassis Airbags'
                    : `${spec.zaMarketSpec.airbagCount} Airbags`}
                </span>
                {!spec.isMotorbike && airbagDelta !== 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
                    {airbagDelta > 0 ? `+${airbagDelta}` : airbagDelta} vs Tested
                  </span>
                )}
              </dd>
            </div>
            <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80">
              <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                Active Safety Suite (ZA Showroom)
              </dt>
              <dd className="text-slate-800 dark:text-slate-200 leading-relaxed">
                {spec.zaMarketSpec.activeSafetySuite}
              </dd>
            </div>
            <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80">
              <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                ZA Structural & Spec Notes
              </dt>
              <dd className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {spec.zaMarketSpec.structuralNote}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Category Percentage Scores (when NCAP tested) */}
      {spec.adultScorePct !== undefined && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Adult Occupant</div>
            <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {spec.adultScorePct}%
            </div>
          </div>
          {spec.childScorePct !== undefined && (
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Child Occupant</div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {spec.childScorePct}%
              </div>
            </div>
          )}
          {spec.pedestrianScorePct !== undefined && (
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Vulnerable Road Users</div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {spec.pedestrianScorePct}%
              </div>
            </div>
          )}
          {spec.safetyAssistScorePct !== undefined && (
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Safety Assist (ADAS)</div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {spec.safetyAssistScorePct}%
              </div>
            </div>
          )}
        </div>
      )}

      {/* ZA Spec vs Tested Region Detailed Notes */}
      <div
        data-testid="safety-za-differences-box"
        className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0E121A] p-4 space-y-2.5"
      >
        <div className="text-xs font-bold text-slate-900 dark:text-white">
          Detailed Audit: South African (ZA) vs. Tested NCAP Specification
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          {spec.zaDifferenceSummary}
        </p>
        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
          {spec.zaDifferencePoints.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
      </div>

      {/* Exact Airbag Count & Airbag Position Map */}
      <div
        data-testid="safety-airbag-positions"
        className="space-y-3 pt-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Airbag Count & Exact Cabin Placement (ZA Spec)</span>
          </div>
          <span
            data-testid="safety-airbag-total-count"
            className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
          >
            {spec.isMotorbike
              ? '0 Chassis Airbags (Rider Vest Compatible)'
              : `${spec.airbagCount} Total Airbags`}
          </span>
        </div>

        {spec.airbagPositions.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {spec.airbagPositions.map((bag) => (
              <div
                key={bag.position}
                data-testid="airbag-position-card"
                className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] p-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    {bag.position}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {bag.coverageNote}
                  </div>
                </div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-700 text-[#C93B2B] dark:text-[#EF5340] shrink-0 tabular-nums">
                  ×{bag.count}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 rounded-md p-3">
            Motorcycles do not fit vehicle-mounted airbags. Active safety relies on the 6-axis IMU Cornering ABS, Traction Control, and standalone wireless rider airbag vests (Dainese D-Air / Alpinestars Tech-Air).
          </p>
        )}
      </div>

      {/* Standard Safety Features Checklist */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Standard South African Safety Equipment
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          {vehicle.safetySA.standardSafetyFeatures.map((feat) => (
            <li key={feat} className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
