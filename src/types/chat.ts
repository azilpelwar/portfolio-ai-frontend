import type { CurrencyAmounts } from '@/types/currency';
import type { PortfolioPerformance } from '@/types/portfolio';

export interface ChatMessage {
  id: number;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}
export interface AiHolding {
  symbol: string;
  shares: number;
  /** Market price (BUG-04); derived from currentValue/shares when missing. */
  currentPrice: number;
  currency: string;
  /** Market value via holdingMetrics (BUG-04). */
  value: number;
  companyName: string;
  gainLoss: number;
  gainLossPercent: number;
}
export interface AiPortfolioPayload {
  holdings: AiHolding[];
  totalValue: CurrencyAmounts;
  performance: PortfolioPerformance;
  lastUpdated: string;
}
export interface AnalyzeRequest {
  userQuery: string;
  portfolioData: AiPortfolioPayload;
}
export interface AnalyzeResponse {
  response?: string;
  error?: string;
}
