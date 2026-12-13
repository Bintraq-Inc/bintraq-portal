import type { ReactElement } from 'react';

import { StatusBadge } from '@/components/common/StatusBadge';
import type { StatusTone } from '@/components/common/StatusBadge';
import { getFreshness } from '@/utils/freshness';
import type { Freshness } from '@/utils/freshness';
import { formatJubaDateTime } from '@/utils/formatters';

const LABELS: Record<Freshness, { label: string; tone: StatusTone }> = {
  recent: { label: 'Recent', tone: 'success' },
  stale: { label: 'Stale', tone: 'warning' },
  offline: { label: 'Offline', tone: 'danger' },
  unknown: { label: 'Unknown', tone: 'neutral' },
};

/** Shows data age with an explicit label and the last reading time in Africa/Juba. */
export function FreshnessIndicator({ timestamp }: { timestamp: string | null | undefined }): ReactElement {
  const freshness = getFreshness(timestamp);
  const { label, tone } = LABELS[freshness];
  return (
    <span className="inline-flex flex-col items-start gap-0.5">
      <StatusBadge tone={tone} label={label} />
      <span className="text-xs text-ink-500">
        {timestamp ? `Last reading ${formatJubaDateTime(timestamp)}` : 'No reading received'}
      </span>
    </span>
  );
}
