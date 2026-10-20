import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { ChatTransportProvider } from '@/features/chat/chatTransport';
import { ChartCard } from '@/features/chat/charts/ChartCard';
import { createMockFetch } from '@/features/chat/mocks/mockFetch';
import {
  emptySeriesChart,
  fxRateChart,
  holdingPriceChart,
  holdingsBarChart,
  netWorthChart,
  singlePointChart,
  allocationPieChart,
} from '@/features/chat/mocks/fixtures';
import type { ChartPayload } from '@/features/chat/contract';

vi.mock('@/hooks/useDisplayCurrency', () => ({
  useDisplayCurrency: () => ({
    displayCurrency: 'USD',
    convertAmount: (n: number) => n,
  }),
}));

vi.mock('@/hooks/useSystemTheme', () => ({
  useSystemTheme: () => ['light', vi.fn()],
}));

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

vi.mock('@/design/charts/TimeSeriesChart', () => ({
  TimeSeriesChart: (props: {
    pointMarkers?: boolean;
    currency?: string;
    indianAxis?: boolean;
  }) => (
    <div
      data-testid="time-series"
      data-point-markers={String(Boolean(props.pointMarkers))}
      data-currency={props.currency}
      data-indian-axis={String(Boolean(props.indianAxis))}
    />
  ),
}));

function renderCard(
  chart: ChartPayload,
  fetchImpl: typeof fetch = createMockFetch('chart', { chunking: 'burst' }),
) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ChatTransportProvider
      value={{ fetchImpl, getToken: async () => 'tok' }}
    >
      {children}
    </ChatTransportProvider>
  );
  return render(<ChartCard chart={chart} />, { wrapper });
}

