export interface AnalyticsSummary {
  totalValue?: number;
  totalInvested?: number;
  totalPnl?: number;
  returnPercentage?: number;
  dayChange?: number;
  dayChangePercentage?: number;
  holdingsCount?: number;
  currenciesCount?: number;
  brokersCount?: number;
}
export interface CurrencySlice {
  currency: string;
  value: number;
  percentage?: number;
}
export interface BrokerSlice {
  broker: string;
  value: number;
  percentage?: number;
}
export interface AccountTypeSlice {
  type: string;
  value: number;
  percentage?: number;
}
export interface TopHolding {
  symbol: string;
  companyName?: string;
  value: number;
  pnl?: number;
  currency?: string;
  percentage?: number;
}
export interface Allocation {
  byCurrency?: CurrencySlice[];
  byBroker?: BrokerSlice[];
  byAccountType?: AccountTypeSlice[];
  topHoldings?: TopHolding[];
}
export interface PerformanceRow {
  symbol: string;
  companyName?: string;
  pnl: number;
  pnlPercentage?: number;
  currentValue?: number;
  currency?: string;
}
export interface Performance {
  winners?: PerformanceRow[];
  losers?: PerformanceRow[];
  byCurrency?: { currency: string; pnl: number; invested: number }[];
}
export interface AnalyticsBundle {
  allocation: Allocation;
  performance: Performance;
  summary: AnalyticsSummary;
}
export type AnalyticsAction = 'allocation' | 'performance' | 'summary';
export interface NetWorthPoint {
  time: string;
  value: number;
} // 'YYYY-MM-DD'
