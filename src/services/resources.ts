import { apiRequest } from '@/services/apiClient';
import { createResourceService } from '@/services/resourceService';
import type {
  AnalyticsOverview,
  AnalyticsSeries,
  BinStatusLog,
  Dustbin,
  DustbinApplication,
  Feedback,
  MissedPickup,
  PortalMessage,
  Subscription,
  WastePickup,
} from '@/types/Records.types';

export interface Choice {
  value: string;
  label: string;
}

/** Choice lists the UI offers; the API contract (Frontend.md) is authoritative. */
export const MISSED_STATUS_CHOICES: Choice[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'resolved', label: 'Resolved' },
];
export const APPLICATION_STATUS_CHOICES: Choice[] = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
];
export const SUBSCRIPTION_STATE_CHOICES: Choice[] = [
  { value: 'active', label: 'Active' },
  { value: 'ended', label: 'Ended' },
];
/** Transitions the API allows (Frontend.md); anything else returns 400 "Cannot change X to Y". */
const ALLOWED_NEXT = {
  missed: { pending: ['resolved'] } as Record<string, string[]>,
  application: { Pending: ['Approved', 'Rejected'] } as Record<string, string[]>,
  subscription: { active: ['ended'], ended: ['active'] } as Record<string, string[]>,
};

export function allowedChoices(kind: keyof typeof ALLOWED_NEXT, current: string, all: Choice[]): Choice[] {
  const allowed = ALLOWED_NEXT[kind][current] ?? [];
  return all.filter((c) => allowed.includes(c.value));
}

export const BIN_STATUS_CHOICES: Choice[] = [
  { value: 'EMPTY', label: 'Empty' },
  { value: 'HALF', label: 'Half full' },
  { value: 'FULL', label: 'Full' },
];

export const wastePickupService = createResourceService<WastePickup>({
  path: '/waste-pickups',
  reportPath: '/reports/waste-pickups/',
});

export const missedPickupService = createResourceService<MissedPickup>({
  path: '/missed-pickups',
  reportPath: '/reports/missed-pickups/',
});

export const subscriptionService = createResourceService<Subscription>({
  path: '/subscriptions',
  reportPath: '/reports/subscriptions/',
});

export const applicationService = createResourceService<DustbinApplication>({ path: '/dustbin-applications' });

export const feedbackService = createResourceService<Feedback>({ path: '/feedback' });

export const messageService = createResourceService<PortalMessage>({ path: '/messages' });

export function markMessageRead(id: number): Promise<PortalMessage> {
  return apiRequest<PortalMessage>(`/messages/${id}/mark-read/`, { method: 'POST' });
}

export const dustbinService = createResourceService<Dustbin>({ path: '/dustbins' });

export const binStatusService = createResourceService<BinStatusLog>({
  path: '/bin-status',
  reportPath: '/reports/bin-status/',
});

export interface AnalyticsFilters {
  start_date?: string;
  end_date?: string;
  phone?: string;
}

export function getAnalyticsOverview(filters: AnalyticsFilters = {}, signal?: AbortSignal): Promise<AnalyticsOverview> {
  return apiRequest<AnalyticsOverview>('/analytics/overview/', { query: { ...filters }, signal });
}

export function getAnalyticsSeries(filters: AnalyticsFilters = {}, signal?: AbortSignal): Promise<AnalyticsSeries> {
  return apiRequest<AnalyticsSeries>('/analytics/series/', { query: { ...filters }, signal });
}
