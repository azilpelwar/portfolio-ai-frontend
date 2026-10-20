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

function formatCompactUnit(
  abs: number,
  unit: number,
  suffix: string,
  fractionDigits: number,
): string {
  const scaled = abs / unit;
  const factor = 10 ** fractionDigits;
  const rounded = Math.round(scaled * factor) / factor;
  // Default (1 digit): drop trailing .0 so ₹1L / ₹1Cr stay compact (Lead: no
  // decimal on round crore). Extra digits (distinct axis ticks): keep precision
  // but still strip trailing zeros.
  let text: string;
  if (fractionDigits <= 1) {
    text =
      Number.isInteger(rounded) || Math.abs(rounded - Math.round(rounded)) < 1e-9
        ? String(Math.round(rounded))
        : rounded.toFixed(1).replace(/\.0$/, '');
  } else {
    text = rounded.toFixed(fractionDigits).replace(/\.?0+$/, '');
  }
  return `₹${text}${suffix}`;
}

/**
 * D6: below ₹1L → whole rupees with en-IN grouping; from ₹1L → L/Cr.
 * `fractionDigits` defaults to 1 (existing axis behaviour). Higher values are
 * used by distinct-tick formatting when adjacent labels would collide.
 * Negatives use U+2212. Non-finite → empty string.
 */
export function formatIndianCompact(
  value: number,
  fractionDigits = 1,
): string {
  if (!Number.isFinite(value)) {
    return '';
  }

  const digits = Math.max(0, Math.min(4, Math.floor(fractionDigits)));
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);

  if (abs < LAKH) {
    return `${sign}₹${formatWholeRupees(abs)}`;
  }

  if (abs < CRORE) {
    // Promote once the rounded Lakh label would hit 100L (e.g. ₹99.95L → ₹1Cr).
    // Higher fractionDigits can keep the value in L (₹99.95L) so adjacent ticks
    // that both rounded to ₹1Cr at 1 digit can still differ.
    const lakhFactor = 10 ** Math.max(digits, 1);
    const lakhRounded = Math.round((abs / LAKH) * lakhFactor) / lakhFactor;
    if (lakhRounded >= 100) {
      return `${sign}${formatCompactUnit(abs, CRORE, 'Cr', digits)}`;
    }
    return `${sign}${formatCompactUnit(abs, LAKH, 'L', digits)}`;
  }

  return `${sign}${formatCompactUnit(abs, CRORE, 'Cr', digits)}`;
}
