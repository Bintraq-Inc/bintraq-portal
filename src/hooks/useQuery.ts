import { useEffect, useEffectEvent, useState } from 'react';

import { toApiError } from '@/services/apiClient';
import type { ApiError } from '@/services/apiClient';

export type QueryStatus = 'loading' | 'refreshing' | 'success' | 'error';

export interface QueryResult<T> {
  data: T | undefined;
  error: ApiError | null;
  status: QueryStatus;
  /** Epoch ms of the last successful response, for stale/offline labeling. */
  updatedAt: number | null;
  refetch: () => void;
}

interface Settled<T> {
  key: string;
  data: T | undefined;
  error: ApiError | null;
  updatedAt: number | null;
}

/**
 * Minimal server-state hook: keeps previous data visible while refreshing
 * or after a failed refresh so screens can label stale data instead of blanking.
 */
export function useQuery<T>(deps: unknown[], fetcher: (signal: AbortSignal) => Promise<T>): QueryResult<T> {
  const [tick, setTick] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const key = `${JSON.stringify(deps)}#${tick}`;
  const run = useEffectEvent(fetcher);

  useEffect(() => {
    const controller = new AbortController();
    run(controller.signal)
      .then((data) => setSettled({ key, data, error: null, updatedAt: Date.now() }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setSettled((prev) => ({
          key,
          data: prev?.data,
          error: toApiError(error),
          updatedAt: prev?.updatedAt ?? null,
        }));
      });
    return () => controller.abort();
  }, [key]);

  const isCurrent = settled?.key === key;
  let status: QueryStatus;
  if (!isCurrent) status = settled?.data !== undefined ? 'refreshing' : 'loading';
  else status = settled.error ? 'error' : 'success';

  return {
    data: settled?.data,
    error: isCurrent ? settled.error : null,
    status,
    updatedAt: settled?.updatedAt ?? null,
    refetch: () => setTick((n) => n + 1),
  };
}
