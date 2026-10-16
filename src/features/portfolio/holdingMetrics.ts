import type { Holding } from '@/types/portfolio';

export interface HoldingMetrics {
  currentValue: number;
  totalCost: number;
  gainLoss: number;
  gainLossPercent: number;
}

/**
 * Market-value / P&L metrics using HoldingsTable fallbacks
 * (currentValue || shares*avg, totalInvested || shares*avg).
 * Used by HoldingsTable and buildAiPortfolioPayload (BUG-04).
 */
export function holdingMetrics(h: Holding): HoldingMetrics {
  const currentValue = h.currentValue || h.shares * h.averagePurchasePrice;
  const totalCost = h.totalInvested || h.shares * h.averagePurchasePrice;
  const gainLoss = currentValue - totalCost;
  const gainLossPercent = totalCost > 0 ? (gainLoss / totalCost) * 100 : 0;
  return { currentValue, totalCost, gainLoss, gainLossPercent };
}
