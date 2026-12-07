import { useEffect, useState } from 'react';
import { ArrowRight, Flag, ShieldAlert, X } from 'lucide-react';
import { RecallNotice, VehicleListing } from '../types/vehicle';

interface RecallToastProps {
  vehicle: VehicleListing;
  activeRecalls: RecallNotice[];
  onViewDetails: () => void;
  onDismiss: () => void;
}

export function RecallToast({
  vehicle,
  activeRecalls,
  onViewDetails,
  onDismiss,
}: RecallToastProps) {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || activeRecalls.length === 0) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [isPaused, activeRecalls.length, vehicle.id, onDismiss]);

  if (activeRecalls.length === 0) return null;

  const primaryRecall = activeRecalls[0];
  const extraCount = activeRecalls.length - 1;

  return (
    <aside
      role="status"
      aria-live="polite"
      data-testid="open-recall-toast"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="no-print fixed bottom-5 right-5 z-[60] w-[calc(100%-2.5rem)] max-w-md rounded-lg border border-[#C93B2B]/60 dark:border-[#EF5340]/60 bg-white dark:bg-[#131822] shadow-2xl overflow-hidden"
    >
      <div className="h-1 bg-[#C93B2B] dark:bg-[#EF5340]" />
      <div className="p-4 flex items-start gap-3">
        <div className="p-2 rounded-md bg-red-50 dark:bg-red-950/50 text-[#C93B2B] dark:text-[#EF5340] shrink-0">
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#C93B2B] dark:text-[#EF5340]">
              <Flag className="w-3.5 h-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {activeRecalls.length} Open SA Safety{' '}
                {activeRecalls.length === 1 ? 'Recall' : 'Recalls'}
              </span>
            </div>
            <button
              type="button"
              data-testid="recall-toast-dismiss-btn"
              onClick={onDismiss}
              aria-label="Dismiss open safety recall alert"
              className="p-1 -mr-1 -mt-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
            {vehicle.year} {vehicle.brand} {vehicle.model} has an unaddressed South African recall notice:
          </p>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {primaryRecall.campaignId}
            </span>
            {' · '}
            {primaryRecall.component}
            {extraCount > 0 ? ` (+${extraCount} more)` : ''}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="recall-toast-view-btn"
              onClick={onViewDetails}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {primaryRecall.severity}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
