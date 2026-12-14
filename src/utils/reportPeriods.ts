export type ReportPeriod = 'monthly' | 'annual';

export interface DateRangeFilters {
  start_date: string;
  end_date: string;
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** "2026-03" → first and last day of that month. */
export function monthRange(month: string): DateRangeFilters | null {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return null;
  const year = Number(match[1]);
  const m = Number(match[2]);
  if (m < 1 || m > 12) return null;
  const lastDay = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return { start_date: `${year}-${pad(m)}-01`, end_date: `${year}-${pad(m)}-${pad(lastDay)}` };
}

export function yearRange(year: number): DateRangeFilters | null {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return null;
  return { start_date: `${year}-01-01`, end_date: `${year}-12-31` };
}

/** Current month as YYYY-MM in Africa/Juba. */
export function currentMonth(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Juba', year: 'numeric', month: '2-digit' })
    .format(new Date())
    .slice(0, 7);
}
