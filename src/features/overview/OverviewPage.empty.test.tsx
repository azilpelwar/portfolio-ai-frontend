import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import OverviewPage from '@/features/overview/OverviewPage';
import type { AnalyticsBundle } from '@/types/analytics';

const fetchAllAnalytics = vi.fn();

vi.mock('@/services/analytics', () => ({
  fetchAllAnalytics: (...args: unknown[]) => fetchAllAnalytics(...args),
}));
vi.mock('@/features/overview/components/SummaryStatsCards', () => ({
  default: () => <div data-testid="summary-stats" />,
}));
vi.mock('@/features/overview/components/NetWorthTrendChart', () => ({
  default: () => <div data-testid="net-worth-trend" />,
  NET_WORTH_CHART_HEIGHT: 280,
}));
vi.mock('@/components/ui/CurrencySwitch', () => ({
  default: () => <div data-testid="currency-switch" />,
}));

describe('OverviewPage for a user with no holdings', () => {
  it('shows the Get started panel instead of zero cards and empty charts', async () => {
    fetchAllAnalytics.mockResolvedValue({
      summary: { holdingsCount: 0, totalValue: 0 },
      allocation: { topHoldings: [] },
      performance: {},
    } as unknown as AnalyticsBundle);

    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByTestId('get-started')).toBeInTheDocument());
    expect(screen.queryByTestId('summary-stats')).not.toBeInTheDocument();
    expect(screen.queryByTestId('net-worth-trend')).not.toBeInTheDocument();
  });

  it('shows the Get started panel when analytics returns nothing', async () => {
    fetchAllAnalytics.mockResolvedValue(null);
    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByTestId('get-started')).toBeInTheDocument());
  });
});
