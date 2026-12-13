export type Freshness = 'recent' | 'stale' | 'offline' | 'unknown';

/**
 * Provisional thresholds. The backend has not yet defined sensor freshness
 * rules; replace these with the agreed values (or server-provided status).
 */
export const FRESHNESS_RECENT_MAX_MINUTES = 60;
export const FRESHNESS_STALE_MAX_MINUTES = 24 * 60;

export function getFreshness(iso: string | null | undefined): Freshness {
  if (!iso) return 'unknown';
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return 'unknown';
  const minutes = (Date.now() - time) / 60000;
  if (minutes <= FRESHNESS_RECENT_MAX_MINUTES) return 'recent';
  if (minutes <= FRESHNESS_STALE_MAX_MINUTES) return 'stale';
  return 'offline';
}
