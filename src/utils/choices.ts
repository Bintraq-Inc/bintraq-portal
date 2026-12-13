/**
 * Typed choice lists. The API has no options endpoint and the model fields have no `choices`,
 * so these mirror SECTOR_CHOICES (models.py) and the USSD flow (ussd_app/views.py), the only
 * source of pickup days and time slots. Send these strings exactly: the backend stores any value.
 * Stored values outside these lists (e.g. admin edits) are still displayed via withCurrent().
 */
export const SECTORS: readonly string[] = [
  'Residential',
  'Commercial',
  'Industry',
  'Construction & Demolition',
  'Healthcare',
  'Agriculture',
];

/** USSD offers no Saturday. Do not extend to a full week unless the backend changes. */
export const WEEKDAYS: readonly string[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sunday'];

export const PICKUP_TIME_SLOTS: readonly string[] = [
  '8:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 2:00 PM',
  '2:00 PM - 4:00 PM',
  '4:00 PM - 6:00 PM',
];

export const SUBSCRIPTION_PLANS: readonly string[] = ['Weekly', 'Monthly'];

/** Options for a select, keeping the record's current value even if it is not in the list. */
export function withCurrent(options: readonly string[], current: string): { value: string; label: string }[] {
  const all = current && !options.includes(current) ? [current, ...options] : [...options];
  return all.map((v) => ({ value: v, label: v }));
}
