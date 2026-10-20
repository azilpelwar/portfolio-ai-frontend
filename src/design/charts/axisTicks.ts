/**
 * Compact axis tick labels that stay distinct for adjacent ticks.
 * Raises fraction digits just enough to separate neighbors; if labels still
 * collide at the max precision, later duplicate labels are blanked.
 */

import { formatIndianCompact } from '@/design/charts/indianAxis';

const MAX_FRACTION_DIGITS = 4;

export type AxisValueFormat = 'currency' | 'percent' | 'number';

function formatExactMoney(value: number, currency: string): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      notation: 'standard',
    }).format(value);
  } catch {
    return value.toFixed(2);
  }
}

function formatAxisMoney(
  value: number,
  currency: string,
  fractionDigits: number,
): string {
  const abs = Math.abs(value);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: abs >= 10000 ? 'compact' : 'standard',
      maximumFractionDigits: fractionDigits,
      minimumFractionDigits: 0,
    }).format(value);
  } catch {
    return value.toFixed(fractionDigits);
  }
}

function baseFractionDigits(
  value: number,
  valueFormat: AxisValueFormat,
  indianAxis: boolean,
  currency: string,
): number {
  if (valueFormat === 'percent') {
    return 1;
  }
  if (valueFormat === 'number') {
    return 4;
  }
  if (indianAxis && currency === 'INR') {
    return 1;
  }
  return Math.abs(value) >= 1000 ? 0 : 2;
}

function formatAtDigits(
  value: number,
  currency: string,
  valueFormat: AxisValueFormat,
  indianAxis: boolean,
  fractionDigits: number,
): string {
  if (valueFormat === 'percent') {
    return `${value.toFixed(fractionDigits)}%`;
  }
  if (valueFormat === 'number') {
    return value.toFixed(fractionDigits);
  }
  if (indianAxis && currency === 'INR') {
    return formatIndianCompact(value, fractionDigits);
  }
  return formatAxisMoney(value, currency, fractionDigits);
}

function adjacentLabelsCollide(labels: string[]): boolean {
  for (let i = 1; i < labels.length; i += 1) {
    const prev = labels[i - 1];
    const curr = labels[i];
    if (prev !== '' && curr !== '' && prev === curr) {
      return true;
    }
  }
  return false;
}

function blankAdjacentDuplicates(labels: string[]): string[] {
  const result = [...labels];
  for (let i = 1; i < result.length; i += 1) {
    if (result[i] !== '' && result[i] === result[i - 1]) {
      result[i] = '';
    }
  }
  return result;
}

/**
 * Format a list of axis tick values so adjacent labels differ when possible.
 * Uses the smallest shared extra precision that separates collisions; if they
 * still match at {@link MAX_FRACTION_DIGITS}, blanks the later duplicate.
 */
export function formatDistinctAxisTicks(
  values: number[],
  currency: string,
  valueFormat: AxisValueFormat,
  indianAxis: boolean,
): string[] {
  if (values.length === 0) {
    return [];
  }

  const bases = values.map((value) =>
    baseFractionDigits(value, valueFormat, indianAxis, currency),
  );
  const startDigits = Math.max(0, ...bases);

  for (let digits = startDigits; digits <= MAX_FRACTION_DIGITS; digits += 1) {
    const labels = values.map((value) =>
      formatAtDigits(value, currency, valueFormat, indianAxis, digits),
    );
    if (!adjacentLabelsCollide(labels)) {
      return labels;
    }
  }

  const fallback = values.map((value) =>
    formatAtDigits(
      value,
      currency,
      valueFormat,
      indianAxis,
      MAX_FRACTION_DIGITS,
    ),
  );
  return blankAdjacentDuplicates(fallback);
}

export function formatExactAxisValue(
  value: number,
  currency: string,
  valueFormat: AxisValueFormat,
): string {
  if (valueFormat === 'percent') {
    return `${value.toFixed(2)}%`;
  }
  if (valueFormat === 'number') {
    return value.toFixed(4);
  }
  return formatExactMoney(value, currency);
}
