import type { ListParams, Page } from '@/types/Api.types';

/** Total number of records matching the filters, read from a one-row page. */
export async function countOf(
  service: { list: (params: ListParams, signal?: AbortSignal) => Promise<Page<unknown>> },
  filters: Record<string, string>,
  signal?: AbortSignal,
): Promise<number> {
  return (await service.list({ page: 1, pageSize: 1, filters }, signal)).count;
}
