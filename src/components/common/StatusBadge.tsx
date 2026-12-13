import type { ReactElement } from 'react';
import { CheckCircle2, CircleHelp, Clock, Info, XCircle } from 'lucide-react';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const STYLES: Record<StatusTone, string> = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-neutral-soft text-neutral',
};

const ICONS: Record<StatusTone, typeof Info> = {
  success: CheckCircle2,
  warning: Clock,
  danger: XCircle,
  info: Info,
  neutral: CircleHelp,
};

/** Status pill: always pairs color with an icon and text label. */
export function StatusBadge({ tone, label }: { tone: StatusTone; label: string }): ReactElement {
  const Icon = ICONS[tone];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[tone]}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
