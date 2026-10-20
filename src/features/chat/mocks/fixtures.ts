import type {
  ActionType,
  ChartPayload,
  PendingActionEvent,
} from '@/features/chat/contract';

/** Fake chart fixtures for mock streams. Numbers are obviously fake. */

export const netWorthChart: ChartPayload = {
  chartId: 'chart-net-worth-mock',
  kind: 'net_worth',
  type: 'line',
  title: 'Net worth (mock)',
  range: '3M',
  rangeOptions: ['1W', '1M', '3M', '6M', '1Y'],
  params: {},
  defaultCurrency: 'USD',
  series: {
    USD: [
      { x: '2026-07-01', y: 100000 },
      { x: '2026-08-01', y: 105000 },
      { x: '2026-09-01', y: 112000 },
      { x: '2026-10-01', y: 118500 },
    ],
    CAD: [
      { x: '2026-07-01', y: 137000 },
      { x: '2026-08-01', y: 143850 },
      { x: '2026-09-01', y: 153440 },
      { x: '2026-10-01', y: 162345 },
    ],
    INR: [
      { x: '2026-07-01', y: 8300000 },
      { x: '2026-08-01', y: 8715000 },
      { x: '2026-09-01', y: 9296000 },
      { x: '2026-10-01', y: 9835500 },
    ],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

export const holdingPriceChart: ChartPayload = {
  chartId: 'chart-holding-price-mock',
  kind: 'holding_price',
  type: 'line',
  title: 'ACME price (mock)',
  range: '1M',
  rangeOptions: ['1W', '1M', '3M', '6M', '1Y'],
  params: { symbol: 'ACME' },
  defaultCurrency: 'USD',
  series: {
    USD: [
      { x: '2026-09-01', y: 42.1 },
      { x: '2026-09-15', y: 44.5 },
      { x: '2026-10-01', y: 43.8 },
    ],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

export const emptySeriesChart: ChartPayload = {
  chartId: 'chart-empty-mock',
  kind: 'net_worth',
  type: 'line',
  title: 'Net worth (empty mock)',
  range: '1Y',
  rangeOptions: ['1W', '1M', '3M', '6M', '1Y'],
  params: {},
  defaultCurrency: 'CAD',
  series: {
    USD: [],
    CAD: [],
    INR: [],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: ['No history available for this range yet.'],
};

export const singlePointChart: ChartPayload = {
  chartId: 'chart-single-point-mock',
  kind: 'holding_value',
  type: 'bar',
  title: 'ACME value (single point mock)',
  range: '1W',
  rangeOptions: ['1W', '1M', '3M', '6M', '1Y'],
  params: { symbol: 'ACME' },
  defaultCurrency: 'USD',
  series: {
    USD: [{ x: '2026-10-01', y: 1234.56 }],
    CAD: [{ x: '2026-10-01', y: 1691.35 }],
    INR: [{ x: '2026-10-01', y: 102468.5 }],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

const TEN_MINUTES_MS = 10 * 60 * 1000;

export function makePendingAction(opts?: {
  actionType?: ActionType | (string & {});
  summary?: string;
  pendingActionId?: string;
  expiresAt?: string;
}): Omit<PendingActionEvent, 'type' | 'seq'> {
  return {
    pendingActionId: opts?.pendingActionId ?? 'pending-action-mock-1',
    actionType: opts?.actionType ?? 'add_to_watchlist',
    summary:
      opts?.summary ?? 'Add ACME to your watchlist so you can track it later.',
    expiresAt: opts?.expiresAt ?? new Date(Date.now() + TEN_MINUTES_MS).toISOString(),
  };
}
