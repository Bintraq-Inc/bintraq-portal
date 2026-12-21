import type { ReactElement } from 'react';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const CLASSES: Record<StatusTone, string> = {
  success: 'dash-status',
  warning: 'dash-status warning',
  danger: 'dash-status danger',
  info: 'dash-status info',
  neutral: 'dash-status neutral',
};

/** Status pill (guide §8.7): colour plus a dot and a text label, never colour alone. */
export function StatusBadge({ tone, label }: { tone: StatusTone; label: string }): ReactElement {
  return <span className={CLASSES[tone]}>{label}</span>;
}
