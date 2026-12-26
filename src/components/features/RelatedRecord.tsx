import type { ReactElement } from 'react';

import { Button } from '@/components/common/Button';
import { useQuery } from '@/hooks/useQuery';
import { applicationService, missedPickupService, subscriptionService, wastePickupService } from '@/services/resources';
import type { MessageType } from '@/types/Records.types';
import { formatAmount } from '@/utils/formatters';

const SUMMARIES: Record<MessageType, (id: number, signal: AbortSignal) => Promise<string>> = {
  scheduled: async (id, signal) => {
    const r = await wastePickupService.get(id, signal);
    return `${r.pickup_day}, ${r.pickup_time} · ${formatAmount(r.pickup_amount, r.currency)}`;
  },
  missed: async (id, signal) => (await missedPickupService.get(id, signal)).status_display,
  subscription: async (id, signal) => {
    const r = await subscriptionService.get(id, signal);
    return `${r.plan} · ${r.active === 'active' ? 'Active' : 'Ended'}`;
  },
  dustbinapplication: async (id, signal) => (await applicationService.get(id, signal)).status,
};

/** Live state of the record a message is about; the message text itself can be out of date. */
export function RelatedRecord({ type, id }: { type: MessageType; id: number }): ReactElement {
  const { data, error, refetch } = useQuery(['related', type, id], (signal) => SUMMARIES[type](id, signal));
  if (error?.kind === 'not_found') return <>This record has been deleted.</>;
  if (error) {
    return (
      <span role="alert">
        Could not be loaded.{' '}
        <Button size="sm" onClick={refetch}>
          Retry
        </Button>
      </span>
    );
  }
  return <>{data ?? 'Loading…'}</>;
}
