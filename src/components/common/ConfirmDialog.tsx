import { useId } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { X } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { useDialog } from '@/hooks/useDialog';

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
 * Glass modal (guide §10.2) on the native dialog element (focus trap, Escape,
 * focus return). Cancel receives initial focus so a destructive action is never the default.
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
  const ref = useDialog(open);
  const titleId = useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="modal small"
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onClose();
      }}
      onClose={() => open && !pending && onClose()}
    >
      {open && (
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault();
            if (!pending && !confirmDisabled) onConfirm();
          }}
        >
          <div className="modal-top">
            <h2 id={titleId}>{title}</h2>
            <button
              type="button"
              className="dash-icon-button"
              aria-label="Close dialog"
              disabled={pending}
              onClick={onClose}
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <div className="modal-body">
            {children}
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
          </div>
          <div className="dash-dialog-actions">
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
