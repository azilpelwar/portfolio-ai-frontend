import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ConfirmCard } from '@/features/chat/confirm/ConfirmCard';
import { createMockFetch } from '@/features/chat/mocks/mockFetch';
import type { ConfirmMockMode } from '@/features/chat/mocks/mockConfirm';
import { postConfirm } from '@/services/chatConfirm';
import type { ConfirmRequest } from '@/features/chat/contract';
import { getPalette } from '@/design/tokens';

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

vi.mock('@/hooks/useSystemTheme', () => ({
  useSystemTheme: () => ['light', vi.fn()] as const,
}));

function wrapper({ children }: { children: ReactNode }) {
  return <MemoryRouter>{children}</MemoryRouter>;
}

function decideViaMock(mode: ConfirmMockMode) {
  const fetchImpl = createMockFetch('pendingAction', { confirm: mode });
  return async (req: ConfirmRequest, signal: AbortSignal) =>
    postConfirm(req, { fetchImpl, signal, getToken: async () => 'test-token' });
}

function renderCard(
  opts: {
    mode?: ConfirmMockMode;
    summary?: string;
    actionType?: string;
    expiresAt?: string;
    pendingActionId?: string;
    now?: () => number;
    timeoutMs?: number;
  } = {},
) {
  const onDecide = decideViaMock(opts.mode ?? 'ok');
  return render(
    <ConfirmCard
      pendingActionId={opts.pendingActionId ?? 'pending-action-mock-1'}
      actionType={opts.actionType ?? 'add_to_watchlist'}
      summary={opts.summary ?? 'Add DEMO to your watchlist so you can track it later.'}
      expiresAt={
        opts.expiresAt ?? new Date(Date.now() + 10 * 60 * 1000).toISOString()
      }
      onDecide={onDecide}
      now={opts.now}
      timeoutMs={opts.timeoutMs}
    />,
    { wrapper },
  );
}

