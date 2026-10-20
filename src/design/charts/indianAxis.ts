/**
 * Compact INR axis labels (L/Cr) for chat TimeSeriesChart when indianAxis is on.
 * Pure maths — no Intl compact notation (which would show ₹ as M).
 */

const LAKH = 100_000;
const CRORE = 10_000_000;

function formatWholeRupees(abs: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(abs);
}

function formatCompactUnit(abs: number, unit: number, suffix: string): string {
  const scaled = abs / unit;
  const rounded = Math.round(scaled * 10) / 10;
  const text =
    Number.isInteger(rounded) || Math.abs(rounded - Math.round(rounded)) < 1e-9
      ? String(Math.round(rounded))
      : rounded.toFixed(1).replace(/\.0$/, '');
  return `₹${text}${suffix}`;
}

/**
 * D6: below ₹1L → whole rupees with en-IN grouping; from ₹1L → L/Cr with ≤1 decimal.
 * Negatives use U+2212. Non-finite → empty string.
 */
export function formatIndianCompact(value: number): string {
  if (!Number.isFinite(value)) {
    return '';
  }

  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);

  if (abs < LAKH) {
    return `${sign}₹${formatWholeRupees(abs)}`;
  }

  if (abs < CRORE) {
    // Promote once the rounded Lakh label would hit 100L (e.g. ₹99.95L → ₹1.0Cr).
    const lakhRounded = Math.round((abs / LAKH) * 10) / 10;
    if (lakhRounded >= 100) {
      return `${sign}${formatCompactUnit(abs, CRORE, 'Cr')}`;
    }
    return `${sign}${formatCompactUnit(abs, LAKH, 'L')}`;
  }

  return `${sign}${formatCompactUnit(abs, CRORE, 'Cr')}`;
}
