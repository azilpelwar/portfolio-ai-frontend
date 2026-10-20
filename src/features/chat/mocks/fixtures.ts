import type {
  ActionType,
  ChartPayload,
  ChartRange,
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
  type: 'line',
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

export const allocationPieChart: ChartPayload = {
  chartId: 'chart-allocation-pie-mock',
  kind: 'allocation',
  type: 'pie',
  title: 'Allocation by sector (mock)',
  range: null,
  rangeOptions: [],
  params: { groupBy: 'sector' },
  defaultCurrency: 'USD',
  series: {
    USD: [
      { x: 'Technology', y: 32000 },
      { x: 'Healthcare', y: 18000 },
      { x: 'Financials', y: 15000 },
      { x: 'Energy', y: 9000 },
      { x: 'Consumer', y: 8000 },
      { x: 'Industrials', y: 7000 },
      { x: 'ETF / Fund', y: 6000 },
      { x: 'Other', y: 5000 },
    ],
    CAD: [
      { x: 'Technology', y: 43840 },
      { x: 'Healthcare', y: 24660 },
      { x: 'Financials', y: 20550 },
      { x: 'Energy', y: 12330 },
      { x: 'Consumer', y: 10960 },
      { x: 'Industrials', y: 9590 },
      { x: 'ETF / Fund', y: 8220 },
      { x: 'Other', y: 6850 },
    ],
    INR: [
      { x: 'Technology', y: 2656000 },
      { x: 'Healthcare', y: 1494000 },
      { x: 'Financials', y: 1245000 },
      { x: 'Energy', y: 747000 },
      { x: 'Consumer', y: 664000 },
      { x: 'Industrials', y: 581000 },
      { x: 'ETF / Fund', y: 498000 },
      { x: 'Other', y: 415000 },
    ],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

/** 11 slices — client groups to top 7 + Other (D2). */
export const allocationPieUngrouped: ChartPayload = {
  chartId: 'chart-allocation-ungrouped-mock',
  kind: 'allocation',
  type: 'pie',
  title: 'Allocation ungrouped (mock)',
  range: null,
  rangeOptions: [],
  params: { groupBy: 'holding' },
  defaultCurrency: 'USD',
  series: {
    USD: [
      { x: 'A', y: 110 },
      { x: 'B', y: 100 },
      { x: 'C', y: 90 },
      { x: 'D', y: 80 },
      { x: 'E', y: 70 },
      { x: 'F', y: 60 },
      { x: 'G', y: 50 },
      { x: 'H', y: 40 },
      { x: 'I', y: 30 },
      { x: 'J', y: 20 },
      { x: 'K', y: 10 },
    ],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

export const holdingsBarChart: ChartPayload = {
  chartId: 'chart-holdings-bar-mock',
  kind: 'holdings_bar',
  type: 'bar',
  title: 'Top holdings by gain (mock)',
  range: null,
  rangeOptions: [],
  params: {},
  defaultCurrency: 'USD',
  series: {
    USD: [
      { x: 'ACME', y: 4200 },
      { x: 'BETA', y: 1800 },
      { x: 'GAMMA', y: -950 },
      { x: 'DELTA', y: -2100 },
    ],
    CAD: [
      { x: 'ACME', y: 5754 },
      { x: 'BETA', y: 2466 },
      { x: 'GAMMA', y: -1301.5 },
      { x: 'DELTA', y: -2877 },
    ],
    INR: [
      { x: 'ACME', y: 348600 },
      { x: 'BETA', y: 149400 },
      { x: 'GAMMA', y: -78850 },
      { x: 'DELTA', y: -174300 },
    ],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

export const fxRateChart: ChartPayload = {
  chartId: 'chart-fx-rate-mock',
  kind: 'fx_rate',
  type: 'line',
  title: 'USD/INR (mock)',
  range: '3M',
  rangeOptions: ['1W', '1M', '3M', '6M', '1Y'],
  params: {},
  defaultCurrency: 'USD',
  series: {
    USD: [
      { x: '2026-07-01', y: 83.12 },
      { x: '2026-08-01', y: 83.45 },
      { x: '2026-09-01', y: 83.01 },
      { x: '2026-10-01', y: 83.88 },
    ],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

export const largeInrChart: ChartPayload = {
  chartId: 'chart-large-inr-mock',
  kind: 'net_worth',
  type: 'line',
  title: 'Net worth INR crores (mock)',
  range: '1Y',
  rangeOptions: ['1W', '1M', '3M', '6M', '1Y'],
  params: {},
  defaultCurrency: 'INR',
  series: {
    USD: [
      { x: '2025-10-01', y: 900000 },
      { x: '2026-04-01', y: 1050000 },
      { x: '2026-10-01', y: 1185000 },
    ],
    CAD: [
      { x: '2025-10-01', y: 1233000 },
      { x: '2026-04-01', y: 1438500 },
      { x: '2026-10-01', y: 1623450 },
    ],
    INR: [
      { x: '2025-10-01', y: 74700000 },
      { x: '2026-04-01', y: 87150000 },
      { x: '2026-10-01', y: 98355000 },
    ],
  },
  valueFormat: 'currency',
  asOf: '2026-10-01',
  footnotes: [],
};

const RANGE_POINT_COUNTS: Record<string, number> = {
  '1W': 5,
  '1M': 22,
  '3M': 13,
  '6M': 26,
  '1Y': 52,
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function fakeDate(index: number, count: number): string {
  // Deterministic fake dates ending at 2026-10-01.
  const dayOffset = Math.max(0, count - 1 - index);
  const base = Date.UTC(2026, 9, 1) - dayOffset * 24 * 60 * 60 * 1000;
  const d = new Date(base);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

/**
 * Deterministic GET /chart generator. Values are obviously fake.
 * Point counts: 1W:5, 1M:~22, 3M:~13 weekly, 6M:~26, 1Y:~52.
 */
export function rangeChart(
  kind: string,
  range: string = '3M',
  params: { symbol?: string; groupBy?: string } = {},
): ChartPayload {
  const count = RANGE_POINT_COUNTS[range] ?? 13;
  const ranges: ChartRange[] = ['1W', '1M', '3M', '6M', '1Y'];
  const knownRange = (ranges as string[]).includes(range)
    ? (range as ChartRange)
    : '3M';

  const buildSeries = (base: number, step: number) =>
    Array.from({ length: count }, (_, i) => ({
      x: fakeDate(i, count),
      y: Math.round((base + step * i) * 100) / 100,
    }));

  if (kind === 'fx_rate') {
    return {
      chartId: `chart-range-fx-${knownRange}`,
      kind: 'fx_rate',
      type: 'line',
      title: 'USD/INR (range mock)',
      range: knownRange,
      rangeOptions: ranges,
      params: {},
      defaultCurrency: 'USD',
      series: {
        USD: buildSeries(83.0, 0.02),
      },
      valueFormat: 'currency',
      asOf: '2026-10-01',
      footnotes: [`Mock range ${knownRange} for fx_rate.`],
    };
  }

  if (kind === 'holding_price' || kind === 'holding_value') {
    const symbol = params.symbol ?? 'ACME';
    return {
      chartId: `chart-range-${kind}-${knownRange}`,
      kind: kind as ChartPayload['kind'],
      type: 'line',
      title: `${symbol} ${kind === 'holding_price' ? 'price' : 'value'} (${knownRange} mock)`,
      range: knownRange,
      rangeOptions: ranges,
      params: { symbol },
      defaultCurrency: 'USD',
      series: {
        USD: buildSeries(40, 0.35),
        CAD: buildSeries(55, 0.48),
        INR: buildSeries(3300, 29),
      },
      valueFormat: 'currency',
      asOf: '2026-10-01',
      footnotes: [`Mock range ${knownRange}.`],
    };
  }

  if (kind === 'allocation') {
    return {
      ...allocationPieChart,
      chartId: `chart-range-allocation-${params.groupBy ?? 'sector'}`,
      params: { groupBy: params.groupBy ?? 'sector' },
      footnotes: ['Allocation is point-in-time; range ignored.'],
    };
  }

  if (kind === 'holdings_bar') {
    return {
      ...holdingsBarChart,
      chartId: `chart-range-holdings-bar`,
      footnotes: ['Holdings bar is point-in-time; range ignored.'],
    };
  }

  // net_worth (default) and anything else as a line
  return {
    chartId: `chart-range-net-worth-${knownRange}`,
    kind: kind === 'net_worth_vs_benchmark' ? 'net_worth_vs_benchmark' : 'net_worth',
    type: 'line',
    title: `Net worth (${knownRange} mock)`,
    range: knownRange,
    rangeOptions: ranges,
    params: {},
    defaultCurrency: 'USD',
    series: {
      USD: buildSeries(100000, 850),
      CAD: buildSeries(137000, 1160),
      INR: buildSeries(8300000, 70000),
    },
    valueFormat: kind === 'net_worth_vs_benchmark' ? 'percent' : 'currency',
    asOf: '2026-10-01',
    footnotes: [
      `Mock range ${knownRange} with ${count} points.`,
      ...(knownRange === '1Y' || knownRange === '6M'
        ? [
            'Net worth history before 2026-10-17 assumes today\'s share counts.',
          ]
        : []),
    ],
  };
}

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