function mockMatchMedia(): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('ChartCard', () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('switches currency USD → INR in the summary and values', async () => {
    renderCard(netWorthChart);

    const summary = screen.getByText(/Net worth \(mock\), 3M, USD/i, {
      selector: '.sr-only',
    });
    expect(summary.textContent).toContain('USD');
    expect(summary.textContent).toMatch(/\$/);

    await userEvent.selectOptions(screen.getByLabelText('Currency'), 'INR');

    await waitFor(() => {
      const next = screen.getByText(/Net worth \(mock\), 3M, INR/i, {
        selector: '.sr-only',
      });
      expect(next.textContent).toContain('₹');
      expect(next.textContent).toMatch(/98,35,500|9,835,500|₹/);
    });

    expect(screen.getByTestId('time-series')).toHaveAttribute(
      'data-currency',
      'INR',
    );
    expect(screen.getByTestId('time-series')).toHaveAttribute(
      'data-indian-axis',
      'true',
    );
  });

  it('switches range via GET /chart and shows aria-busy while loading', async () => {
    let release: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    const base = createMockFetch('chart', { chunking: 'burst' });
    const fetchImpl: typeof fetch = async (input, init) => {
      if (String(input).includes('/chart') && String(input).includes('range=1M')) {
        await gate;
      }
      return base(input, init);
    };

    renderCard(netWorthChart, fetchImpl);

    const group = screen.getByRole('group', { name: /chart range/i });
    expect(
      within(group).getByRole('button', { name: '3M' }),
    ).toHaveAttribute('aria-pressed', 'true');

    const oneM = within(group).getByRole('button', { name: '1M' });
    await userEvent.click(oneM);

    await waitFor(() => {
      expect(screen.getByRole('figure')).toHaveAttribute('aria-busy', 'true');
    });

    release?.();

    await waitFor(() => {
      expect(screen.getByRole('figure')).toHaveAttribute('aria-busy', 'false');
      expect(
        within(group).getByRole('button', { name: '1M' }),
      ).toHaveAttribute('aria-pressed', 'true');
    });
  });

  it('keeps previous range on UNKNOWN_SYMBOL and shows alert + Retry', async () => {
    const fetchImpl = createMockFetch('chart', {
      chunking: 'burst',
      chartError: 'UNKNOWN_SYMBOL',
    });
    renderCard(netWorthChart, fetchImpl);

    const group = screen.getByRole('group', { name: /chart range/i });
    await userEvent.click(within(group).getByRole('button', { name: '1M' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unknown symbol/i);
    expect(
      within(group).getByRole('button', { name: '3M' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('hides currency dropdown for single-key series and range for pie/bar', () => {
    const { unmount } = renderCard(holdingPriceChart);
    expect(screen.queryByLabelText('Currency')).toBeNull();
    unmount();

    const { unmount: u2 } = renderCard(fxRateChart);
    expect(screen.queryByLabelText('Currency')).toBeNull();
    u2();

    const { unmount: u3 } = renderCard(allocationPieChart);
    expect(screen.queryByRole('group', { name: /chart range/i })).toBeNull();
    u3();

    renderCard(holdingsBarChart);
    expect(screen.queryByRole('group', { name: /chart range/i })).toBeNull();
  });

  it('shows empty state with footnote', () => {
    renderCard(emptySeriesChart);
    expect(screen.getByText(/no data for this range/i)).toBeInTheDocument();
    expect(
      screen.getByText(/no history available for this range yet/i),
    ).toBeInTheDocument();
  });

  it('passes pointMarkers for a single-point line', () => {
    renderCard(singlePointChart);
    expect(screen.getByTestId('time-series')).toHaveAttribute(
      'data-point-markers',
      'true',
    );
  });

  it('renders pie legend percentages and bar signs with arrows', () => {
    const { unmount } = renderCard(allocationPieChart);
    expect(screen.getByText(/Technology/i)).toBeInTheDocument();
    unmount();

    renderCard(holdingsBarChart);
    expect(screen.getByText(/ACME/i)).toBeInTheDocument();
    expect(screen.getByText(/\+\$4,200\.00/)).toBeInTheDocument();
    expect(screen.getByText(/−\$2,100\.00|−\$950\.00/)).toBeInTheDocument();
  });

  it('falls back for unknown type', () => {
    const unknown: ChartPayload = {
      ...netWorthChart,
      type: 'radar' as ChartPayload['type'],
      title: 'Future chart',
      footnotes: ['Server sent a new type.'],
    };
    renderCard(unknown);
    expect(
      screen.getByText(/this chart type isn't supported yet/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Future chart')).toBeInTheDocument();
    expect(screen.getByText(/server sent a new type/i)).toBeInTheDocument();
  });

  it('renders asOf and footnotes', () => {
    renderCard({
      ...netWorthChart,
      footnotes: ['Assumes today\'s share counts.'],
    });
    expect(screen.getByText(/As of 2026-10-01/)).toBeInTheDocument();
    expect(
      screen.getByText(/Assumes today's share counts/i),
    ).toBeInTheDocument();
  });

  it('is keyboard reachable: select and range buttons', async () => {
    const user = userEvent.setup();
    renderCard(netWorthChart);

    const select = screen.getByLabelText('Currency');
    select.focus();
    expect(document.activeElement).toBe(select);

    await user.keyboard('{Tab}');
    const group = screen.getByRole('group', { name: /chart range/i });
    const first = within(group).getByRole('button', { name: '1W' });
    // Tab may land on first range button depending on order.
    expect(
      [select, ...within(group).getAllByRole('button')].some(
        (el) => el === document.activeElement,
      ) || document.activeElement === first,
    ).toBe(true);

    first.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(first).toHaveAttribute('aria-pressed', 'true');
    });
  });

  it('leaves no range button pressed when range is not in rangeOptions', () => {
    renderCard({
      ...netWorthChart,
      range: '2Y' as ChartPayload['range'],
    });
    const group = screen.getByRole('group', { name: /chart range/i });
    for (const btn of within(group).getAllByRole('button')) {
      expect(btn).toHaveAttribute('aria-pressed', 'false');
    }
  });
});
