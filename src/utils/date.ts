export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Format a YYYY-MM-DD (or ISO timestamp) with `toLocaleDateString`, on that
 * calendar day. Parsing the date parts avoids the UTC-midnight shift.
 */
export function formatDisplayDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const year = match?.[1];
  const month = match?.[2];
  const day = match?.[3];
  if (year == null || month == null || day == null) return value;
  return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString();
}
