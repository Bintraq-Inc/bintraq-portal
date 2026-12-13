const PAGE_SIZE_KEY = 'bintraq-page-size';

export const PAGE_SIZE_OPTIONS: readonly number[] = [10, 25, 50];
export const DEFAULT_PAGE_SIZE = 10;

/** Rows per page, a browser-local display preference (not stored on the server). */
export function getPageSize(): number {
  const value = Number(localStorage.getItem(PAGE_SIZE_KEY));
  return PAGE_SIZE_OPTIONS.includes(value) ? value : DEFAULT_PAGE_SIZE;
}

export function setPageSize(value: number): void {
  localStorage.setItem(PAGE_SIZE_KEY, String(value));
}

export function resetPreferences(): void {
  localStorage.removeItem(PAGE_SIZE_KEY);
}
