import { AlertTriangle, ArrowUpRight, CheckCircle2, ScanBarcode, X } from 'lucide-react';
import { VehicleListing, VinDecodeResult } from '../types/vehicle';
import { formatZar } from '../utils/calculations';

interface VinDecoderBannerProps {
  result: VinDecodeResult;
  onInspectMatched: (vehicle: VehicleListing, trimId?: string) => void;
  onClearQuery: () => void;
}

export function VinDecoderBanner({
  result,
  onInspectMatched,
  onClearQuery,
}: VinDecoderBannerProps) {
  if (!result.valid) {
    return (
      <div
        role="alert"
        data-testid="vin-decode-error"
        className="rounded-md border border-[#C93B2B]/40 dark:border-[#EF5340]/40 bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
      >
        <div className="flex items-start gap-2 text-[#C93B2B] dark:text-[#EF5340]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-semibold">
              VIN Decode Issue ({result.vin})
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-0.5">
              {result.error}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClearQuery}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
        >
          <X className="w-3 h-3" aria-hidden="true" />
          <span>Clear VIN</span>
        </button>
      </div>
    );
  }

  const matched = result.matchedVehicle;
  const trim = result.matchedTrim;

  return (
    <div
      data-testid="vin-decode-banner"
      className="rounded-md border border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-xs"
    >
      <div className="space-y-1 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-800 dark:text-emerald-300">
            <ScanBarcode className="w-4 h-4" aria-hidden="true" />
            <span>VIN DECODED: {result.vin}</span>
          </span>
          <span className="text-slate-500 dark:text-slate-400">·</span>
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {result.manufacturer}
          </span>
          <span className="text-slate-500 dark:text-slate-400">·</span>
          <span className="text-slate-600 dark:text-slate-300">
            {result.plantOrigin}
          </span>
        </div>

        {matched ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-800 dark:text-slate-100">
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {result.year ?? matched.year} {matched.brand} {matched.model}
              </span>
            </span>
            {trim && (
              <>
                <span className="text-slate-400">·</span>
                <span
                  data-testid="vin-decoded-trim"
                  className="font-mono font-bold text-slate-900 dark:text-white"
                >
                  Trim: {trim.name}
                </span>
                <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                  {trim.powerKw} kW / {trim.torqueNm} Nm · {formatZar(trim.specialPriceZar ?? trim.priceZar)}
                </span>
              </>
            )}
          </div>
        ) : (
          <p className="text-slate-600 dark:text-slate-300">
            {result.error}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {matched && (
          <button
            type="button"
            data-testid="vin-inspect-matched-btn"
            onClick={() => onInspectMatched(matched, trim?.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 font-semibold cursor-pointer whitespace-nowrap"
          >
            <span>Inspect Matched Trim</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={onClearQuery}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0E14] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer whitespace-nowrap"
        >
          <X className="w-3 h-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
