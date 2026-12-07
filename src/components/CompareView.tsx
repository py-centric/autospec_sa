import { SA_BRAND_PROFILES, SA_VEHICLES } from '../data/saVehicles';
import { DriverOnboardingProfile, VehicleListing } from '../types/vehicle';
import {
  calculateOwnershipBreakdown,
  calculateProfileInsuranceEstimate,
  calculateSaLicenceFee,
  DEFAULT_ONBOARDING_PROFILE,
  evaluateEhailingViability,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  getActiveRecalls,
  getEffectivePrice,
  getSharedPlatformRecalls,
} from '../utils/calculations';
import {
  brandsToCsv,
  brandsToPdfBytes,
  comparisonToCsv,
  comparisonToPdfBytes,
  triggerFileDownload,
} from '../utils/exports';
import { DynoChart } from './DynoChart';
import { ArrowUpRight, Download, FileText, Plus, Printer, X } from 'lucide-react';
import type { DetailTab } from './VehicleDetailModal';
import {
  formatGroundClearanceSummary,
  getVehicleGroundClearance,
} from '../data/saGroundClearance';
import { ThreeWayComparisonMatrix } from './ThreeWayComparisonMatrix';

interface CompareViewProps {
  selectedIds: string[];
  onChangeIds: (ids: string[]) => void;
  initialMode?: 'vehicles' | 'brands';
  profile?: DriverOnboardingProfile;
  onInspectVehicle?: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
}

const SLOT_LABELS = [
  'Vehicle A (Primary)',
  'Vehicle B (Comparison)',
  'Vehicle C (3rd Slot)',
  'Vehicle D (4th Slot)',
];

