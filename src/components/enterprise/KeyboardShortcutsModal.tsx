import { Keyboard, X } from 'lucide-react';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';

interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

const SHORTCUTS: Array<{ keys: string; description: string }> = [
  { keys: '/', description: 'Focus vehicle catalog and VIN search' },
  { keys: '1', description: 'Switch to Vehicle Catalog & Trim Explorer' },
  { keys: '2', description: 'Switch to Side-by-Side Spec & TCO Comparator' },
  { keys: '3', description: 'Switch to Valuation & Trade-In Estimator' },
  { keys: '4', description: 'Switch to Saved Garage / Shortlist & Export' },
  { keys: '5', description: 'Switch to Settings & POPIA Governance' },
  { keys: 't', description: 'Cycle display theme (Obsidian Dark / Daylight Ivory / AAA)' },
  { keys: '?', description: 'Toggle this Keyboard Shortcuts reference' },
  { keys: 'Esc', description: 'Close active modal or specification drawer' },
];

export function KeyboardShortcutsModal({
  open,
  onClose,
  triggerRef,
}: KeyboardShortcutsModalProps) {
  if (!open) return null;

  const { dialogRef, dialogProps } = useModalFocusTrap({
    open,
    onClose,
    triggerRef: triggerRef ?? { current: null },
  });

  return (
    <div
      ref={dialogRef as unknown as React.Ref<HTMLDivElement>}
      role="dialog"
      aria-labelledby="shortcuts-modal-title"
      data-testid="keyboard-shortcuts-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      onClick={onClose}
      {...dialogProps}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#E2DFEE] dark:border-[#273247] bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E2DFEE] dark:border-[#1F2937] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[#5B21B6] dark:text-[#A78BFA]" aria-hidden="true" />
            <h2 id="shortcuts-modal-title" className="font-display text-base font-bold">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#161F30] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-2">
          {SHORTCUTS.map((item) => (
            <div
              key={item.keys}
              className="flex items-center justify-between gap-4 py-1.5 border-b border-[#E2DFEE]/70 dark:border-[#1F2937] last:border-b-0 text-sm"
            >
              <span className="text-slate-700 dark:text-slate-300">{item.description}</span>
              <kbd className="px-2 py-0.5 rounded border border-[#E2DFEE] dark:border-[#273247] bg-[#F8F7FC] dark:bg-[#0B0F19] font-mono text-xs font-bold text-[#5B21B6] dark:text-[#C4B5FD] shrink-0">
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-[#E2DFEE] dark:border-[#1F2937] bg-[#F8F7FC] dark:bg-[#0B0F19] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
