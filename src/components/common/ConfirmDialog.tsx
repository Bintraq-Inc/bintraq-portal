import { useEffect, useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { X } from 'lucide-react';

import { Button } from '@/components/common/Button';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  pending?: boolean;
  /** Plain-language failure from the last attempt; kept visible so input is preserved. */
  error?: string | null;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Modal built on the native dialog element (focus trap, Escape, focus return).
 * Cancel receives initial focus so a destructive action is never the default.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  tone = 'primary',
  pending = false,
  error,
  confirmDisabled = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onClose();
      }}
      onClose={() => open && !pending && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[10px] border border-line-200 bg-surface p-0 shadow-xl max-md:max-w-none max-md:rounded-none"
    >
      {open && (
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault();
            if (!pending && !confirmDisabled) onConfirm();
          }}
        >
          <div className="flex items-start justify-between gap-4 border-b border-line-200 px-5 py-4">
            <h2 id="confirm-title" className="text-lg font-semibold">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Close dialog"
              disabled={pending}
              onClick={onClose}
              className="-m-2 inline-flex size-10 items-center justify-center rounded-lg text-ink-700 hover:bg-canvas"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="space-y-3 px-5 py-4 text-sm text-ink-700">
            {children}
            {error && (
              <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 font-medium text-danger">
                {error}
              </p>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-line-200 px-5 py-4">
            <Button autoFocus onClick={onClose} disabled={pending}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={tone === 'danger' ? 'danger' : 'primary'}
              loading={pending}
              disabled={confirmDisabled}
            >
              {confirmLabel}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
