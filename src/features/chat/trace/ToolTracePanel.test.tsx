import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ToolTraceRow } from '@/features/chat/chatState';
import { ToolTracePanel } from '@/features/chat/trace/ToolTracePanel';
import { TOOL_LABELS } from '@/features/chat/mocks/events';

function makeRows(count: number, status: ToolTraceRow['status'] = 'ok'): ToolTraceRow[] {
  return Array.from({ length: count }, (_, index) => ({
    toolCallId: `tool-${index + 1}`,
    name: 'get_holdings',
    label: `${TOOL_LABELS.get_holdings} ${index + 1}`,
    status,
    ms: status === 'running' ? undefined : 10 + index,
  }));
}

describe('ToolTracePanel', () => {
  beforeEach(() => {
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
  });

  it('renders nothing with no rows', () => {
    const { container } = render(
      <ToolTracePanel rows={[]} messageStatus="done" attemptKey="a:0" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows icons and screen-reader text per state', () => {
    const rows: ToolTraceRow[] = [
      {
        toolCallId: 'ok',
        name: 'get_holdings',
        label: TOOL_LABELS.get_holdings,
        status: 'ok',
        ms: 42,
      },
      {
        toolCallId: 'err',
        name: 'get_fx_rates',
        label: TOOL_LABELS.get_fx_rates,
        status: 'error',
        ms: 18,
      },
      {
        toolCallId: 'run',
        name: 'get_transactions',
        label: TOOL_LABELS.get_transactions,
        status: 'running',
      },
      {
        toolCallId: 'unk',
        name: 'get_watchlist',
        label: TOOL_LABELS.get_watchlist,
        status: 'skipped',
        ms: 5,
      },
    ];
    render(
      <ToolTracePanel rows={rows} messageStatus="streaming" attemptKey="a:0" />,
    );

    expect(screen.getByText(`${TOOL_LABELS.get_holdings}: completed in 42 ms`)).toBeInTheDocument();
    expect(screen.getByText(`${TOOL_LABELS.get_fx_rates}: failed`)).toBeInTheDocument();
    expect(screen.getByText(`${TOOL_LABELS.get_transactions}: in progress`)).toBeInTheDocument();
    expect(screen.getByText(`${TOOL_LABELS.get_watchlist}: failed`)).toBeInTheDocument();
    const spinner = document.querySelector('[class*="animate-spin"]');
    expect(spinner).toBeTruthy();
    const classAttr = spinner?.getAttribute('class') ?? '';
    expect(classAttr).toContain('motion-safe:animate-spin');
    expect(classAttr.split(/\s+/)).not.toContain('animate-spin');
  });

  it('marks interrupted rows after stop with muted close and sr text', async () => {
    const rows: ToolTraceRow[] = [
      {
        toolCallId: 'run',
        name: 'get_holdings',
        label: TOOL_LABELS.get_holdings,
        status: 'running',
      },
    ];
    render(
      <ToolTracePanel rows={rows} messageStatus="stopped" attemptKey="a:0" />,
    );
    // Finished turns start collapsed — expand to assert row state.
    await userEvent.click(screen.getByRole('button'));
    expect(
      screen.getByText(`${TOOL_LABELS.get_holdings}: didn't finish`),
    ).toBeInTheDocument();
    expect(document.querySelector('.animate-spin')).toBeNull();
  });

  it('expands while streaming and collapses after done', () => {
    const rows = makeRows(1);
    const { rerender } = render(
      <ToolTracePanel rows={rows} messageStatus="streaming" attemptKey="a:0" />,
    );
    const toggle = screen.getByRole('button');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list')).toBeInTheDocument();

    rerender(<ToolTracePanel rows={rows} messageStatus="done" attemptKey="a:0" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('lets the user toggle override, and a new attemptKey remount resets it', async () => {
    const rows = makeRows(1);
    const first = render(
      <ToolTracePanel
        key="a:0"
        rows={rows}
        messageStatus="streaming"
        attemptKey="a:0"
      />,
    );
    const toggle = screen.getByRole('button');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    first.unmount();

    render(
      <ToolTracePanel
        key="a:1"
        rows={rows}
        messageStatus="streaming"
        attemptKey="a:1"
      />,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('sets aria-controls only while expanded', async () => {
    render(
      <ToolTracePanel
        rows={makeRows(1)}
        messageStatus="done"
        attemptKey="a:0"
      />,
    );
    const toggle = screen.getByRole('button');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).not.toHaveAttribute('aria-controls');

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const listId = toggle.getAttribute('aria-controls');
    expect(listId).toBeTruthy();
    const list = document.getElementById(listId!);
    expect(list).toBeTruthy();
    expect(list?.tagName).toBe('UL');
  });

  it('toggles with keyboard Enter and Space after Tab focus', async () => {
    render(
      <ToolTracePanel
        rows={makeRows(1)}
        messageStatus="done"
        attemptKey="a:0"
      />,
    );
    const toggle = screen.getByRole('button');
    await userEvent.tab();
    expect(document.activeElement).toBe(toggle);

    // skipClick: type() otherwise clicks first (toggle) then Enter clicks again.
    await userEvent.type(toggle, '{enter}', { skipClick: true });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await userEvent.type(toggle, '{space}', { skipClick: true });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders 9 rows', async () => {
    render(
      <ToolTracePanel
        rows={makeRows(9)}
        messageStatus="done"
        attemptKey="a:0"
      />,
    );
    await userEvent.click(screen.getByRole('button'));
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(9);
  });

  it('keeps a long label in full (no truncation)', async () => {
    const longLabel =
      'Reading your holdings across every brokerage account and currency bucket so the summary stays accurate even when labels get unexpectedly long for layout checks';
    render(
      <ToolTracePanel
        rows={[
          {
            toolCallId: 'long',
            name: 'get_holdings',
            label: longLabel,
            status: 'ok',
            ms: 40,
          },
        ]}
        messageStatus="done"
        attemptKey="a:0"
      />,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByText(longLabel)).toBeInTheDocument();
  });

  it('omits duration UI when ms is missing (clean layout)', async () => {
    render(
      <ToolTracePanel
        rows={[
          {
            toolCallId: 'nodur',
            name: 'get_holdings',
            label: TOOL_LABELS.get_holdings,
            status: 'ok',
          },
        ]}
        messageStatus="done"
        attemptKey="a:0"
      />,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByText(`${TOOL_LABELS.get_holdings}: completed`)).toBeInTheDocument();
    expect(screen.queryByText(/\d+\s*ms/)).toBeNull();
    expect(screen.queryByText(/NaN/)).toBeNull();
  });
});
