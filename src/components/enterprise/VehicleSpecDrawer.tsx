import { useCallback, useEffect, useRef, useState } from 'react';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';
import {
  Bookmark,
  BookmarkCheck,
  Calculator,
  Check,
  Download,
  ExternalLink,
  FileCode2,
  Printer,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import { VehicleListing, VehicleTrim } from '../../types/vehicle';
import {
  formatEfficiency,
  formatPowertrainLabel,
  formatZarFromCents,
} from '../../utils/calculations';
import {
  buildSpecSheetJson,
  buildSpecSheetMarkdown,
  EnterpriseTenant,
  getTrimPriceCents,
  SessionProfile,
} from '../../utils/enterpriseValuation';
import { triggerFileDownload } from '../../utils/exports';

interface VehicleSpecDrawerProps {
  vehicle: VehicleListing | null;
  onClose: () => void;
  tenant: EnterpriseTenant;
  session: SessionProfile;
  isCompared: boolean;
  isSaved: boolean;
  onToggleCompare: (vehicleId: string) => void;
  onToggleSave: (vehicleId: string) => void;
  onOpenValuation: (vehicleId: string, trimId: string) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export function VehicleSpecDrawer({
  vehicle,
  onClose,
  tenant,
  session,
  isCompared,
  isSaved,
  onToggleCompare,
  onToggleSave,
  onOpenValuation,
  triggerRef,
}: VehicleSpecDrawerProps) {
  const [selectedTrimId, setSelectedTrimId] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<string>('');

  useEffect(() => {
    if (vehicle) {
      setSelectedTrimId(vehicle.trims[0]?.id ?? '');
      setExportNotice('');
    }
  }, [vehicle]);

  const { dialogRef, dialogProps } = useModalFocusTrap({
    open: vehicle != null,
    onClose,
    triggerRef: triggerRef ?? { current: null },
  });

  if (!vehicle) return null;

  const activeTrim: VehicleTrim | undefined =
    vehicle.trims.find((t) => t.id === selectedTrimId) ?? vehicle.trims[0];
  const rawPriceCents = getTrimPriceCents(vehicle, activeTrim);
  const fleetDiscountCents =
    (rawPriceCents * BigInt(Math.max(0, tenant.fleetDiscountBps))) / 10000n;
  const netPriceCents = rawPriceCents - fleetDiscountCents;

  const handleExportJson = () => {
    const content = buildSpecSheetJson([vehicle], tenant, session);
    triggerFileDownload(content, `${vehicle.id}-spec-sheet.json`, 'application/json');
    setExportNotice('Exported JSON spec sheet');
  };

  const handleExportMarkdown = () => {
    const content = buildSpecSheetMarkdown([vehicle], tenant, session);
    triggerFileDownload(content, `${vehicle.id}-spec-sheet.md`, 'text/markdown');
    setExportNotice('Exported Markdown spec sheet');
  };

  return (
    <div
      ref={dialogRef as unknown as React.Ref<HTMLDivElement>}
      role="dialog"
      aria-labelledby="spec-drawer-title"
      data-testid="vehicle-spec-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs"
      onClick={onClose}
      {...dialogProps}
    >
      <div
        className="w-full max-w-2xl h-full overflow-y-auto bg-white dark:bg-[#111827] border-l border-[#E2DFEE] dark:border-[#273247] text-slate-900 dark:text-slate-100 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 px-6 py-4 border-b border-[#E2DFEE] dark:border-[#1F2937] bg-white/95 dark:bg-[#111827]/95 backdrop-blur-sm flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>{vehicle.year}</span>
              <span>/</span>
              <span>{vehicle.bodyStyle}</span>
              <span>/</span>
              <span className="text-[#5B21B6] dark:text-[#C4B5FD] font-semibold">
                {formatPowertrainLabel(vehicle)}
              </span>
            </div>
            <h2 id="spec-drawer-title" className="font-display text-xl font-bold mt-0.5">
              {vehicle.brand} {vehicle.model}
            </h2>
          </div>

          <button
            type="button"
            data-testid="spec-drawer-close"
            onClick={onClose}
            aria-label="Close specification sheet"
            className="p-2 rounded-md border border-[#E2DFEE] dark:border-[#273247] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Hero Visual + Verified Price Strip */}
          <div className="rounded-lg overflow-hidden border border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19]">
            <div className="relative h-56 w-full bg-slate-900">
              <img
                loading="lazy"
                decoding="async"
                src={vehicle.imageUrl}
                alt={`${vehicle.year} ${vehicle.brand} ${vehicle.model}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950/80 text-emerald-300 font-mono text-[11px] border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Verified {vehicle.verifiedAt}
              </div>
            </div>
            <div className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {activeTrim ? activeTrim.name : 'Entry Trim'} - Verified SA Retail
                </p>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span
                    data-testid="spec-drawer-price"
                    className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white"
                  >
                    {formatZarFromCents(netPriceCents)}
                  </span>
                  {fleetDiscountCents > 0n && (
                    <span className="font-mono text-xs line-through text-slate-400 tabular-nums">
                      {formatZarFromCents(rawPriceCents)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="spec-drawer-compare-btn"
                  onClick={() => onToggleCompare(vehicle.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                    isCompared
                      ? 'bg-[#5B21B6] text-white border-[#5B21B6]'
                      : 'border-[#E2DFEE] dark:border-[#273247] text-slate-800 dark:text-slate-200 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30]'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  {isCompared ? 'In Comparator' : 'Compare'}
                </button>
                <button
                  type="button"
                  data-testid="spec-drawer-save-btn"
                  onClick={() => onToggleSave(vehicle.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'border-[#E2DFEE] dark:border-[#273247] text-slate-800 dark:text-slate-200 hover:bg-[#F1EFF8] dark:hover:bg-[#161F30]'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {isSaved ? 'Shortlisted' : 'Shortlist'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenValuation(vehicle.id, activeTrim?.id ?? vehicle.trims[0]?.id ?? '');
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-[#5B21B6]/30 bg-[#5B21B6]/10 dark:bg-[#7C3AED]/20 text-[#5B21B6] dark:text-[#C4B5FD] hover:bg-[#5B21B6]/20 cursor-pointer transition-colors"
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  Value Trade-In
                </button>
              </div>
            </div>
          </div>

          {/* Trim Explorer */}
          <section aria-label="Trim explorer">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Trim Explorer ({vehicle.trims.length} verified derivatives)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {vehicle.trims.map((trim) => {
                const selected = trim.id === activeTrim?.id;
                const priceCents = getTrimPriceCents(vehicle, trim);
                return (
                  <button
                    key={trim.id}
                    type="button"
                    data-testid={`trim-option-${trim.id}`}
                    onClick={() => setSelectedTrimId(trim.id)}
                    className={`text-left p-3 rounded-md border cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#5B21B6] dark:border-[#7C3AED] bg-[#5B21B6]/5 dark:bg-[#7C3AED]/15'
                        : 'border-[#E2DFEE] dark:border-[#1F2937] hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {trim.name}
                      </span>
                      {selected && (
                        <Check className="w-3.5 h-3.5 text-[#5B21B6] dark:text-[#C4B5FD] shrink-0" />
                      )}
                    </div>
                    <div className="mt-1 flex items-center justify-between font-mono text-xs tabular-nums">
                      <span className="font-semibold text-[#5B21B6] dark:text-[#C4B5FD]">
                        {formatZarFromCents(priceCents)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {trim.powerKw} kW / {trim.torqueNm} Nm
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Technical Specifications Table */}
          <section aria-label="Technical specifications">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Verified Technical Specifications
            </h3>
            <div className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] overflow-hidden">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-[#E2DFEE] dark:divide-[#1F2937]">
                  {[
                    ['Engine / Powertrain', `${vehicle.engineLayout} (${vehicle.engineCode})`],
                    [
                      'Peak Power',
                      `${activeTrim?.powerKw ?? vehicle.powerKw} kW (${activeTrim?.powerHp ?? vehicle.powerHp} hp)`,
                    ],
                    ['Peak Torque', `${activeTrim?.torqueNm ?? vehicle.torqueNm} Nm`],
                    ['Transmission', activeTrim?.gearbox ?? vehicle.gearbox],
                    ['Drivetrain', activeTrim?.drivetrain ?? vehicle.drivetrain],
                    ['Claimed Efficiency', formatEfficiency(vehicle)],
                    [
                      '0-100 km/h',
                      activeTrim?.zeroTo100Sec != null
                        ? `${activeTrim.zeroTo100Sec} s`
                        : 'Not stated by OEM',
                    ],
                    [
                      'Kerb Weight',
                      vehicle.performance.kerbWeightKg != null
                        ? `${vehicle.performance.kerbWeightKg} kg`
                        : 'Not stated by OEM',
                    ],
                    ['3-Year SA Resale Retention', `${vehicle.resaleRetention3YrPct}%`],
                    ['Factory Warranty', vehicle.warranty],
                    ['Service / Maintenance Plan', vehicle.servicePlan],
                    ['Safety Rating', `${vehicle.safetySA.agency} (${vehicle.safetySA.airbags} airbags)`],
                  ].map(([label, val]) => (
                    <tr key={label} className="bg-white dark:bg-[#111827]">
                      <th className="text-left px-3.5 py-2.5 font-medium text-slate-600 dark:text-slate-400 w-2/5">
                        {label}
                      </th>
                      <td className="px-3.5 py-2.5 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {val}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Provenance & Export */}
          <section className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Export Verified Spec Sheet
              </span>
              <a
                href={activeTrim?.sourceUrl ?? vehicle.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono text-[#5B21B6] dark:text-[#C4B5FD] hover:underline"
              >
                OEM Price Source
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] text-xs font-semibold hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
              >
                <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                JSON
              </button>
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] text-xs font-semibold hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Markdown
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] text-xs font-semibold hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print / PDF
              </button>
              {exportNotice && (
                <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                  {exportNotice}
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
