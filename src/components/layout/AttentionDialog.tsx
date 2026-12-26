import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, X } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { useDialog } from '@/hooks/useDialog';
import type { AttentionItem } from '@/hooks/useAttention';

export function AttentionDialog({
  open,
  items,
  incomplete,
  onRetry,
  onClose,
}: {
  open: boolean;
  items: AttentionItem[] | undefined;
  incomplete: boolean;
  onRetry: () => void;
  onClose: () => void;
}): ReactElement {
  const ref = useDialog(open);
  return (
    <dialog
      ref={ref}
      className="dash-attention-dialog"
      aria-labelledby="attention-title"
      onClose={() => open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <>
          <div className="modal-top">
            <h2 id="attention-title">Needs attention</h2>
            <button type="button" className="dash-icon-button" aria-label="Close" autoFocus onClick={onClose}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          {incomplete && (
            <div role="alert" className="notice mb-3">
              <p>Some counts could not be loaded.</p>
              <Button size="sm" onClick={onRetry}>
                Retry
              </Button>
            </div>
          )}
          {items === undefined ? (
            <p className="dash-note" role="status">
              Loading counts…
            </p>
          ) : items.length === 0 ? (
            !incomplete && (
              <div className="dash-empty compact" role="status">
                <CheckCircle2 size={32} aria-hidden="true" />
                <h3>Nothing needs attention</h3>
                <p>No pending reports, applications or unread messages.</p>
              </div>
            )
          ) : (
            <ul className="dash-attention-list">
              {items.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} onClick={onClose}>
                    <span>{item.label}</span>
                    <span className="dash-count-pill">{item.count.toLocaleString('en-US')}</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </dialog>
  );
}
