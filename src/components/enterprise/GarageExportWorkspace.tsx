import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  Printer,
  Scale,
  Trash2,
} from 'lucide-react';
import { OwnedGarageCar, VehicleListing } from '../../types/vehicle';
import { formatZarFromCents } from '../../utils/calculations';
import {
  buildSpecSheetJson,
  buildSpecSheetMarkdown,
  EnterpriseTenant,
  estimateTradeInValuationCents,
  SessionProfile,
} from '../../utils/enterpriseValuation';
import { triggerFileDownload, vehiclesToCsv } from '../../utils/exports';

interface GarageExportWorkspaceProps {
  allVehicles: VehicleListing[];
  savedIds: string[];
  ownedCars: OwnedGarageCar[];
  onRemoveSaved: (vehicleId: string) => void;
  onRemoveOwned: (id: string) => void;
  onCompareVehicle: (vehicleId: string) => void;
  onBrowseCatalog: () => void;
  tenant: EnterpriseTenant;
  session: SessionProfile;
}

export function GarageExportWorkspace({
  allVehicles,
  savedIds,
  ownedCars,
  onRemoveSaved,
  onRemoveOwned,
  onCompareVehicle,
  onBrowseCatalog,
  tenant,
  session,
}: GarageExportWorkspaceProps) {
  const [exportFormat, setExportFormat] = useState<'json' | 'markdown'>('markdown');
  const [copiedNotice, setCopiedNotice] = useState<string>('');

  const savedVehicles = useMemo(
    () =>
      savedIds
        .map((id) => allVehicles.find((v) => v.id === id))
        .filter((v): v is VehicleListing => Boolean(v)),
    [savedIds, allVehicles]
  );

  const exportTargetVehicles = savedVehicles.length > 0 ? savedVehicles : allVehicles.slice(0, 3);

  const previewContent = useMemo(() => {
    return exportFormat === 'json'
      ? buildSpecSheetJson(exportTargetVehicles, tenant, session)
      : buildSpecSheetMarkdown(exportTargetVehicles, tenant, session);
  }, [exportFormat, exportTargetVehicles, tenant, session]);

  const ownedPortfolio = useMemo(() => {
    return ownedCars
      .map((car) => {
        const vehicle = allVehicles.find((v) => v.id === car.vehicleId);
        if (!vehicle) return null;
        const trim = vehicle.trims.find((t) => t.id === car.trimId) ?? vehicle.trims[0];
        const valuation = estimateTradeInValuationCents(
          vehicle,
          {
            modelYear: car.modelYear,
            mileageKm: car.currentMileageKm,
            condition: car.condition,
            serviceHistory: car.serviceHistory,
            province: tenant.region,
          },
          trim
        );
        return { car, vehicle, trim, valuation };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [ownedCars, allVehicles, tenant.region]);

  const totalPortfolioCents = useMemo(
    () => ownedPortfolio.reduce((sum, item) => sum + item.valuation.tradeInMidCents, 0n),
    [ownedPortfolio]
  );

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(previewContent);
      }
      setCopiedNotice('Copied to clipboard');
      setTimeout(() => setCopiedNotice(''), 2500);
    } catch {
      setCopiedNotice('Copy unavailable in browser context');
    }
  };

  return (
    <div className="space-y-6" data-testid="garage-export-workspace">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Saved Garage, Shortlist &amp; Shareable Spec Sheet Export
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Manage shortlisted procurement candidates, track owned fleet valuations, and export verified JSON, Markdown, CSV, or A4 print sheets.
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] px-4 py-2 text-right">
          <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
            Owned Portfolio Trade-In Est.
          </p>
          <p className="font-mono text-lg font-bold tabular-nums text-[#5B21B6] dark:text-[#C4B5FD]">
            {formatZarFromCents(totalPortfolioCents)}
          </p>
        </div>
      </div>

      {/* Shortlisted Vehicles */}
      <section aria-label="Shortlisted vehicles" className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Shortlisted Vehicles ({savedVehicles.length})
        </h2>

        {savedVehicles.length === 0 ? (
          <div
            data-testid="shortlist-empty-state"
            className="rounded-lg border border-dashed border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] p-8 text-center space-y-2.5"
          >
            <Bookmark className="w-7 h-7 mx-auto text-slate-400" aria-hidden="true" />
            <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Your shortlist is currently empty
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Bookmark vehicles in the Catalog to build a procurement shortlist and generate tailored JSON or Markdown spec sheets.
            </p>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-3.5 py-1.5 rounded-md bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Explore Vehicle Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedVehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                data-testid={`saved-card-${vehicle.id}`}
                className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                    {vehicle.brand} / {vehicle.powertrainType}
                  </p>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                    {vehicle.year} {vehicle.model}
                  </p>
                  <p className="font-mono text-xs font-semibold tabular-nums text-[#5B21B6] dark:text-[#C4B5FD] mt-0.5">
                    {formatZarFromCents(vehicle.basePriceCents)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCompareVehicle(vehicle.id)}
                    aria-label={`Compare ${vehicle.model}`}
                    className="p-1.5 rounded border border-[#E2DFEE] dark:border-[#273247] hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
                  >
                    <Scale className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSaved(vehicle.id)}
                    aria-label={`Remove ${vehicle.model} from shortlist`}
                    className="p-1.5 rounded border border-[#E2DFEE] dark:border-[#273247] text-slate-500 hover:text-red-500 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Owned Fleet / Garage Assets */}
      <section aria-label="Owned garage assets" className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Owned Garage &amp; Fleet Inventory ({ownedPortfolio.length})
        </h2>
        <div className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] text-slate-500 dark:text-slate-400 font-mono uppercase text-[11px]">
                <th className="text-left px-4 py-2.5">Asset</th>
                <th className="text-left px-4 py-2.5">Year / Odometer</th>
                <th className="text-left px-4 py-2.5">Condition</th>
                <th className="text-right px-4 py-2.5">Est. Trade-In (ZAR)</th>
                <th className="text-right px-4 py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DFEE] dark:divide-[#1F2937]">
              {ownedPortfolio.map(({ car, vehicle, valuation }) => (
                <tr key={car.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    {vehicle.brand} {vehicle.model}
                    {car.nickname ? ` (${car.nickname})` : ''}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {car.modelYear} / {car.currentMileageKm.toLocaleString('en-ZA')} km
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300">
                    {car.condition} / {car.serviceHistory}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatZarFromCents(valuation.tradeInMidCents)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoveOwned(car.id)}
                      className="text-slate-400 hover:text-red-500 cursor-pointer transition-colors"
                      aria-label={`Remove ${vehicle.model} from garage`}
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Shareable Spec Sheet Export Center */}
      <section
        aria-label="Shareable spec sheet export"
        className="rounded-lg border border-[#E2DFEE] dark:border-[#1F2937] bg-white dark:bg-[#111827] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Shareable Spec Sheet Export
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {savedVehicles.length > 0
                ? `Exporting ${savedVehicles.length} shortlisted vehicle(s) for ${tenant.name}.`
                : `Previewing top 3 catalog vehicles for ${tenant.name} (shortlist vehicles to customize).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="export-json-btn"
              onClick={() => {
                setExportFormat('json');
                triggerFileDownload(
                  buildSpecSheetJson(exportTargetVehicles, tenant, session),
                  `autospec-${tenant.id}-spec-sheet.json`,
                  'application/json'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              Export JSON
            </button>

            <button
              type="button"
              data-testid="export-markdown-btn"
              onClick={() => {
                setExportFormat('markdown');
                triggerFileDownload(
                  buildSpecSheetMarkdown(exportTargetVehicles, tenant, session),
                  `autospec-${tenant.id}-spec-sheet.md`,
                  'text/markdown'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-xs font-semibold hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Markdown
            </button>

            <button
              type="button"
              onClick={() => {
                triggerFileDownload(
                  vehiclesToCsv(exportTargetVehicles),
                  `autospec-${tenant.id}-spec-sheet.csv`,
                  'text/csv'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-xs font-semibold hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              CSV
            </button>

            <button
              type="button"
              data-testid="export-print-btn"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] text-xs font-semibold hover:bg-[#F1EFF8] dark:hover:bg-[#161F30] cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print / PDF
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-[#E2DFEE] dark:border-[#1F2937] pb-2">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setExportFormat('markdown')}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                exportFormat === 'markdown'
                  ? 'bg-[#5B21B6]/15 text-[#5B21B6] dark:text-[#C4B5FD]'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Markdown Preview
            </button>
            <button
              type="button"
              onClick={() => setExportFormat('json')}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                exportFormat === 'json'
                  ? 'bg-[#5B21B6]/15 text-[#5B21B6] dark:text-[#C4B5FD]'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              JSON Schema Preview
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B21B6] dark:text-[#C4B5FD] hover:underline cursor-pointer"
          >
            {copiedNotice ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedNotice || 'Copy Snippet'}
          </button>
        </div>

        <pre
          data-testid="export-preview-code"
          className="rounded-md border border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] p-3.5 text-[11px] font-mono overflow-x-auto max-h-64 text-slate-800 dark:text-slate-200"
        >
          {previewContent}
        </pre>
      </section>
    </div>
  );
}
