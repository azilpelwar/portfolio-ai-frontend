export interface LastSync {
  status: string;
  finishedAt: string | null;
}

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
  /** YYYY-MM-DD. Null when no priced holdings exist. */
  pricesAsOf?: string | null;
  pricesAsOfByMarket?: Record<string, string | null>;
  stalePriceCount?: number;
  /** YYYY-MM-DD */
  fxAsOf?: string | null;
  /** YYYY-MM-DD */
  lastSnapshotDate?: string | null;
  lastSync?: LastSync | null;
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
export interface PerformanceByCurrency {
  currency: string;
  pnl: number;
  invested: number;
  value?: number;
  dayChange?: number;
  holdingsCount?: number;
}

export interface Performance {
  winners?: PerformanceRow[];
  losers?: PerformanceRow[];
  byCurrency?: PerformanceByCurrency[];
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

export type HistoryRange = '1M' | '3M' | '6M' | '1Y';

export interface NetWorthHistoryPoint {
  /** YYYY-MM-DD */
  date: string;
  value: number;
  estimated: boolean;
}

/** Server-converted net-worth history. Values already use each day's FX rate. */
export interface NetWorthHistory {
  currency: string;
  range: HistoryRange;
  points: NetWorthHistoryPoint[];
  firstActualDate: string | null;
  method: string;
}
