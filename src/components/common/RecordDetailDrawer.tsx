import { useId } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { X } from 'lucide-react';

import { useDialog } from '@/hooks/useDialog';

export interface RecordDetailDrawerProps {
  open: boolean;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
}

/** Floating glass side sheet. Uses the native dialog for focus handling and Escape. */
export function RecordDetailDrawer({ open, title, children, footer, onClose }: RecordDetailDrawerProps): ReactElement {
  const ref = useDialog(open);
  const titleId = useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="dash-sheet"
      onClose={() => open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <>
          <div className="modal-top">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="dash-icon-button" autoFocus aria-label="Close details" onClick={onClose}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <div className="dash-sheet-body">{children}</div>
          {footer && <div className="dash-dialog-actions">{footer}</div>}
        </>
      )}
    </dialog>
  );
}

/** Two-column label / value rows (guide §8.6), stacking on phones. */
export function DetailList({ items }: { items: Array<{ label: string; value: ReactNode }> }): ReactElement {
  return (
    <dl className="dash-detail-list">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
