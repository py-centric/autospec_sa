import { useCallback, useEffect, useRef } from 'react';

/**
 * Reusable modal accessibility behavior.
 *
 * - Moves focus into the dialog on open.
 * - Traps Tab and Shift+Tab inside focusable elements within the dialog.
 * - Closes on Escape (calls onClose).
 * - Locks document.body scroll while open and restores previous scroll/overflow on close.
 * - Restores focus to the trigger element when the dialog closes.
 *
 * Returns a ref to attach to the dialog container plus props to spread on it.
 */
export function useModalFocusTrap({
  open,
  onClose,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
}): {
  dialogRef: React.RefObject<HTMLElement | null>;
  dialogProps: {
    'aria-modal': boolean;
    onKeyDown: (e: React.KeyboardEvent) => void;
  };
} {
  const dialogRef = useRef<HTMLElement | null>(null);
  const previousScrollY = useRef<number>(0);
  const previousBodyOverflow = useRef<string>('');

  const focusableSelector = useCallback(
    () =>
      [
        'button:not([disabled])',
        'a[href]',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])',
      ].join(','),
    []
  );

  const getFocusableElements = useCallback((): HTMLElement[] => {
    if (!dialogRef.current) return [];
    const nodes = dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector());
    return Array.from(nodes);
  }, [focusableSelector]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const elements = getFocusableElements();
      if (elements.length === 0) return;

      e.preventDefault();

      const currentIndex = elements.indexOf(e.target as HTMLElement);
      if (currentIndex === -1) {
        // Focus started outside the list (e.g. on the dialog container itself).
        elements[0].focus();
        return;
      }

      if (e.shiftKey) {
        if (currentIndex <= 0) {
          elements[elements.length - 1].focus();
        } else {
          elements[currentIndex - 1].focus();
        }
      } else {
        if (currentIndex >= elements.length - 1) {
          elements[0].focus();
        } else {
          elements[currentIndex + 1].focus();
        }
      }
    },
    [getFocusableElements, onClose]
  );

  // Lock body scroll on open; restore on close.
  useEffect(() => {
    if (!open) return;

    previousScrollY.current = window.scrollY;
    previousBodyOverflow.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousBodyOverflow.current;
      window.scrollTo(0, previousScrollY.current);
    };
  }, [open]);

  // Move focus into dialog on open; restore focus to trigger on close.
  useEffect(() => {
    if (open) {
      const elements = getFocusableElements();
      const first = elements[0] ?? dialogRef.current;
      if (first) first.focus();
    } else {
      const trigger = triggerRef.current;
      if (trigger) trigger.focus();
    }
  }, [open, getFocusableElements, triggerRef]);

  return {
    dialogRef,
    dialogProps: {
      'aria-modal': true,
      onKeyDown: handleKeyDown,
    },
  };
}
