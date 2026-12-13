import { useEffect, useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { X } from 'lucide-react';

export interface RecordDetailDrawerProps {
  open: boolean;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
}

/** Side sheet on desktop, full-screen sheet on mobile. Uses the native dialog for focus handling. */
export function RecordDetailDrawer({ open, title, children, footer, onClose }: RecordDetailDrawerProps): ReactElement {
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
      aria-labelledby="drawer-title"
      onClose={() => open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ml-auto h-full max-h-none w-full max-w-lg border-l border-line-200 bg-surface p-0 shadow-xl max-md:max-w-none"
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line-200 px-5 py-4">
            <h2 id="drawer-title" className="text-lg font-semibold">
              {title}
            </h2>
            <button
              type="button"
              autoFocus
              aria-label="Close details"
              onClick={onClose}
              className="-m-2 inline-flex size-10 items-center justify-center rounded-lg text-ink-700 hover:bg-canvas"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && (
            <div className="flex flex-wrap justify-end gap-2 border-t border-line-200 px-5 py-4">{footer}</div>
          )}
        </div>
      )}
    </dialog>
  );
}

export function DetailList({ items }: { items: Array<{ label: string; value: ReactNode }> }): ReactElement {
  return (
    <dl className="space-y-4">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs font-medium text-ink-500">{item.label}</dt>
          <dd className="mt-0.5 whitespace-pre-wrap break-words text-sm text-ink-950">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
