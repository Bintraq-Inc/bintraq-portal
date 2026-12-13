import type { ReactElement } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

import type { ToastItem, ToastTone } from '@/contexts/toastContext';

const STYLES: Record<ToastTone, string> = {
  success: 'border-success text-success',
  error: 'border-danger text-danger',
  info: 'border-info text-info',
};

const ICONS: Record<ToastTone, typeof Info> = { success: CheckCircle2, error: AlertCircle, info: Info };

/** Live region for non-blocking feedback. Errors use role=alert so they are announced immediately. */
export function ToastRegion({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}): ReactElement {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 md:inset-x-auto md:right-6">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone];
        return (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[10px] border-l-4 bg-surface px-4 py-3 text-sm shadow-lg ring-1 ring-line-200 ${STYLES[toast.tone]}`}
          >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p className="flex-1 text-ink-950">{toast.message}</p>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(toast.id)}
              className="-m-2 inline-flex size-9 items-center justify-center rounded-lg text-ink-500 hover:bg-canvas"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
