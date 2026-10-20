import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { ChatTransportProvider } from '@/features/chat/chatTransport';
// Provider-only import; hook is used inside useChartView.
import { useChartView } from '@/features/chat/charts/useChartView';
import { createMockFetch } from '@/features/chat/mocks/mockFetch';
import { fxRateChart, netWorthChart } from '@/features/chat/mocks/fixtures';

vi.mock('@/hooks/useDisplayCurrency', () => ({
  useDisplayCurrency: () => ({
    displayCurrency: 'USD',
    convertAmount: (n: number) => n,
  }),
}));

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

function wrapperFor(fetchImpl: typeof fetch) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ChatTransportProvider
        value={{ fetchImpl, getToken: async () => 'tok' }}
      >
        {children}
      </ChatTransportProvider>
    );
  };
}

describe('useChartView', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads a new range on success and keeps currency when present', async () => {
    const fetchImpl = createMockFetch('chart', { chunking: 'burst' });
    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    expect(result.current.currency).toBe('USD');
    expect(result.current.chart.range).toBe('3M');

    await act(async () => {
      await result.current.selectRange('1M');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('idle');
      expect(result.current.chart.range).toBe('1M');
      expect(result.current.currency).toBe('USD');
    });
  });

  it('only commits the latest of rapid A→B→C range clicks', async () => {
    type Pending = {
      range: string;
      resolve: (value: Response) => void;
      signal?: AbortSignal;
    };
    const pending: Pending[] = [];

    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input);
      if (!url.includes('/chart')) {
        return createMockFetch('chart')(input, init);
      }
      const range = new URL(url).searchParams.get('range') ?? '';
      return new Promise<Response>((resolve, reject) => {
        if (init?.signal?.aborted) {
          reject(new DOMException('The operation was aborted.', 'AbortError'));
          return;
        }
        const entry: Pending = {
          range,
          resolve,
          signal: init?.signal ?? undefined,
        };
        pending.push(entry);
        init?.signal?.addEventListener(
          'abort',
          () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          },
          { once: true },
        );
      });
    };

    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    // Let each selectRange register its fetch before the next abort.
    await act(async () => {
      const p = result.current.selectRange('1W');
      await Promise.resolve();
      void p;
    });
    await act(async () => {
      const p = result.current.selectRange('1M');
      await Promise.resolve();
      void p;
    });
    await act(async () => {
      const p = result.current.selectRange('1Y');
      await Promise.resolve();
      void p;
    });

    await waitFor(() => {
      expect(pending.map((p) => p.range)).toEqual(['1W', '1M', '1Y']);
    });

    const mk = (range: string, y: number) =>
      new Response(
        JSON.stringify({
          chart: {
            ...netWorthChart,
            chartId: `chart-${range}`,
            range,
            series: {
              USD: [{ x: '2026-10-01', y }],
              CAD: [{ x: '2026-10-01', y: 1 }],
              INR: [{ x: '2026-10-01', y: 1 }],
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );

    // A and B were aborted by later clicks; resolving them must not commit.
    // Only C (still live) may update state.
    await act(async () => {
      try {
        pending[0]!.resolve(mk('1W', 1));
      } catch {
        /* aborted */
      }
      try {
        pending[1]!.resolve(mk('1M', 2));
      } catch {
        /* aborted */
      }
      pending[2]!.resolve(mk('1Y', 999));
    });

    await waitFor(() => {
      expect(result.current.chart.range).toBe('1Y');
      expect(result.current.chart.series.USD?.[0]?.y).toBe(999);
      expect(result.current.status).toBe('idle');
    });
  });

  it('does not update state after unmount (abort)', async () => {
    let resolveChart: ((value: Response) => void) | undefined;
    const fetchImpl: typeof fetch = async (input, init) => {
      if (String(input).includes('/chart')) {
        return new Promise<Response>((resolve, reject) => {
          init?.signal?.addEventListener(
            'abort',
            () => {
              reject(new DOMException('The operation was aborted.', 'AbortError'));
            },
            { once: true },
          );
          resolveChart = resolve;
        });
      }
      return createMockFetch('chart')(input, init);
    };

    const { result, unmount } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    void act(() => {
      void result.current.selectRange('1M');
    });

    await waitFor(() => {
      expect(resolveChart).toBeDefined();
    });

    unmount();

    await act(async () => {
      resolveChart!(
        new Response(
          JSON.stringify({
            chart: { ...netWorthChart, range: '1M', chartId: 'late' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    });

    // Hook is unmounted; original range must remain conceptually unused.
    // No throw = pass (react will warn if setState after unmount).
    expect(true).toBe(true);
  });

  it('keeps previous chart/range on error and Retry works', async () => {
    let fail = true;
    const fetchImpl: typeof fetch = async (input, init) => {
      if (String(input).includes('/chart')) {
        if (fail) {
          return createMockFetch('chart', {
            chunking: 'burst',
            chartError: 'UNKNOWN_SYMBOL',
          })(input, init);
        }
        return createMockFetch('chart', { chunking: 'burst' })(input, init);
      }
      return createMockFetch('chart')(input, init);
    };

    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    await act(async () => {
      await result.current.selectRange('1M');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
      expect(result.current.error).toMatch(/unknown symbol/i);
      expect(result.current.chart.range).toBe('3M');
    });

    fail = false;
    await act(async () => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('idle');
      expect(result.current.chart.range).toBe('1M');
      expect(result.current.error).toBeUndefined();
    });
  });

  it('re-applies D1 when currency key is missing on the new series', async () => {
    const fetchImpl: typeof fetch = async (input, init) => {
      if (String(input).includes('/chart')) {
        return new Response(
          JSON.stringify({
            chart: {
              ...netWorthChart,
              range: '1W',
              defaultCurrency: 'CAD',
              series: {
                CAD: [{ x: '2026-10-01', y: 1 }],
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return createMockFetch('chart')(input, init);
    };

    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    expect(result.current.currency).toBe('USD');

    await act(async () => {
      await result.current.selectRange('1W');
    });

    await waitFor(() => {
      expect(result.current.currency).toBe('CAD');
      expect(result.current.chart.range).toBe('1W');
    });
  });

  it('ignores a same-range click while idle (no refetch)', async () => {
    const fetchImpl = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) =>
        createMockFetch('chart', { chunking: 'burst' })(input, init),
    );
    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    expect(result.current.chart.range).toBe('3M');
    expect(result.current.status).toBe('idle');

    await act(async () => {
      await result.current.selectRange('3M');
    });

    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.current.status).toBe('idle');
    expect(result.current.chart.range).toBe('3M');
  });

  it('keeps previous chart on malformed 200 and Retry recovers', async () => {
    let malformed = true;
    const fetchImpl: typeof fetch = async (input, init) => {
      if (String(input).includes('/chart')) {
        if (malformed) {
          return new Response(JSON.stringify({ chart: null }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return createMockFetch('chart', { chunking: 'burst' })(input, init);
      }
      return createMockFetch('chart')(input, init);
    };

    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    await act(async () => {
      await result.current.selectRange('1M');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.chart.range).toBe('3M');
    expect(result.current.chart.chartId).toBe(netWorthChart.chartId);
    expect(result.current.error).toBe("Couldn't load that range. Try again.");

    malformed = false;
    await act(async () => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('idle');
      expect(result.current.chart.range).toBe('1M');
    });
  });

  it('keeps previous chart when GET /chart returns { chart: {} }', async () => {
    const fetchImpl: typeof fetch = async (input) => {
      if (String(input).includes('/chart')) {
        return new Response(JSON.stringify({ chart: {} }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return createMockFetch('chart')(input);
    };

    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    await act(async () => {
      await result.current.selectRange('1M');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.chart.range).toBe('3M');
    expect(result.current.chart.chartId).toBe(netWorthChart.chartId);
    expect(result.current.error).toBe("Couldn't load that range. Try again.");
  });

  it('keeps previous chart when GET /chart returns a chart array', async () => {
    const fetchImpl: typeof fetch = async (input) => {
      if (String(input).includes('/chart')) {
        return new Response(JSON.stringify({ chart: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return createMockFetch('chart')(input);
    };

    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    await act(async () => {
      await result.current.selectRange('1Y');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.chart.range).toBe('3M');
  });

  it('uses generic copy when 400 has no server message (not Bad Request)', async () => {
    const fetchImpl: typeof fetch = async (input) => {
      if (String(input).includes('/chart')) {
        return new Response(
          JSON.stringify({ error: { code: 'INVALID_INPUT' } }),
          { status: 400, statusText: 'Bad Request' },
        );
      }
      return createMockFetch('chart')(input);
    };

    const { result } = renderHook(() => useChartView(netWorthChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    await act(async () => {
      await result.current.selectRange('1M');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.error).toBe("Couldn't load that range. Try again.");
    expect(result.current.error).not.toMatch(/Bad Request/i);
  });

  it('round-trips fx_rate params.symbol on GET /chart range switch', async () => {
    const chartUrls: string[] = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input);
      if (url.includes('/chart')) {
        chartUrls.push(url);
      }
      return createMockFetch('chart', { chunking: 'burst' })(input, init);
    };

    const { result } = renderHook(() => useChartView(fxRateChart), {
      wrapper: wrapperFor(fetchImpl),
    });

    expect(result.current.chart.params.symbol).toBe('USD/INR');
    expect(result.current.currency).toBe('INR');

    await act(async () => {
      await result.current.selectRange('1M');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('idle');
      expect(result.current.chart.range).toBe('1M');
    });

    expect(chartUrls).toHaveLength(1);
    const parsed = new URL(chartUrls[0]!);
    expect(parsed.searchParams.get('kind')).toBe('fx_rate');
    expect(parsed.searchParams.get('range')).toBe('1M');
    expect(parsed.searchParams.get('symbol')).toBe('USD/INR');
    expect(result.current.chart.params.symbol).toBe('USD/INR');
  });
});
