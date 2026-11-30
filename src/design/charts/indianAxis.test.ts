import { describe, expect, it } from 'vitest';
import { formatIndianCompact } from '@/design/charts/indianAxis';

describe('formatIndianCompact (D6 axis ticks only)', () => {
  it('formats whole rupees below 1L with en-IN grouping', () => {
    expect(formatIndianCompact(0)).toBe('₹0');
    expect(formatIndianCompact(999)).toBe('₹999');
    expect(formatIndianCompact(45000)).toBe('₹45,000');
    expect(formatIndianCompact(99999)).toBe('₹99,999');
  });

  it('switches to L from 1L and drops trailing .0', () => {
    expect(formatIndianCompact(100000)).toBe('₹1L');
    expect(formatIndianCompact(1234567)).toBe('₹12.3L');
  });

  it('rolls ₹100L over to ₹1Cr at the rounding boundary', () => {
    // 99.5L stays in Lakh; 99.95L rounds to 100L → promote to ₹1Cr (no .0).
    expect(formatIndianCompact(9_950_000)).toBe('₹99.5L');
    expect(formatIndianCompact(9_995_000)).toBe('₹1Cr');
    expect(formatIndianCompact(9_995_000)).not.toBe('₹100L');
  });

  it('formats the ₹99.95L / ₹1Cr pair at base and raised precision', () => {
    expect(formatIndianCompact(9_995_000)).toBe('₹1Cr');
    expect(formatIndianCompact(10_000_000)).toBe('₹1Cr');
    // Extra digits keep 99.95L in Lakh so adjacent ticks can differ.
    expect(formatIndianCompact(9_995_000, 2)).toBe('₹99.95L');
    expect(formatIndianCompact(10_000_000, 2)).toBe('₹1Cr');
  });

  it('switches to Cr from 1Cr', () => {
    expect(formatIndianCompact(10000000)).toBe('₹1Cr');
    expect(formatIndianCompact(98355000)).toBe('₹9.8Cr');
  });

  it('uses U+2212 for negatives', () => {
    expect(formatIndianCompact(-45000)).toBe('−₹45,000');
    expect(formatIndianCompact(-1234567)).toBe('−₹12.3L');
    expect(formatIndianCompact(-10000000)).toBe('−₹1Cr');
  });

  it('returns empty for non-finite', () => {
    expect(formatIndianCompact(Number.NaN)).toBe('');
    expect(formatIndianCompact(Number.POSITIVE_INFINITY)).toBe('');
  });
});
