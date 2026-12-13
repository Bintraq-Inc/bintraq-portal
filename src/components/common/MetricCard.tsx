import type { ReactElement, ReactNode } from 'react';

import { MetricSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorState } from '@/components/common/States';

export interface MetricCardProps {
  label: string;
  value?: number | string;
  hint?: string;
  loading?: boolean;
  /** Panel-level failure message; other cards stay visible. */
  error?: string | null;
  onRetry?: () => void;
  icon?: ReactNode;
}

export function MetricCard({ label, value, hint, loading, error, onRetry, icon }: MetricCardProps): ReactElement {
  return (
    <section aria-label={label} className="rounded-[10px] border border-line-200 bg-surface p-4">
      {loading ? (
        <MetricSkeleton />
      ) : error ? (
        <div>
          <p className="text-[13px] text-ink-500">{label}</p>
          <ErrorState compact title="Unavailable" message={error} onRetry={onRetry} />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-ink-500">
            <p className="text-[13px] font-medium text-ink-700">{label}</p>
            {icon}
          </div>
          <p className="mt-2 text-[28px] font-semibold leading-9 tabular-nums text-ink-950 md:text-[32px]">
            {typeof value === 'number' ? value.toLocaleString('en-US') : value}
          </p>
          {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
        </>
      )}
    </section>
  );
}
