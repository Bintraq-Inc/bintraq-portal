import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface UrlFilters {
  filters: Record<string, string>;
  page: number;
  setFilters: (next: Record<string, string>) => void;
  setPage: (page: number) => void;
  clear: () => void;
}

/** Filters and page live in the URL query string so views can be shared and refreshed. */
export function useUrlFilters(keys: string[]): UrlFilters {
  const [params, setParams] = useSearchParams();
  const keyList = keys.join('|');

  const filters = useMemo(() => {
    const out: Record<string, string> = {};
    for (const key of keyList.split('|').filter(Boolean)) {
      const raw = params.get(key);
      // The API matches phone numbers exactly as stored, without separators.
      const value = key === 'phone' ? raw?.replace(/[\s()-]/g, '') : raw;
      if (value) out[key] = value;
    }
    return out;
  }, [params, keyList]);

  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const setFilters = useCallback(
    (next: Record<string, string>) => {
      const search = new URLSearchParams();
      for (const [key, value] of Object.entries(next)) if (value.trim()) search.set(key, value.trim());
      setParams(search);
    },
    [setParams],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      const search = new URLSearchParams(params);
      if (nextPage <= 1) search.delete('page');
      else search.set('page', String(nextPage));
      setParams(search);
    },
    [params, setParams],
  );

  const clear = useCallback(() => setParams(new URLSearchParams()), [setParams]);

  return { filters, page, setFilters, setPage, clear };
}
