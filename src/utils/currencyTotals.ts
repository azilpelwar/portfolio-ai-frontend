/**
 * Convert mixed-currency portfolio totals into one display currency.
 * performance.byCurrency converts value, invested, P&L, and day change per
 * currency. Without that breakdown, invested and P&L keep the value-ratio fallback.
 */

import type { Allocation, AnalyticsSummary, Performance } from '@/types/analytics';
import type { ConvertAmount, CurrencyAmounts } from '@/types/currency';
import type { Holding } from '@/types/portfolio';

/**
 * Sum holding current values by currency (PortfolioContext totalValue logic).
 */
export function summarizeHoldings(holdings: Holding[]): CurrencyAmounts {
  const totalValue: CurrencyAmounts = { USD: 0, CAD: 0, INR: 0 };
  holdings.forEach((holding) => {
    const currency = holding.currency;
    const currentValue = holding.currentValue || holding.totalInvested;
    totalValue[currency] = (totalValue[currency] || 0) + currentValue;
  });
  return totalValue;
}

export interface ConvertedMixedTotals {
  totalValue: number;
  totalInvested: number;
  totalPnl: number;
  dayChange: number;
  returnPercentage: number;
  dayChangePercentage: number;
  /** Set on the value-ratio fallback. Omitted when each currency is converted on its own. */
  conversionRatio?: number;
}

const EMPTY_TOTALS: ConvertedMixedTotals = {
  totalValue: 0,
  totalInvested: 0,
  totalPnl: 0,
  dayChange: 0,
  returnPercentage: 0,
  dayChangePercentage: 0,
};

function ratioPercent(part: number, whole: number): number {
  if (whole === 0) return 0;
  return (part / whole) * 100;
}

function withReturnPercents(totals: {
  totalValue: number;
  totalInvested: number;
  totalPnl: number;
  dayChange: number;
  conversionRatio?: number;
}): ConvertedMixedTotals {
  return {
    ...totals,
    returnPercentage: ratioPercent(totals.totalPnl, totals.totalInvested),
    dayChangePercentage: ratioPercent(totals.dayChange, totals.totalValue - totals.dayChange),
  };
}

export function convertMixedCurrencyTotals({
  summary,
  allocation,
  performance,
  displayCurrency,
  convertAmount,
}: {
  summary?: AnalyticsSummary;
  allocation?: Allocation;
  performance?: Performance | null;
  displayCurrency: string;
  convertAmount: ConvertAmount;
}): ConvertedMixedTotals {
  const byCurrency = performance?.byCurrency;
  if (byCurrency && byCurrency.length > 0) {
    let totalValue = 0;
    let totalInvested = 0;
    let totalPnl = 0;
    let dayChange = 0;
    for (const item of byCurrency) {
      const currency = item.currency || 'USD';
      totalValue += convertAmount(item.value || 0, currency, displayCurrency);
      totalInvested += convertAmount(item.invested || 0, currency, displayCurrency);
      totalPnl += convertAmount(item.pnl || 0, currency, displayCurrency);
      dayChange += convertAmount(item.dayChange || 0, currency, displayCurrency);
    }
    return withReturnPercents({ totalValue, totalInvested, totalPnl, dayChange });
  }

  if (!summary) {
    return { ...EMPTY_TOTALS };
  }

  const slices = allocation?.byCurrency;
  if (slices && slices.length > 0) {
    const totalValue = slices.reduce(
      (sum, item) => sum + convertAmount(item.value || 0, item.currency, displayCurrency),
      0
    );
    const nativeTotal = slices.reduce((sum, item) => sum + (item.value || 0), 0);
    const conversionRatio = nativeTotal > 0 ? totalValue / nativeTotal : 1;

    return withReturnPercents({
      totalValue,
      totalInvested: (summary.totalInvested || 0) * conversionRatio,
      totalPnl: (summary.totalPnl || 0) * conversionRatio,
      dayChange: (summary.dayChange || 0) * conversionRatio,
      conversionRatio,
    });
  }

  return withReturnPercents({
    totalValue: convertAmount(summary.totalValue || 0, 'USD', displayCurrency),
    totalPnl: convertAmount(summary.totalPnl || 0, 'USD', displayCurrency),
    totalInvested: convertAmount(summary.totalInvested || 0, 'USD', displayCurrency),
    dayChange: convertAmount(summary.dayChange || 0, 'USD', displayCurrency),
    conversionRatio: 1,
  });
}

function withPercentages<T extends { value?: number }>(
  items: T[],
): (T & { percentage: number })[] {
  const total = items.reduce((sum, item) => sum + (item.value || 0), 0);
  return items.map((item) => ({
    ...item,
    percentage: total > 0 ? ((item.value || 0) / total) * 100 : 0,
  }));
}

/** Convert allocation slices into the display currency and rebuild percentages. */
export function convertAllocationForDisplay(
  allocation: Allocation | null | undefined,
  displayCurrency: string,
  convertAmount: ConvertAmount,
): Allocation | null | undefined {
  if (!allocation) return allocation;

  const byCurrency = withPercentages(
    (allocation.byCurrency || []).map((item) => ({
      ...item,
      value: convertAmount(item.value || 0, item.currency || 'USD', displayCurrency),
    }))
  );

  const nativeTotal = (allocation.byCurrency || []).reduce((sum, item) => sum + (item.value || 0), 0);
  const convertedTotal = byCurrency.reduce((sum, item) => sum + item.value, 0);
  const ratio = nativeTotal > 0 ? convertedTotal / nativeTotal : 1;

  const scaleMixed = <T extends { value?: number }>(rows: T[] | undefined) =>
    withPercentages(
      (rows || []).map((item) => ({
        ...item,
        value: (item.value || 0) * ratio,
      }))
    );

  const topHoldings = (allocation.topHoldings || [])
    .map((holding) => ({
      ...holding,
      value: convertAmount(holding.value || 0, holding.currency || 'USD', displayCurrency),
      pnl: convertAmount(holding.pnl || 0, holding.currency || 'USD', displayCurrency),
    }))
    .sort((a, b) => b.value - a.value)
    .map((holding) => ({
      ...holding,
      percentage:
        convertedTotal > 0 ? (holding.value / convertedTotal) * 100 : holding.percentage,
    }));

  return {
    ...allocation,
    byCurrency,
    byBroker: scaleMixed(allocation.byBroker),
    byAccountType: scaleMixed(allocation.byAccountType),
    topHoldings,
  };
}

export function convertPerformanceForDisplay(
  performance: Performance | null | undefined,
  displayCurrency: string,
  convertAmount: ConvertAmount,
): Performance | null | undefined {
  if (!performance) return performance;

  const convertRow = (row: NonNullable<Performance['winners']>[number]) => ({
    ...row,
    pnl: convertAmount(row.pnl || 0, row.currency || 'USD', displayCurrency),
    currentValue: convertAmount(row.currentValue || 0, row.currency || 'USD', displayCurrency),
  });

  const winners = (performance.winners || []).map(convertRow).sort((a, b) => b.pnl - a.pnl);
  const losers = (performance.losers || []).map(convertRow).sort((a, b) => a.pnl - b.pnl);

  return {
    ...performance,
    winners,
    losers,
    byCurrency: (performance.byCurrency || []).map((row) => ({
      ...row,
      pnl: convertAmount(row.pnl || 0, row.currency || 'USD', displayCurrency),
      invested: convertAmount(row.invested || 0, row.currency || 'USD', displayCurrency),
    })),
  };
}