export function CompareView({
  selectedIds,
  onChangeIds,
  initialMode = 'vehicles',
  profile,
  onInspectVehicle,
}: CompareViewProps) {
  const effectiveProfile = profile ?? DEFAULT_ONBOARDING_PROFILE;
  const activeProvince = effectiveProfile.province ?? 'Gauteng';
  const printDateLabel = new Date().toLocaleDateString('en-ZA', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });

  if (initialMode === 'brands') {
    return (
      <section className="space-y-6">
        <div className="print-only-header">
          <div className="print-only-header-brand flex items-center gap-3">
            <svg
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="AutoSpec SA Logo"
              className="print-only-header-logo shrink-0"
            >
              <rect width="36" height="36" rx="6" fill="#0F172A" />
              <path d="M7 25L18 9L29 25H23.5L18 16.5L12.5 25H7Z" fill="#EF5340" />
              <rect x="14.5" y="21.5" width="7" height="3.5" fill="#FFFFFF" />
            </svg>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold">
                AutoSpec SA · Official Brand Comparison Report
              </div>
              <div className="text-lg font-bold text-slate-950">
                South African Manufacturer & Aftermarket Index
              </div>
            </div>
          </div>
          <div className="print-only-header-meta text-right text-xs font-mono text-slate-700">
            <div className="font-bold">Current Date: {printDateLabel}</div>
            <div>{SA_BRAND_PROFILES.length} Tracked Brands</div>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              South African Brand Comparison Matrix
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Compare national dealer footprint, local assembly, parts availability, 3-year resale retention, and warranty coverage across SA car and motorcycle brands.
            </p>
          </div>
          <div className="no-print flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  brandsToCsv(SA_BRAND_PROFILES),
                  'autospec-sa-brands.csv',
                  'text/csv;charset=utf-8;'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  brandsToPdfBytes(SA_BRAND_PROFILES),
                  'autospec-sa-brands.pdf',
                  'application/pdf'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Matrix</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">Brand & Origin</th>
                <th className="py-3 px-4 text-right">SA Dealers</th>
                <th className="py-3 px-4 text-right">Reliability</th>
                <th className="py-3 px-4 text-right">Parts Score</th>
                <th className="py-3 px-4 text-right">3-Yr Resale</th>
                <th className="py-3 px-4">Warranty Baseline</th>
                <th className="py-3 px-4">Aftermarket</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {SA_BRAND_PROFILES.map((brand) => (
                <tr
                  key={brand.brand}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <div className="font-display font-bold text-slate-900 dark:text-white">
                      {brand.brand}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {brand.country} · {brand.parentCompany}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                    {brand.saDealerCount}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {brand.reliabilityIndex.toFixed(1)} / 5.0
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                    {brand.partsAvailabilityScore.toFixed(1)} / 10
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {brand.avgResaleRetention3YrPct}%
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                    {brand.avgWarranty}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {brand.aftermarketEcosystem}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SA_BRAND_PROFILES.slice(0, 6).map((b) => {
            const firstBrandVehicle = SA_VEHICLES.find((v) => v.brand === b.brand);
            return (
              <article
                key={b.brand}
                className="group/brand hover-motion-safe border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg p-4 bg-white dark:bg-[#131822] space-y-2 transition-all hover:-translate-y-0.5 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-slate-900 dark:text-white">
                    {b.brand}
                  </h3>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {b.localAssembly ? 'SA Built' : 'Imported'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {b.summarySA}
                </p>
                {firstBrandVehicle && onInspectVehicle && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onInspectVehicle(firstBrandVehicle, 'overview')}
                      className="no-print inline-flex items-center gap-1 text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340] opacity-75 md:opacity-0 md:group-hover/brand:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                    >
                      <span>Inspect {firstBrandVehicle.model}</span>
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // Resolve 2 to 4 unique active vehicles
  const resolvedVehicles: VehicleListing[] = [];
  for (const id of selectedIds) {
    const found = SA_VEHICLES.find((v) => v.id === id);
    if (found && !resolvedVehicles.some((existing) => existing.id === found.id)) {
      resolvedVehicles.push(found);
    }
    if (resolvedVehicles.length >= 4) break;
  }
  for (const fallback of [SA_VEHICLES[0], SA_VEHICLES[2], SA_VEHICLES[1], SA_VEHICLES[4]]) {
    if (resolvedVehicles.length >= 2) break;
    if (fallback && !resolvedVehicles.some((v) => v.id === fallback.id)) {
      resolvedVehicles.push(fallback);
    }
  }

  const activeVehicles = resolvedVehicles.slice(0, 4);

  const handleSelectSlot = (slotIdx: number, newId: string) => {
    const next = activeVehicles.map((v) => v.id);
    next[slotIdx] = newId;
    onChangeIds(next);
  };

  const handleAddVehicleSlot = () => {
    if (activeVehicles.length >= 4) return;
    const unused = SA_VEHICLES.find(
      (candidate) => !activeVehicles.some((existing) => existing.id === candidate.id)
    );
    if (!unused) return;
    onChangeIds([...activeVehicles.map((v) => v.id), unused.id]);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (activeVehicles.length <= 2) return;
    const next = activeVehicles.filter((_, idx) => idx !== slotIdx).map((v) => v.id);
    onChangeIds(next);
  };

  const exportFileSlug = activeVehicles.map((v) => v.id).join('-vs-');

  const rows: Array<{
    label: string;
    render: (v: VehicleListing) => string;
  }> = [
    {
      label: 'Listed Price (SA)',
      render: (v) => formatZar(getEffectivePrice(v)),
    },
    {
      label: 'Category & Powertrain',
      render: (v) =>
        `${v.category === 'motorbike' ? 'Motorbike' : 'Car'} · ${formatPowertrainLabel(v)}`,
    },
    {
      label: 'Parent Company & Platform',
      render: (v) => `${v.platformInfo.parentCompany} · ${v.platformInfo.platformCode}`,
    },
    {
      label: 'Engine Name & Generation',
      render: (v) =>
        v.engineSpec
          ? `${v.engineSpec.engineFamilyName} (${v.engineSpec.engineGeneration})`
          : `${v.engineCode}${v.engineCapacityCc !== null && v.engineCapacityCc > 0 ? ` (${v.engineCapacityCc} cc)` : ''}`,
    },
    {
      label: 'Power (Crank vs. Wheel)',
      render: (v) =>
        v.engineSpec
          ? `${v.engineSpec.powerMeasurement}: Crank ${v.engineSpec.crankKw} kW (${v.engineSpec.crankHp} hp) · Wheel ${v.engineSpec.wheelKw} kW (${v.engineSpec.wheelHp} whp)`
          : `${v.powerKw} kW (${v.powerHp} hp)`,
    },
    {
      label: 'Torque & 0-100 / 1/4 Mile',
      render: (v) =>
        `${v.torqueNm} Nm · 0-100: ${v.performance.zeroTo100Sec !== null ? `${v.performance.zeroTo100Sec}s` : 'N/A'} · 1/4 Mile: ${v.performance.quarterMileSec !== null ? `${v.performance.quarterMileSec}s` : 'N/A'}`,
    },
    {
      label: 'AWD Power / Torque Splits',
      render: (v) =>
        v.drivetrainHardware?.awdPowerSplits?.length
          ? v.drivetrainHardware.awdPowerSplits
              .map((s) => `${s.mode.split('(')[0].trim()}: ${s.splitLabel}`)
              .join(' | ')
          : `${v.drivetrain.split('(')[0].trim()}`,
    },
    {
      label: 'Differential & LSD',
      render: (v) =>
        v.drivetrainHardware
          ? `${v.drivetrainHardware.hasLockingDiff ? 'Locking Diff' : 'Open Diff'} · ${v.drivetrainHardware.hasLsd ? 'LSD Equipped' : 'No LSD'} (${v.drivetrainHardware.differentialType})`
          : v.drivetrain,
    },
    {
      label: 'Parking & Drift Brake',
      render: (v) =>
        v.drivetrainHardware
          ? `${v.drivetrainHardware.parkingBrakeType} · ${v.drivetrainHardware.hasDriftBrake ? 'Drift Brake / Mode' : 'No Drift Brake'}`
          : v.brakes?.caliperType ?? 'Not stated by OEM',
    },
    {
      label: 'Suspension & Active Damping',
      render: (v) =>
        v.suspensionSpec
          ? `${v.suspensionSpec.hasActiveSuspension ? `Active (${v.suspensionSpec.activeSuspensionSystem})` : `Passive (${v.suspensionSpec.activeSuspensionSystem})`} · ${v.suspensionSpec.frontSuspension} / ${v.suspensionSpec.rearSuspension}`
          : 'Not stated by OEM',
    },
    {
      label: 'Ground Clearance & Off-Road Angles',
      render: (v) => formatGroundClearanceSummary(getVehicleGroundClearance(v)),
    },
    {
      label: 'Efficiency & Claimed Range',
      render: (v) =>
        v.claimedRangeKm !== null
          ? `${formatEfficiency(v)} · ${v.claimedRangeKm} km`
          : formatEfficiency(v),
    },
    {
      label: 'Aerodynamics (Drag Cd)',
      render: (v) =>
        v.aerodynamics
          ? `Cd ${v.aerodynamics.dragCoefficientCd}${v.aerodynamics.cdA ? ` · CdA ${v.aerodynamics.cdA} m²` : ''}`
          : 'Not stated by OEM',
    },
    {
      label: 'Speed Governor & Rev Limiters',
      render: (v) =>
        v.governorAndLimiter
          ? `${v.governorAndLimiter.hasSpeedGovernor ? `Governed ${v.governorAndLimiter.governorLimitKmh} km/h` : `Ungoverned (${v.performance.topSpeedKmh ?? 'N/A'} km/h)`} · ${v.governorAndLimiter.softLimiterRpm ? `${v.governorAndLimiter.softLimiterRpm.toLocaleString()} soft` : 'No soft cut'} / ${v.governorAndLimiter.hardCutRpm ? `${v.governorAndLimiter.hardCutRpm.toLocaleString()} RPM` : 'N/A'}`
          : v.performance.topSpeedKmh !== null
          ? `${v.performance.topSpeedKmh} km/h`
          : 'Not stated by OEM',
    },
    {
      label: 'Brakes & Pistons',
      render: (v) =>
        v.brakes
          ? `${v.brakes.supplier.split('(')[0].trim()} (${v.brakes.frontPistons}F / ${v.brakes.rearPistons}R · ${v.brakes.frontDiscMm}mm)`
          : 'Not stated by OEM',
    },
    {
      label: 'Stock Tyres, Fitment & Compound',
      render: (v) =>
        `${v.stockTyres.brandAndModel} (${formatZar(v.stockTyres.replacementSetZar)}) · ${
          v.stockTyres.isStaggered ? 'Staggered' : 'Square'
        }${
          v.stockTyres.performanceScore != null && v.stockTyres.durabilityScore != null
            ? ` · Perf ${v.stockTyres.performanceScore.toFixed(1)} / Dur ${v.stockTyres.durabilityScore.toFixed(1)}`
            : ''
        }`,
    },
    {
      label: 'Nürburgring Lap Time',
      render: (v) => (v.nurburgring ? v.nurburgring.lapTime : 'Not Recorded'),
    },
    {
      label: 'Monthly SA Sales',
      render: (v) =>
        `${v.monthlySales.unitsSold.toLocaleString()} units (${v.monthlySales.monthLabel})`,
    },
    {
      label: 'Ownership Cost (In-Plan)',
      render: (v) => {
        const own = calculateOwnershipBreakdown(v, {
          annualKm: effectiveProfile.monthlyKm * 12,
          ownershipYears: 5,
          selectedAddonIds: [],
        });
        return `${formatZar(own.monthlyCostDuringPlanZar)} / mo`;
      },
    },
    {
      label: 'Cost After Service & Warranty',
      render: (v) => {
        const own = calculateOwnershipBreakdown(v, {
          annualKm: effectiveProfile.monthlyKm * 12,
          ownershipYears: 5,
          selectedAddonIds: [],
        });
        return `${formatZar(own.monthlyCostAfterPlanZar)} / mo (+${formatZar(own.postPlanMonthlyIncreaseZar)})`;
      },
    },
    {
      label: `SA Licence Disk (${activeProvince})`,
      render: (v) => {
        const lic = calculateSaLicenceFee(v, activeProvince);
        return `${formatZar(lic.annualFeeZar)} / yr (${lic.tareBracketLabel})`;
      },
    },
    {
      label: 'SA E-Hailing Viability',
      render: (v) => {
        const eh = evaluateEhailingViability(v);
        return eh.eligible
          ? `${eh.viabilityTier} (${eh.eligiblePlatforms.slice(0, 2).join(', ')} · ~${formatZar(eh.estimatedWeeklyNetBeforeTaxZar)}/wk)`
          : `Ineligible`;
      },
    },
    {
      label: 'Est. SA Insurance (Profile)',
      render: (v) => {
        const ins = calculateProfileInsuranceEstimate(v, effectiveProfile);
        return `${formatZar(ins.monthlyZar)} / mo (${ins.riskRatingLabel} · ${formatZar(ins.excessZar)} excess)`;
      },
    },
    {
      label: 'Active SA & Platform Recalls',
      render: (v) => {
        const directCount = getActiveRecalls(v).length;
        const platformCount = getSharedPlatformRecalls(v, SA_VEHICLES).length;
        return `${directCount > 0 ? `${directCount} Active` : '0 Active'} · ${platformCount} Shared-Platform`;
      },
    },
    {
      label: 'SA Safety & Reliability',
      render: (v) =>
        `${v.safetySA.stars > 0 ? `${v.safetySA.stars}-Star (${v.safetySA.airbags} Airbags)` : 'IMU Cornering ABS'} · ${v.reliabilityRating.toFixed(1)}/5.0`,
    },
    {
      label: '3-Year Resale Retention',
      render: (v) => `${v.resaleRetention3YrPct}%`,
    },
  ];

  return (
    <section data-testid="compare-view-section" className="space-y-6">
      <div className="print-only-header">
        <div className="print-only-header-brand flex items-center gap-3">
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="AutoSpec SA Logo"
            className="print-only-header-logo shrink-0"
          >
            <rect width="36" height="36" rx="6" fill="#0F172A" />
            <path d="M7 25L18 9L29 25H23.5L18 16.5L12.5 25H7Z" fill="#EF5340" />
            <rect x="14.5" y="21.5" width="7" height="3.5" fill="#FFFFFF" />
          </svg>
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold">
              AutoSpec SA · Side-by-Side Comparison Report
            </div>
            <div className="text-lg font-bold text-slate-950">
              {activeVehicles.map((v) => `${v.brand} ${v.model}`).join(' vs ')}
            </div>
          </div>
        </div>
        <div className="print-only-header-meta text-right text-xs font-mono text-slate-700">
          <div className="font-bold">Current Date: {printDateLabel}</div>
          <div>{activeVehicles.length} Vehicles Compared · {activeProvince}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Side-by-Side Vehicle & Dyno Comparison ({activeVehicles.length} / 4)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Compare up to 4 cars or motorbikes across crank vs. wheel power, AWD splits, differential/LSD hardware, licence disk fees, e-hailing ROI, and profile insurance.
          </p>
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          {activeVehicles.length < 4 && (
            <button
              type="button"
              data-testid="compare-add-slot-btn"
              onClick={handleAddVehicleSlot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Vehicle (Max 4)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                comparisonToCsv(activeVehicles, undefined, effectiveProfile),
                `autospec-compare-${exportFileSlug}.csv`,
                'text/csv;charset=utf-8;'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                comparisonToPdfBytes(activeVehicles, undefined, effectiveProfile),
                `autospec-compare-${exportFileSlug}.pdf`,
                'application/pdf'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeIds([])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Selection</span>
            </button>
          )}
        </div>
      </div>

      {/* Dynamic 2-4 Vehicle Selector Grid */}
      <div
        data-testid="compare-selector-grid"
        className={`no-print grid grid-cols-1 md:grid-cols-2 ${
          activeVehicles.length >= 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-2'
        } gap-4`}
      >
        {activeVehicles.map((vehicle, idx) => (
          <div
            key={`${vehicle.id}-${idx}`}
            className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822] space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`compare-slot-${idx}`}
                className="block text-xs font-semibold text-slate-500 dark:text-slate-400"
              >
                {SLOT_LABELS[idx] ?? `Vehicle ${idx + 1}`}
              </label>
              {activeVehicles.length > 2 && (
                <button
                  type="button"
                  data-testid={`compare-remove-slot-${idx}`}
                  onClick={() => handleRemoveSlot(idx)}
                  aria-label={`Remove ${vehicle.brand} ${vehicle.model} from comparison`}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#C93B2B] dark:hover:text-[#EF5340] cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            <select
              id={`compare-slot-${idx}`}
              data-testid={`compare-slot-select-${idx}`}
              value={vehicle.id}
              onChange={(e) => handleSelectSlot(idx, e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-slate-900 dark:text-white"
            >
              {SA_VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.year} {v.brand} {v.model} ({formatZar(getEffectivePrice(v))})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <ThreeWayComparisonMatrix vehicles={activeVehicles} />

      {/* Overlaid Multi-Vehicle Dyno Chart */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822]">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3">
          Overlaid Dyno Power & Torque Curves ({activeVehicles.length} Vehicles)
        </h3>
        <DynoChart
          series={activeVehicles.map((v) => ({
            id: v.id,
            label: `${v.brand} ${v.model}`,
            curve: v.torquePowerCurve,
            redlineRpm: v.engineSpec?.redlineRpm ?? null,
          }))}
          height={265}
          exportFilenamePrefix={`compare-${activeVehicles.length}-vehicles`}
        />
      </div>

      {/* Side-by-Side Spec Matrix (2-4 Vehicles) */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822]">
        <table data-testid="compare-matrix-table" className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A]">
              <th className="py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 min-w-[190px]">
                Specification
              </th>
              {activeVehicles.map((v, idx) => (
                <th
                  key={`${v.id}-hdr-${idx}`}
                  data-testid={`compare-col-header-${idx}`}
                  className="group/compcol py-3 px-4 font-display font-bold text-slate-900 dark:text-white min-w-[200px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{v.brand} {v.model}</span>
                    {onInspectVehicle && (
                      <button
                        type="button"
                        onClick={() => onInspectVehicle(v, 'overview')}
                        className="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[11px] font-sans font-semibold text-slate-800 dark:text-slate-100 opacity-75 md:opacity-0 md:group-hover/compcol:opacity-100 focus:opacity-100 hover:bg-[#C93B2B] hover:text-white dark:hover:bg-[#EF5340] transition-all cursor-pointer whitespace-nowrap"
                      >
                        <span>Spec Sheet</span>
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr
                key={r.label}
                className="hover:bg-slate-50/90 dark:hover:bg-slate-800/35 transition-colors"
              >
                <td className="py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 align-top">
                  {r.label}
                </td>
                {activeVehicles.map((v, idx) => (
                  <td
                    key={`${v.id}-${r.label}-${idx}`}
                    className="py-3 px-4 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 tabular-nums align-top"
                  >
                    {r.render(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
