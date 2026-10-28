import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChartPayload } from '@/features/chat/contract';
import { useChatTransport } from '@/features/chat/useChatTransport';
import { pickInitialCurrency } from '@/features/chat/charts/chartFormat';
import { normalizeChart } from '@/features/chat/charts/normalizeChart';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { fetchChart } from '@/services/chart';
import { isChatApiError } from '@/services/chat';
import { isAbortError } from '@/lib/api/errors';

export type ChartViewStatus = 'idle' | 'loading' | 'error';

export type ChartViewState = {
  chart: ChartPayload;
  currency: string;
  status: ChartViewStatus;
  error?: string;
  /** True when the range fetch failed with HTTP 401 — show sign-in, not Retry. */
  needsSignIn?: boolean;
  pendingRange?: string;
};

const RANGE_ERROR_FALLBACK = "Couldn't load that range. Try again.";
const SESSION_EXPIRED_MESSAGE = 'Your session has expired.';

/** HTTP statusText and similar — never show these to users. */
const RAW_HTTP_MESSAGES = new Set([
  'Bad Request',
  'Not Found',
  'Unauthorized',
  'Forbidden',
  'Internal Server Error',
  'Service Unavailable',
  'Chart request failed',
]);

function rangeErrorMessage(error: unknown): string {
  if (isChatApiError(error)) {
    // Gateway / missing-token 401 → sign-in before any code switch.
    if (error.status === 401) {
      return SESSION_EXPIRED_MESSAGE;
    }
    if (
      (error.status === 400 && error.code === 'INVALID_INPUT') ||
      (error.status === 404 && error.code === 'UNKNOWN_SYMBOL')
    ) {
      const msg = error.message?.trim() ?? '';
      if (msg.length > 0 && !RAW_HTTP_MESSAGES.has(msg)) {
        return msg;
      }
    }
  }
  return RANGE_ERROR_FALLBACK;
}

function isUnauthorizedChartError(error: unknown): boolean {
  return isChatApiError(error) && error.status === 401;
}

export function useChartView(initialChart: ChartPayload) {
  const { displayCurrency } = useDisplayCurrency();
  const transport = useChatTransport();

  const [state, setState] = useState<ChartViewState>(() => {
    const chart = normalizeChart(initialChart);
    return {
      chart,
      currency: pickInitialCurrency(chart, displayCurrency),
      status: 'idle',
    };
  });

  const requestTokenRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const lastFailedRangeRef = useRef<string | null>(null);
  // Keep latest chart/currency for query building without stale closures.
  const stateRef = useRef(state);
  stateRef.current = state;

  const setCurrency = useCallback((currency: string) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const selectRange = useCallback(
    async (range: string) => {
      const current = stateRef.current;
      // Same-range click while idle is a no-op (no refetch).
      if (current.status === 'idle' && current.chart.range === range) {
        return;
      }

      // Synchronous ref guards before any await (§1a.2).
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const token = requestTokenRef.current + 1;
      requestTokenRef.current = token;
      lastFailedRangeRef.current = range;

      setState((prev) => ({
        ...prev,
        status: 'loading',
        error: undefined,
        needsSignIn: false,
        pendingRange: range,
      }));

      try {
        const next = await fetchChart(
          {
            kind: current.chart.kind,
            range,
            symbol: current.chart.params.symbol,
            groupBy: current.chart.params.groupBy,
          },
          {
            signal: controller.signal,
            fetchImpl: transport.fetchImpl,
            getToken: transport.getToken,
          },
        );

        if (token !== requestTokenRef.current) {
          return;
        }

        const nextCurrency = Object.prototype.hasOwnProperty.call(
          next.series,
          current.currency,
        )
          ? current.currency
          : pickInitialCurrency(next, displayCurrency);

        setState({
          chart: next,
          currency: nextCurrency,
          status: 'idle',
          error: undefined,
          needsSignIn: false,
          pendingRange: undefined,
        });
        lastFailedRangeRef.current = null;
      } catch (error: unknown) {
        if (token !== requestTokenRef.current) {
          return;
        }
        if (isAbortError(error) || controller.signal.aborted) {
          return;
        }
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: rangeErrorMessage(error),
          needsSignIn: isUnauthorizedChartError(error),
          pendingRange: undefined,
        }));
      }
    },
    [displayCurrency, transport.fetchImpl, transport.getToken],
  );

  const retry = useCallback(() => {
    const range = lastFailedRangeRef.current;
    if (range) {
      void selectRange(range);
    }
  }, [selectRange]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      // Invalidate any in-flight response so it cannot commit after unmount.
      requestTokenRef.current += 1;
    };
  }, []);

  return {
    ...state,
    setCurrency,
    selectRange,
    retry,
  };
}

export type UseChartViewResult = ReturnType<typeof useChartView>;

export { rangeErrorMessage as __testRangeErrorMessage };
