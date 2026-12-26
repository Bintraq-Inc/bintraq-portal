import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@/hooks/useQuery';
import { applicationService, messageService, missedPickupService } from '@/services/resources';
import type { AuthUser } from '@/types/Auth.types';
import { countOf } from '@/utils/count';
import { getVisibleNav } from '@/utils/navigation';

interface AttentionSource {
  label: string;
  /** Admin path of the list page; only shown if the user can see that page. */
  to: string;
  query: Record<string, string>;
  fetch: (signal: AbortSignal) => Promise<number>;
}

const SOURCES: AttentionSource[] = [
  {
    label: 'Missed pickups still pending',
    to: '/admin/missed-pickups',
    query: { status: 'pending' },
    fetch: (s) => countOf(missedPickupService, { status: 'pending' }, s),
  },
  {
    label: 'Dustbin applications awaiting a decision',
    to: '/admin/applications',
    query: { status: 'Pending' },
    fetch: (s) => countOf(applicationService, { status: 'Pending' }, s),
  },
  {
    label: 'Unread scheduled pickup messages',
    to: '/admin/messages/scheduled',
    query: { is_read: 'false' },
    fetch: (s) => countOf(messageService, { message_type: 'scheduled', is_read: 'false' }, s),
  },
  {
    label: 'Unread missed pickup messages',
    to: '/admin/messages/missed-pickups',
    query: { is_read: 'false' },
    fetch: (s) => countOf(messageService, { message_type: 'missed', is_read: 'false' }, s),
  },
  {
    label: 'Unread application messages',
    to: '/admin/messages/applications',
    query: { is_read: 'false' },
    fetch: (s) => countOf(messageService, { message_type: 'dustbinapplication', is_read: 'false' }, s),
  },
  {
    label: 'Unread subscription messages',
    to: '/admin/messages/subscriptions',
    query: { is_read: 'false' },
    fetch: (s) => countOf(messageService, { message_type: 'subscription', is_read: 'false' }, s),
  },
];

export interface AttentionItem {
  label: string;
  href: string;
  count: number;
}

function sourcesFor(user: AuthUser | null): Array<AttentionSource & { href: string }> {
  const visible = new Map(
    getVisibleNav(user)
      .flatMap((g) => g.items)
      .map((i) => [i.to, i.href]),
  );
  return SOURCES.filter((s) => visible.has(s.to)).map((s) => ({ ...s, href: visible.get(s.to)! }));
}

export interface Attention {
  items: AttentionItem[] | undefined;
  /** True when at least one count failed, so the items are incomplete. */
  incomplete: boolean;
  total: number;
  refetch: () => void;
}

/** Counts of open work for the bell; failed sources are reported as incomplete, not shown as zero. */
export function useAttention(): Attention {
  const { user } = useAuth();
  const sources = sourcesFor(user);
  const { data, refetch } = useQuery(['attention', user?.role], async (signal) => {
    const counts = await Promise.allSettled(sources.map((s) => s.fetch(signal)));
    signal.throwIfAborted();
    const items = sources.flatMap((s, i) => {
      const result = counts[i];
      if (result.status !== 'fulfilled' || result.value === 0) return [];
      const href = `${s.href}?${new URLSearchParams(s.query).toString()}`;
      return [{ label: s.label, href, count: result.value }];
    });
    return { items, incomplete: counts.some((c) => c.status === 'rejected') };
  });
  return {
    items: data?.items,
    incomplete: data?.incomplete ?? false,
    total: data?.items.reduce((sum, i) => sum + i.count, 0) ?? 0,
    refetch,
  };
}
