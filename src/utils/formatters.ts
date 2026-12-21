export const JUBA_TIME_ZONE = 'Africa/Juba';

const partsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: JUBA_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function juba(iso: string): Record<string, string> | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const out: Record<string, string> = {};
  for (const part of partsFormatter.formatToParts(date)) out[part.type] = part.value;
  return out;
}

/** Date in Africa/Juba as YYYY-MM-DD. */
export function formatJubaDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const p = juba(iso);
  return p ? `${p.year}-${p.month}-${p.day}` : '—';
}

/** Date-time in Africa/Juba as YYYY-MM-DD HH:mm. */
export function formatJubaDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const p = juba(iso);
  return p ? `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}` : '—';
}

/** Time in Africa/Juba as HH:mm. */
export function formatJubaTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const p = juba(iso);
  return p ? `${p.hour}:${p.minute}` : '—';
}

/** Formats a number with the currency code supplied by the API; never assumes a currency. */
export function formatAmount(value: string | number | null | undefined, currency?: string | null): string {
  const plain = formatLegacyAmount(value);
  return currency && plain !== '—' ? `${currency} ${plain}` : plain;
}

/**
 * shown until the backend supplies an explicit, confirmed currency.
 */
export function formatLegacyAmount(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  return Number.isFinite(n) ? new Intl.NumberFormat('en-US').format(n) : String(value);
}

/** Formats a +211 number as +211 XXX XXX XXX; any other number is returned unchanged. */
export function formatPhone(value: string | null | undefined): string {
  if (!value) return '—';
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('211')) {
    return `+211 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  return value;
}

/** Returns the number with separators removed, or null unless it matches the API rule (7–15 digits, optional +). */
export function normalizePhone(value: string): string | null {
  const cleaned = value.replace(/[\s()-]/g, '');
  return /^\+?\d{7,15}$/.test(cleaned) ? cleaned : null;
}

/** One or two initials for an avatar, e.g. "Achol Deng" → "AD". */
export function initials(name: string | undefined): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase() || '?';
}
