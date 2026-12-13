import { useCallback, useRef, useState } from 'react';

import { toApiError } from '@/services/apiClient';
import type { ApiError } from '@/services/apiClient';

export interface MutationState<A extends unknown[], R> {
  run: (...args: A) => Promise<R | undefined>;
  isPending: boolean;
  error: ApiError | null;
  reset: () => void;
}

/** Runs one mutation at a time; duplicate calls while pending are ignored. */
export function useMutation<A extends unknown[], R>(action: (...args: A) => Promise<R>): MutationState<A, R> {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const pending = useRef(false);

  const run = useCallback(
    async (...args: A) => {
      if (pending.current) return undefined;
      pending.current = true;
      setIsPending(true);
      setError(null);
      try {
        return await action(...args);
      } catch (e) {
        setError(toApiError(e));
        return undefined;
      } finally {
        pending.current = false;
        setIsPending(false);
      }
    },
    [action],
  );

  const reset = useCallback(() => setError(null), []);
  return { run, isPending, error, reset };
}
