import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

/**
 * Keeps a native <dialog> in step with `open` (showModal / close) and returns
 * focus to the element that opened it when it closes.
 */
export function useDialog(open: boolean): RefObject<HTMLDialogElement | null> {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
    if (!open && opener.current) {
      const target = opener.current;
      opener.current = null;
      if (target.isConnected) target.focus();
    }
  }, [open]);

  return ref;
}
