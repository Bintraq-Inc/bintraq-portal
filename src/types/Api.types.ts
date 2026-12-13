export interface Page<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ListParams {
  page: number;
  pageSize: number;
  filters: Record<string, string>;
}

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'csrf'
  | 'rate_limited'
  | 'validation'
  | 'not_found'
  | 'server'
  | 'unknown';

export interface ApiErrorShape {
  kind: ApiErrorKind;
  status: number | null;
  message: string;
  fieldErrors: Record<string, string[]>;
}
