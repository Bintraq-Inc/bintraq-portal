import type { ReactElement } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

import type { ToastItem, ToastTone } from '@/contexts/toastContext';

const ICONS: Record<ToastTone, typeof Info> = { success: CheckCircle2, error: AlertCircle, info: Info };

/** Floating glass notices. Errors use role=alert so they are announced immediately. */
export function ToastRegion({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}): ReactElement {
  return (
    <div className="dash-toasts">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone];
        return (
          <div key={toast.id} role={toast.tone === 'error' ? 'alert' : 'status'} className={`dash-toast ${toast.tone}`}>
            <Icon size={18} aria-hidden="true" />
            <p>{toast.message}</p>
            <button
              type="button"
              className="dash-icon-button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(toast.id)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
