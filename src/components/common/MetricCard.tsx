import type { ReactElement, ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { MetricSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorState } from '@/components/common/States';

export type MetricTone = 'green' | 'teal' | 'lime' | 'brand';

export interface MetricCardProps {
  label: string;
  value?: number | string;
  hint?: string;
  loading?: boolean;
  /** Panel-level failure message; other cards stay visible. */
  error?: string | null;
  onRetry?: () => void;
  icon?: ReactNode;
  /** Gives each subject its own orb colour (guide §8.4). */
  tone?: MetricTone;
  /** Makes the whole tile a link to the matching list. */
  to?: string;
}

/** Key-figure tile (guide §8.3) with a glossy round icon. */
export function MetricCard({
  label,
  value,
  hint,
  loading,
  error,
  onRetry,
  icon,
  tone = 'green',
  to,
}: MetricCardProps): ReactElement {
  const dataTone = tone === 'green' ? undefined : tone;
  const body = loading ? (
    <MetricSkeleton />
  ) : error ? (
    <>
      <div className="dash-metric-top">
        <span>{label}</span>
      </div>
      <ErrorState compact title="Unavailable" message={error} onRetry={onRetry} />
    </>
  ) : (
    <>
      <div className="dash-metric-top">
        <span>{label}</span>
        {icon && (
          <span className="dash-metric-icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <strong>{typeof value === 'number' ? value.toLocaleString('en-US') : value}</strong>
      {hint && <small>{hint}</small>}
    </>
  );

  if (to && !loading && !error) {
    return (
      <Link to={to} className="liquid dash-metric" data-tone={dataTone}>
        {body}
      </Link>
    );
  }
  return (
    <section aria-label={label} className="liquid dash-metric" data-tone={dataTone}>
      {body}
    </section>
  );
}
