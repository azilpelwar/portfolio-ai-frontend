/**
 * Convert mixed-currency portfolio totals into a single display currency.
 * Backend summary sums native amounts (USD+CAD+INR) without FX; allocation.byCurrency
 * is the accurate breakdown.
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

export function convertMixedCurrencyTotals({
  summary,
  allocation,
  displayCurrency,
  convertAmount,
}: {
  summary?: AnalyticsSummary;
  allocation?: Allocation;
  displayCurrency: string;
  convertAmount: ConvertAmount;
}): {
  totalValue: number;
  totalInvested: number;
  totalPnl: number;
  conversionRatio?: number;
} {
  if (!summary) {
    return { totalValue: 0, totalPnl: 0, totalInvested: 0 };
  }

  const byCurrency = allocation?.byCurrency;
  if (byCurrency && byCurrency.length > 0) {
    const totalValue = byCurrency.reduce(
      (sum, item) => sum + convertAmount(item.value || 0, item.currency, displayCurrency),
      0
    );
    const nativeTotal = byCurrency.reduce(
      (sum, item) => sum + (item.value || 0),
      0
    );
    const conversionRatio = nativeTotal > 0 ? totalValue / nativeTotal : 1;

    return {
      totalValue,
      totalInvested: (summary.totalInvested || 0) * conversionRatio,
      totalPnl: (summary.totalPnl || 0) * conversionRatio,
      conversionRatio,
    };
  }

  return {
    totalValue: convertAmount(summary.totalValue || 0, 'USD', displayCurrency),
    totalPnl: convertAmount(summary.totalPnl || 0, 'USD', displayCurrency),
    totalInvested: convertAmount(summary.totalInvested || 0, 'USD', displayCurrency),
    conversionRatio: 1,
  };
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