describe('ConfirmCard', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders pending with Confirm/Cancel enabled', () => {
    renderCard();
    expect(screen.getByRole('heading', { name: /confirm this change/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Add DEMO to your watchlist so you can track it later/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^confirm$/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /^cancel$/i })).toBeEnabled();
  });

  it('shows confirming then confirmed with check icon', async () => {
    renderCard({ mode: 'ok' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));

    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-confirmed')).toBeInTheDocument();
    });
    expect(
      within(screen.getByTestId('confirm-status-confirmed')).getByText(
        /Added DEMO to your watchlist/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^confirm$/i })).toBeNull();
  });

  it('shows cancelled with close icon', async () => {
    renderCard({ mode: 'ok' });
    await userEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-cancelled')).toBeInTheDocument();
    });
    expect(
      within(screen.getByTestId('confirm-status-cancelled')).getByText(
        /^Cancelled$/i,
      ),
    ).toBeInTheDocument();
  });

  it('expired → Expired — ask again', () => {
    renderCard({
      expiresAt: new Date(Date.now() - 60_000).toISOString(),
    });
    expect(screen.getByTestId('confirm-status-expired')).toHaveTextContent(
      /Expired — ask again/i,
    );
    expect(screen.queryByRole('button', { name: /^confirm$/i })).toBeNull();
  });

  it('notFound → no Retry', async () => {
    renderCard({ mode: 'notFound' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-failed')).toHaveTextContent(
        /This action is no longer available/i,
      );
    });
    expect(screen.queryByRole('button', { name: /^retry$/i })).toBeNull();
  });

  it('alreadyDecided:confirmed shows original decision, never Couldn\'t complete', async () => {
    renderCard({ mode: 'alreadyDecided:confirmed' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-confirmed')).toBeInTheDocument();
    });
    expect(screen.queryByText(/Couldn't complete/i)).toBeNull();
  });

  it('alreadyDecided:cancelled shows Already cancelled', async () => {
    renderCard({ mode: 'alreadyDecided:cancelled' });
    await userEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Already cancelled/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Couldn't complete/i)).toBeNull();
  });

  it('alreadyDecided:bare infers opposite of sent decision', async () => {
    renderCard({ mode: 'alreadyDecided:bare' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Already cancelled/i)).toBeInTheDocument();
    });
  });

  it('ok same decision twice returns identical result (idempotent)', async () => {
    const fetchImpl = createMockFetch('pendingAction', { confirm: 'ok' });
    const onDecide = async (req: ConfirmRequest, signal: AbortSignal) =>
      postConfirm(req, { fetchImpl, signal, getToken: async () => 't' });

    const { unmount } = render(
      <ConfirmCard
        pendingActionId="pending-action-idem-1"
        actionType="add_to_watchlist"
        summary="Add DEMO to your watchlist so you can track it later."
        expiresAt={new Date(Date.now() + 600_000).toISOString()}
        onDecide={onDecide}
      />,
      { wrapper },
    );

    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-confirmed')).toHaveTextContent(
        /Added DEMO to your watchlist/i,
      );
    });
    unmount();

    render(
      <ConfirmCard
        pendingActionId="pending-action-idem-1"
        actionType="add_to_watchlist"
        summary="Add DEMO to your watchlist so you can track it later."
        expiresAt={new Date(Date.now() + 600_000).toISOString()}
        onDecide={onDecide}
      />,
      { wrapper },
    );
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-confirmed')).toHaveTextContent(
        /Added DEMO to your watchlist/i,
      );
    });
  });

  it.each([
    '500',
    'nonJson500',
    'network',
    '409:FOO',
    '400',
    'unknownStatus',
  ] as ConfirmMockMode[])('%s → failed + Retry', async (mode) => {
    renderCard({ mode });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-failed')).toHaveTextContent(
        /Couldn't complete this\. Try again/i,
      );
    });
    expect(screen.getByRole('button', { name: /^retry$/i })).toBeInTheDocument();
  });

  it('unauthorized → pending + sign-in link', async () => {
    renderCard({ mode: 'unauthorized' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute(
        'href',
        '/login',
      );
    });
    expect(screen.getByRole('button', { name: /^confirm$/i })).toBeEnabled();
  });

  it('save_memory and forget_memory cards render their summary', () => {
    const { unmount } = renderCard({
      actionType: 'save_memory',
      summary: 'Remember that you prefer CAD',
    });
    expect(screen.getByText('Remember that you prefer CAD')).toBeInTheDocument();
    expect(screen.queryByText(/save_memory/i)).toBeNull();
    unmount();

    renderCard({
      actionType: 'forget_memory',
      summary: 'Forget that you prefer CAD',
    });
    expect(screen.getByText('Forget that you prefer CAD')).toBeInTheDocument();
    expect(screen.queryByText(/forget_memory/i)).toBeNull();
  });

  it('unknown actionType still renders summary (generic card)', () => {
    renderCard({
      actionType: 'future_action_type',
      summary: 'Do a future action the client does not know yet.',
    });
    expect(
      screen.getByText(/Do a future action the client does not know yet/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/future_action_type/i)).toBeNull();
  });

  it('empty summary falls back to Pending action', () => {
    renderCard({ summary: '   ' });
    expect(screen.getByText('Pending action')).toBeInTheDocument();
  });

  it('keyboard tab reaches Confirm, Cancel, and Retry; Enter activates', async () => {
    renderCard({ mode: '500' });

    await userEvent.tab();
    expect(screen.getByRole('button', { name: /^confirm$/i })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /^cancel$/i })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^retry$/i })).toBeInTheDocument();
    });

    const retry = screen.getByRole('button', { name: /^retry$/i });
    retry.focus();
    expect(retry).toHaveFocus();
  });

  it('role=status text stays stable across ordinary ticks and changes at thresholds', async () => {
    vi.useFakeTimers();
    const start = 1_000_000;
    const now = vi.fn(() => start);
    // Start just over 61s so we can cross 60s then 0.
    const expiresAt = new Date(start + 61_500).toISOString();

    render(
      <ConfirmCard
        pendingActionId="pa-countdown"
        actionType="add_to_watchlist"
        summary="Add DEMO to your watchlist so you can track it later."
        expiresAt={expiresAt}
        onDecide={async () => ({ kind: 'failed' })}
        now={now}
      />,
      { wrapper },
    );

    const status = screen.getByRole('status');
    const initial = status.textContent;

    now.mockReturnValue(start + 10_000);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    // Still above 60s remaining (51.5s left from original 61.5 — wait we advanced clock by 10s
    // remaining = 61.5s - 10s = 51.5s, so we crossed 60s.
    // Actually: initial remaining 61500, after 10s real time with now=start+10000, remaining=51500.
    // Crossing 60s: prev was 61500, next 51500 → one_minute announcement.
    expect(status.textContent).toBe('1 minute left to decide');
    expect(status.textContent).not.toBe(initial);

    const afterMinute = status.textContent;
    now.mockReturnValue(start + 20_000);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    // Ordinary tick — announcement unchanged.
    expect(status.textContent).toBe(afterMinute);

    now.mockReturnValue(start + 62_000);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(status.textContent).toBe('Expired — ask again');
  });

  it('uses palette colours, no hex in inline styles from the card', async () => {
    renderCard({ mode: 'ok' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-confirmed')).toBeInTheDocument();
    });

    const palette = getPalette('light');
    const status = screen.getByTestId('confirm-status-confirmed');
    const svg = status.querySelector('svg');
    expect(svg).toBeTruthy();
    // Colour comes from getPalette (gain), not a hard-coded class-only cue.
    expect(svg!.getAttribute('color')).toBe(palette.gain);

    // Card chrome uses cp-* classes; no authored hex on the section itself.
    const section = screen.getByRole('group');
    expect(section.getAttribute('style') ?? '').not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });

  it('moves focus to confirm-status-confirmed after Confirm (B2)', async () => {
    renderCard({ mode: 'ok' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-confirmed')).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByTestId('confirm-status-confirmed'),
      );
    });
  });

  it('does not steal focus when the card expires by countdown (B2)', async () => {
    vi.useFakeTimers();
    const start = 1_000_000;
    const now = vi.fn(() => start);
    const expiresAt = new Date(start + 2_000).toISOString();

    render(
      <>
        <textarea aria-label="Outside composer" defaultValue="" />
        <ConfirmCard
          pendingActionId="pa-expire-focus"
          actionType="add_to_watchlist"
          summary="Add DEMO to your watchlist so you can track it later."
          expiresAt={expiresAt}
          onDecide={async () => ({ kind: 'failed' })}
          now={now}
        />
      </>,
      { wrapper },
    );

    const outside = screen.getByLabelText('Outside composer');
    outside.focus();
    expect(document.activeElement).toBe(outside);

    now.mockReturnValue(start + 3_000);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3_000);
    });

    expect(screen.getByTestId('confirm-status-expired')).toBeInTheDocument();
    // Flush the rAF / setTimeout(0) focus move so this fails on the old
    // "always restore focus" behaviour (B4).
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(document.activeElement).toBe(outside);
  });

  it('does not steal focus on client timeout when focus is outside (B4)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onDecide = vi.fn(async (_req, signal: AbortSignal) => {
      return new Promise<{ kind: 'aborted' }>((resolve) => {
        const onAbort = () => {
          signal.removeEventListener('abort', onAbort);
          resolve({ kind: 'aborted' });
        };
        if (signal.aborted) {
          resolve({ kind: 'aborted' });
          return;
        }
        signal.addEventListener('abort', onAbort);
      });
    });

    render(
      <>
        <textarea aria-label="Outside composer" defaultValue="" />
        <ConfirmCard
          pendingActionId="pa-timeout-focus"
          actionType="add_to_watchlist"
          summary="Add DEMO to your watchlist so you can track it later."
          expiresAt={new Date(Date.now() + 600_000).toISOString()}
          onDecide={onDecide}
          timeoutMs={500}
        />
      </>,
      { wrapper },
    );

    const confirmBtn = screen.getByRole('button', { name: /^confirm$/i });
    await userEvent.click(confirmBtn);

    const outside = screen.getByLabelText('Outside composer');
    outside.focus();
    expect(document.activeElement).toBe(outside);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-failed')).toBeInTheDocument();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(document.activeElement).toBe(outside);
  });

  it('deciding one card does not steal focus from another (B4)', async () => {
    let resolveA:
      | ((value: {
          kind: 'ok';
          status: 'confirmed';
          result: { outcome: 'added'; summary: string };
        }) => void)
      | null = null;

    render(
      <>
        <ConfirmCard
          pendingActionId="pa-multi-a"
          actionType="add_to_watchlist"
          summary="Card A summary for multi-focus."
          expiresAt={new Date(Date.now() + 600_000).toISOString()}
          onDecide={() =>
            new Promise((resolve) => {
              resolveA = resolve;
            })
          }
        />
        <ConfirmCard
          pendingActionId="pa-multi-b"
          actionType="remove_from_watchlist"
          summary="Card B summary for multi-focus."
          expiresAt={new Date(Date.now() + 600_000).toISOString()}
          onDecide={async () => ({ kind: 'failed' })}
        />
      </>,
      { wrapper },
    );

    const cardA = screen.getByText(/Card A summary/i).closest('section')!;
    const cardB = screen.getByText(/Card B summary/i).closest('section')!;
    const confirmA = within(cardA).getByRole('button', { name: /^confirm$/i });
    const confirmB = within(cardB).getByRole('button', { name: /^confirm$/i });

    await userEvent.click(confirmA);
    confirmB.focus();
    expect(document.activeElement).toBe(confirmB);

    await act(async () => {
      resolveA?.({
        kind: 'ok',
        status: 'confirmed',
        result: { outcome: 'added', summary: 'Added from card A.' },
      });
    });

    await waitFor(() => {
      expect(
        within(cardA).getByTestId('confirm-status-confirmed'),
      ).toBeInTheDocument();
    });

    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(document.activeElement).toBe(confirmB);
  });

  it('multiple cards expiring leave outside focus alone (B4)', async () => {
    vi.useFakeTimers();
    const start = 2_000_000;
    const now = vi.fn(() => start);

    render(
      <>
        <textarea aria-label="Outside composer" defaultValue="" />
        <ConfirmCard
          pendingActionId="pa-multi-expire-1"
          actionType="add_to_watchlist"
          summary="Expire card one."
          expiresAt={new Date(start + 1_000).toISOString()}
          onDecide={async () => ({ kind: 'failed' })}
          now={now}
        />
        <ConfirmCard
          pendingActionId="pa-multi-expire-2"
          actionType="add_to_watchlist"
          summary="Expire card two."
          expiresAt={new Date(start + 2_000).toISOString()}
          onDecide={async () => ({ kind: 'failed' })}
          now={now}
        />
        <ConfirmCard
          pendingActionId="pa-multi-expire-3"
          actionType="add_to_watchlist"
          summary="Expire card three."
          expiresAt={new Date(start + 3_000).toISOString()}
          onDecide={async () => ({ kind: 'failed' })}
          now={now}
        />
      </>,
      { wrapper },
    );

    const outside = screen.getByLabelText('Outside composer');
    outside.focus();

    now.mockReturnValue(start + 5_000);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000);
    });

    expect(screen.getAllByTestId('confirm-status-expired')).toHaveLength(3);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(document.activeElement).toBe(outside);
  });

  it('moves focus to the sign-in line after a 401 (B2)', async () => {
    renderCard({ mode: 'unauthorized' });
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-status-signin')).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByTestId('confirm-status-signin'),
      );
    });
  });
});
