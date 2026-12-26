import type { ApiErrorKind, ApiErrorShape } from '@/types/Api.types';

export class ApiError extends Error implements ApiErrorShape {
  kind: ApiErrorKind;
  status: number | null;
  fieldErrors: Record<string, string[]>;

  constructor(
    kind: ApiErrorKind,
    message: string,
    status: number | null = null,
    fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  return new ApiError('unknown', 'Something went wrong. Please try again.');
}

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/+$/, '');
export const API_BASE_URL = BASE_URL;
const TIMEOUT_MS = 15000;

let unauthorizedHandler: (() => void) | null = null;

/** Registered by the auth provider so any 401 ends the session consistently. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  signal?: AbortSignal;
  responseType?: 'json' | 'blob';
}

/** Kept in memory only: the csrftoken cookie belongs to the API host, which may not be this one. */
let csrfToken: string | null = null;

/** Fetches a new CSRF token. Needed again after login, which invalidates the previous token. */
export async function refreshCsrfToken(signal?: AbortSignal): Promise<void> {
  csrfToken = null;
  const body = await send<{ csrfToken?: string }>('/auth/csrf/', { signal });
  if (!body?.csrfToken) throw new ApiError('unknown', 'The server did not send a security token. Please try again.');
  csrfToken = body.csrfToken;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const qs = params.toString();
  return `${BASE_URL}${path}${qs ? `?${qs}` : ''}`;
}

async function parseError(response: Response): Promise<ApiError> {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  const fieldErrors: Record<string, string[]> = {};
  let detail: string | null = null;
  if (payload && typeof payload === 'object') {
    for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
      const messages = Array.isArray(value) ? value.map(String) : typeof value === 'string' ? [value] : [];
      if (key === 'detail' && messages[0]) detail = messages[0];
      else if (messages.length) fieldErrors[key] = messages;
    }
  }
  const status = response.status;
  if (status === 401) return new ApiError('unauthorized', 'Your session has expired. Sign in again.', status);
  if (status === 403) {
    const csrfBody = payload as { code?: unknown; detail?: unknown } | null;
    if (csrfBody?.code === 'csrf_failed' || String(csrfBody?.detail ?? '').startsWith('CSRF Failed')) {
      return new ApiError('csrf', 'Your security token expired. Please retry.', status);
    }
    return new ApiError('forbidden', detail ?? 'You do not have permission to do this.', status);
  }
  if (status === 404) return new ApiError('not_found', 'This record could not be found.', status);
  if (status === 429) {
    return new ApiError('rate_limited', 'Too many requests. Wait a moment and try again.', status);
  }
  if (status === 400 || status === 409 || status === 422) {
    const nonField = fieldErrors.non_field_errors?.[0];
    return new ApiError(
      'validation',
      detail ?? nonField ?? 'Some values were not accepted. Check the highlighted fields.',
      status,
      fieldErrors,
    );
  }
  if (status >= 500) return new ApiError('server', 'The server could not complete the request.', status);
  return new ApiError('unknown', 'The request failed.', status);
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (options.method && options.method !== 'GET' && !csrfToken) await refreshCsrfToken(options.signal);
  try {
    return await send<T>(path, options);
  } catch (error) {
    if (!(error instanceof ApiError) || error.kind !== 'csrf') throw error;
    // The token was rotated (e.g. a login in another tab): fetch a new one and retry once.
    await refreshCsrfToken(options.signal);
    try {
      return await send<T>(path, options);
    } catch (retryError) {
      if (retryError instanceof ApiError && retryError.kind === 'csrf') {
        throw new ApiError('forbidden', 'The request was rejected for security reasons. Reload and try again.', 403);
      }
      throw retryError;
    }
  }
}

async function send<T>(path: string, options: RequestOptions): Promise<T> {
  const { method = 'GET', query, body, signal, responseType = 'json' } = options;
  const controller = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);

  const headers: Record<string, string> = { Accept: responseType === 'json' ? 'application/json' : '*/*' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRFToken'] = csrfToken;

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = await parseError(response);
      if (error.kind === 'unauthorized') unauthorizedHandler?.();
      throw error;
    }
    if (response.status === 204) return undefined as T;
    return (responseType === 'blob' ? await response.blob() : await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (signal?.aborted) throw error;
    if (timedOut) throw new ApiError('timeout', 'The request took too long. Check your connection and retry.');
    throw new ApiError('network', 'Could not reach the server. Check your connection and retry.');
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
