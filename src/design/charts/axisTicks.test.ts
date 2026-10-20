import { describe, expect, it } from 'vitest';
import { formatDistinctAxisTicks } from '@/design/charts/axisTicks';

describe('formatDistinctAxisTicks', () => {
  it('raises compact precision so adjacent USD million ticks differ', () => {
    // Default compact (0 fraction digits) collapses these to $1M three times.
    const labels = formatDistinctAxisTicks(
      [1_000_000, 1_200_000, 1_400_000],
      'USD',
      'currency',
      false,
    );
    expect(labels).toEqual(['$1M', '$1.2M', '$1.4M']);
    expect(new Set(labels).size).toBe(3);
  });

  it('keeps INR L/Cr rollover and separates ₹99.95L from ₹1Cr', () => {
    expect(
      formatDistinctAxisTicks(
        [9_950_000, 9_995_000, 12_000_000],
        'INR',
        'currency',
        true,
      ),
    ).toEqual(['₹99.5L', '₹1Cr', '₹1.2Cr']);

    // At 1 digit both round to ₹1Cr; extra precision keeps the first in L.
    expect(
      formatDistinctAxisTicks(
        [9_995_000, 10_000_000],
        'INR',
        'currency',
        true,
      ),
    ).toEqual(['₹99.95L', '₹1Cr']);
  });

  it('keeps the legacy per-tick currency format when labels already differ', () => {
    expect(
      formatDistinctAxisTicks([100, 200], 'USD', 'currency', false),
    ).toEqual(['$100.00', '$200.00']);
    expect(
      formatDistinctAxisTicks([0, 0.5, 1, 1.5], 'USD', 'currency', false),
    ).toEqual(['$0.00', '$0.50', '$1.00', '$1.50']);
    expect(
      formatDistinctAxisTicks([12.3, 12.4], 'USD', 'percent', false),
    ).toEqual(['12.3%', '12.4%']);
  });

  it('blanks a later duplicate without padding percent trailing zeros', () => {
    const currency = formatDistinctAxisTicks(
      [1_000_000, 1_000_000],
      'USD',
      'currency',
      false,
    );
    expect(currency[0]).toBe('$1M');
    expect(currency[1]).toBe('');

    const percent = formatDistinctAxisTicks(
      [12.3, 12.3, 12.4],
      'USD',
      'percent',
      false,
    );
    expect(percent).toEqual(['12.3%', '', '12.4%']);
    expect(percent.join('')).not.toMatch(/0{2,}%/);
  });
});
