import type { ReactElement } from 'react';

import { MetricCard } from '@/components/common/MetricCard';
import type { MetricTone } from '@/components/common/MetricCard';
import { useQuery } from '@/hooks/useQuery';

/** Metric card whose value is the total count of a filtered list endpoint. */
export function CountCard({
  label,
  hint,
  icon,
  tone,
  to,
  fetchCount,
}: {
  label: string;
  hint: string;
  icon: ReactElement;
  tone?: MetricTone;
  /** Links the tile to the matching list. */
  to?: string;
  fetchCount: (signal: AbortSignal) => Promise<number>;
}): ReactElement {
  const { data, error, status, refetch } = useQuery([label], fetchCount);
  return (
    <MetricCard
      label={label}
      value={data}
      hint={hint}
      loading={data === undefined && status === 'loading'}
      error={data === undefined && error ? error.message : null}
      onRetry={refetch}
      icon={icon}
      tone={tone}
      to={to}
    />
  );
}
