/**
 * Convert mixed-currency portfolio totals into a single display currency.
 * Backend summary sums native amounts (USD+CAD+INR) without FX; allocation.byCurrency
 * is the accurate breakdown.
 */
export function convertMixedCurrencyTotals({
  summary,
  allocation,
  displayCurrency,
  convertAmount,
}) {
  if (!summary) {
    return { totalValue: 0, totalPnl: 0, totalInvested: 0 };
  }

  if (allocation?.byCurrency?.length > 0) {
    const totalValue = allocation.byCurrency.reduce(
      (sum, item) => sum + convertAmount(item.value || 0, item.currency, displayCurrency),
      0
    );
    const nativeTotal = allocation.byCurrency.reduce(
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

function withPercentages(items) {
  const total = items.reduce((sum, item) => sum + (item.value || 0), 0);
  return items.map((item) => ({
    ...item,
    percentage: total > 0 ? ((item.value || 0) / total) * 100 : 0,
  }));
}

/** Convert allocation slices into the display currency and rebuild percentages. */
export function convertAllocationForDisplay(allocation, displayCurrency, convertAmount) {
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

  const scaleMixed = (rows) =>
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

export function convertPerformanceForDisplay(performance, displayCurrency, convertAmount) {
  if (!performance) return performance;

  const convertRow = (row) => ({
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
