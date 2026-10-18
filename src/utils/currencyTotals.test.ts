import { describe, expect, it } from 'vitest';
import type { ExchangeRates } from '@/types/currency';
import { convertMixedCurrencyTotals } from '@/utils/currencyTotals';
import { convertCurrency } from '@/utils/fx';

const rates: ExchangeRates = { USD: 1, CAD: 1.35, INR: 83 };

const convertAmount = (amount: number, from: string, to: string) =>
  convertCurrency(amount, from, to, rates);

describe('convertMixedCurrencyTotals', () => {
  it('converts an INR gain and a USD loss separately', () => {
    const result = convertMixedCurrencyTotals({
      summary: {
        totalValue: 9300,
        totalInvested: 5650,
        totalPnl: 3650,
        dayChange: 73,
      },
      allocation: {
        byCurrency: [
          { currency: 'INR', value: 8300 },
          { currency: 'USD', value: 1000 },
        ],
      },
      performance: {
        byCurrency: [
          { currency: 'INR', value: 8300, invested: 4150, pnl: 4150, dayChange: 83 },
          { currency: 'USD', value: 1000, invested: 1500, pnl: -500, dayChange: -10 },
        ],
      },
      displayCurrency: 'USD',
      convertAmount,
    });

    expect(result.totalValue).toBeCloseTo(1100, 5);
    expect(result.totalInvested).toBeCloseTo(1550, 5);
    expect(result.totalPnl).toBeCloseTo(-450, 5);
    expect(result.dayChange).toBeCloseTo(-9, 5);
    expect(result.returnPercentage).toBeCloseTo((-450 / 1550) * 100, 5);
    expect(result.dayChangePercentage).toBeCloseTo((-9 / 1109) * 100, 5);
    expect(result.conversionRatio).toBeUndefined();
  });

  it('converts a single currency into the display currency', () => {
    const result = convertMixedCurrencyTotals({
      summary: { totalValue: 270, totalInvested: 135, totalPnl: 135, dayChange: 27 },
      performance: {
        byCurrency: [{ currency: 'CAD', value: 270, invested: 135, pnl: 135, dayChange: 27 }],
      },
      displayCurrency: 'USD',
      convertAmount,
    });

    expect(result.totalValue).toBeCloseTo(200, 5);
    expect(result.totalInvested).toBeCloseTo(100, 5);
    expect(result.totalPnl).toBeCloseTo(100, 5);
    expect(result.dayChange).toBeCloseTo(20, 5);
    expect(result.returnPercentage).toBeCloseTo(100, 5);
    expect(result.dayChangePercentage).toBeCloseTo((20 / 180) * 100, 5);
  });

  it('returns zeros for an empty input', () => {
    expect(
      convertMixedCurrencyTotals({
        displayCurrency: 'USD',
        convertAmount,
      }),
    ).toEqual({
      totalValue: 0,
      totalInvested: 0,
      totalPnl: 0,
      dayChange: 0,
      returnPercentage: 0,
      dayChangePercentage: 0,
    });
  });

  it('returns 0 percentages when the denominators are 0', () => {
    const result = convertMixedCurrencyTotals({
      performance: {
        byCurrency: [{ currency: 'USD', value: 50, invested: 0, pnl: 50, dayChange: 50 }],
      },
      displayCurrency: 'USD',
      convertAmount,
    });

    expect(result.totalValue).toBe(50);
    expect(result.totalPnl).toBe(50);
    expect(result.returnPercentage).toBe(0);
    expect(result.dayChangePercentage).toBe(0);
  });

  it('keeps the value-ratio fallback when per-currency performance is missing', () => {
    const result = convertMixedCurrencyTotals({
      summary: {
        totalValue: 9300,
        totalInvested: 5650,
        totalPnl: 3650,
        dayChange: 73,
      },
      allocation: {
        byCurrency: [
          { currency: 'INR', value: 8300 },
          { currency: 'USD', value: 1000 },
        ],
      },
      displayCurrency: 'USD',
      convertAmount,
    });

    const ratio = 1100 / 9300;
    expect(result.totalValue).toBeCloseTo(1100, 5);
    expect(result.totalInvested).toBeCloseTo(5650 * ratio, 5);
    expect(result.totalPnl).toBeCloseTo(3650 * ratio, 5);
    expect(result.dayChange).toBeCloseTo(73 * ratio, 5);
    expect(result.conversionRatio).toBeCloseTo(ratio, 5);
  });
});
