/**
 * Analytics API Service
 * Fetches aggregated portfolio data for charts
 *
 * R1: uses apiRequest — single 401/403 retry (fixes BUG-07 unbounded recursion).
 */

import { getAuthHeaders } from '@/lib/api/auth';
import { apiRequest } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type {
  AnalyticsAction,
  AnalyticsBundle,
  AnalyticsSummary,
  Allocation,
  HistoryRange,
  NetWorthHistory,
  Performance,
} from '@/types/analytics';
import type { CurrencyCode } from '@/types/currency';
import type { AuthHeaders } from '@/types/api';

async function fetchAnalytics(
  action: 'allocation',
  headers: AuthHeaders,
  signal?: AbortSignal,
): Promise<Allocation>;
async function fetchAnalytics(
  action: 'performance',
  headers: AuthHeaders,
  signal?: AbortSignal,
): Promise<Performance>;
async function fetchAnalytics(
  action: 'summary',
  headers: AuthHeaders,
  signal?: AbortSignal,
): Promise<AnalyticsSummary>;
async function fetchAnalytics(
  action: AnalyticsAction,
  headers: AuthHeaders,
  signal?: AbortSignal,
): Promise<Allocation | Performance | AnalyticsSummary> {
  const data = await apiRequest<
    (Allocation | Performance | AnalyticsSummary) & { error?: string; message?: string }
  >('/analytics', {
    query: { action },
    headers,
    signal,
    fallbackMessage: `Failed to fetch ${action} data`,
    parseErrorBody: false,
  });

  if (data === undefined) {
    throw new ApiError(`Failed to fetch ${action} data`, { status: 401 });
  }

  if (data.error) {
    throw new ApiError(data.message || data.error);
  }

  return data;
}

export async function fetchAllAnalytics(signal?: AbortSignal): Promise<AnalyticsBundle> {
  // Get token once for all requests — apiRequest accepts pre-fetched headers
  const headers = await getAuthHeaders();

  const [allocation, performance, summary] = await Promise.all([
    fetchAnalytics('allocation', headers, signal),
    fetchAnalytics('performance', headers, signal),
    fetchAnalytics('summary', headers, signal),
  ]);

  return { allocation, performance, summary };
}

export const analyticsService = {
  async getHistory(
    range: HistoryRange,
    currency: CurrencyCode,
    signal?: AbortSignal,
  ): Promise<NetWorthHistory | undefined> {
    const data = await apiRequest<NetWorthHistory & { error?: string; message?: string }>(
      '/analytics',
      {
        query: { action: 'history', range, currency },
        signal,
        fallbackMessage: 'Failed to fetch portfolio history',
        parseErrorBody: false,
      },
    );

    if (data === undefined) return undefined;

    if (data.error) {
      throw new ApiError(data.message || data.error);
    }

    return data;
  },
};
