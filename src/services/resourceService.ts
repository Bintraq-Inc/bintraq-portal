import { apiRequest } from '@/services/apiClient';
import type { ListParams, Page } from '@/types/Api.types';

export interface ResourceService<T extends { id: number }> {
  list(params: ListParams, signal?: AbortSignal): Promise<Page<T>>;
  get(id: number, signal?: AbortSignal): Promise<T>;
  update(id: number, patch: Partial<T>): Promise<T>;
  remove(id: number): Promise<void>;
  /** Present only for resources with a documented report endpoint. */
  exportCsv?(filters: Record<string, string>): Promise<Blob>;
}

interface ResourceConfig {
  /** Collection path under the API base, e.g. /waste-pickups. */
  path: string;
  /** Report path, e.g. /reports/waste-pickups/. */
  reportPath?: string;
}

export function createResourceService<T extends { id: number }>(config: ResourceConfig): ResourceService<T> {
  const service: ResourceService<T> = {
    list: ({ page, pageSize, filters }, signal) =>
      apiRequest<Page<T>>(`${config.path}/`, { query: { ...filters, page, page_size: pageSize }, signal }),

    get: (id, signal) => apiRequest<T>(`${config.path}/${id}/`, { signal }),

    update: (id, patch) => apiRequest<T>(`${config.path}/${id}/`, { method: 'PATCH', body: patch }),

    remove: async (id) => {
      await apiRequest<void>(`${config.path}/${id}/`, { method: 'DELETE' });
    },
  };

  const reportPath = config.reportPath;
  if (reportPath) {
    service.exportCsv = (filters) =>
      apiRequest<Blob>(reportPath, { query: { ...filters, format: 'csv' }, responseType: 'blob' });
  }

  return service;
}
