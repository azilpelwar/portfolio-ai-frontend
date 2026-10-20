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

  it('keeps INR L/Cr rollover at ₹100L → ₹1.0Cr and separates near-Cr ticks', () => {
    const labels = formatDistinctAxisTicks(
      [9_950_000, 9_995_000, 12_000_000],
      'INR',
      'currency',
      true,
    );
    expect(labels[0]).toBe('₹99.5L');
    expect(labels[1]).toBe('₹1.0Cr');
    expect(labels[1]).not.toBe('₹100L');
    expect(labels[2]).toBe('₹1.2Cr');
    expect(labels[0]).not.toBe(labels[1]);
    expect(labels[1]).not.toBe(labels[2]);
  });

  it('does not change percent or non-compact currency labels that already differ', () => {
    expect(
      formatDistinctAxisTicks([12.3, 12.4], 'USD', 'percent', false),
    ).toEqual(['12.3%', '12.4%']);
    expect(
      formatDistinctAxisTicks([100, 200], 'USD', 'currency', false),
    ).toEqual(['$100', '$200']);
  });

  it('blanks a later duplicate when extra precision cannot separate ticks', () => {
    // Identical values can never differ; blank the later label.
    const labels = formatDistinctAxisTicks(
      [1_000_000, 1_000_000],
      'USD',
      'currency',
      false,
    );
    expect(labels[0]).toBe('$1M');
    expect(labels[1]).toBe('');
  });
});
