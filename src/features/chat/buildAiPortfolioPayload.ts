import type { AiPortfolioPayload } from '@/types/chat';
import type { PortfolioData } from '@/types/portfolio';
import { holdingMetrics } from '@/features/portfolio/holdingMetrics';

/**
 * Transform portfolio data for AI analysis (BUG-04).
 * Uses market currentPrice/currentValue, companyName, and real P&L via holdingMetrics.
 */
export function buildAiPortfolioPayload(
  contextPortfolioData: PortfolioData | null | undefined,
): AiPortfolioPayload {
  if (!contextPortfolioData || !contextPortfolioData.holdings) {
    return {
      totalValue: { USD: 0, CAD: 0, INR: 0 },
      holdings: [],
      performance: {
        dailyChange: { USD: 0, CAD: 0, INR: 0 },
        weeklyChange: { USD: 0, CAD: 0, INR: 0 },
      },
      lastUpdated: new Date().toISOString(),
    };
  }

  const transformedHoldings = contextPortfolioData.holdings.map((holding) => {
    const metrics = holdingMetrics(holding);
    const currentPrice =
      holding.currentPrice ??
      (holding.shares > 0
        ? metrics.currentValue / holding.shares
        : holding.averagePurchasePrice);

    return {
      symbol: holding.symbol,
      shares: holding.shares,
      currentPrice,
      currency: holding.currency,
      value: metrics.currentValue,
      companyName: holding.companyName || holding.name || holding.symbol,
      gainLoss: metrics.gainLoss,
      gainLossPercent: metrics.gainLossPercent,
    };
  });

  return {
    holdings: transformedHoldings,
    totalValue: contextPortfolioData.totalValue,
    performance: contextPortfolioData.performance,
    lastUpdated: contextPortfolioData.lastUpdated,
  };
}
