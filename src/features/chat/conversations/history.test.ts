import { describe, expect, it } from 'vitest';
import { messagesFromHistory } from '@/features/chat/conversations/history';
import type { HistoryMessage } from '@/features/chat/contract';
import { netWorthChart } from '@/features/chat/mocks/fixtures';

const NOW = Date.parse('2026-10-20T12:00:00.000Z');

function assistant(overrides: Partial<HistoryMessage> = {}): HistoryMessage {
  return {
    id: 'a1',
    role: 'assistant',
    text: 'Here is the chart.',
    charts: [netWorthChart],
    toolTrace: [
      { name: 'render_chart', label: 'Drawing a chart', status: 'ok' },
    ],
    pendingAction: {
      pendingActionId: '11111111-1111-4111-8111-111111111111',
      actionType: 'save_memory',
      summary: 'Remember that you prefer CAD',
      expiresAt: '2099-01-01T00:00:00.000Z',
    },
    createdAt: '2026-10-18T15:00:00.000Z',
    ...overrides,
  };
}

describe('messagesFromHistory', () => {
  it('restores text, charts, tool trace, and an unexpired confirm card', () => {
    const messages = messagesFromHistory(
      [
        {
          id: 'u1',
          role: 'user',
          text: 'Remember that I prefer CAD',
          charts: [],
          toolTrace: [],
          createdAt: '2026-10-18T14:59:00.000Z',
        },
        assistant(),
      ],
      NOW,
    );

    const restored = messages[1];
    expect(restored?.role).toBe('assistant');
    if (restored?.role !== 'assistant') {
      return;
    }
    expect(restored.segments.some((segment) => segment.kind === 'chart')).toBe(true);
    expect(restored.toolTrace[0]?.label).toBe('Drawing a chart');
    expect(restored.requestText).toBe('Remember that I prefer CAD');
    const card = restored.segments.find((segment) => segment.kind === 'pending_action');
    expect(card?.kind).toBe('pending_action');
    if (card?.kind === 'pending_action') {
      expect(card.summary).toBe('Remember that you prefer CAD');
      expect(card.actionType).toBe('save_memory');
    }
  });

  it('drops a confirm card whose expiresAt is in the past', () => {
    const messages = messagesFromHistory(
      [
        assistant({
          pendingAction: {
            pendingActionId: '22222222-2222-4222-8222-222222222222',
            actionType: 'add_to_watchlist',
            summary: 'Add ACME to your watchlist',
            expiresAt: '2000-01-01T00:00:00.000Z',
          },
        }),
      ],
      NOW,
    );
    const restored = messages[0];
    expect(restored?.role).toBe('assistant');
    if (restored?.role !== 'assistant') {
      return;
    }
    expect(restored.segments.some((segment) => segment.kind === 'pending_action')).toBe(
      false,
    );
    expect(restored.segments.some((segment) => segment.kind === 'chart')).toBe(true);
  });

  it('renders a chart fallback when the payload has no chartId', () => {
    const messages = messagesFromHistory(
      [
        assistant({
          charts: [{ title: 'Broken' } as unknown as HistoryMessage['charts'][number]],
          pendingAction: undefined,
        }),
      ],
      NOW,
    );
    const restored = messages[0];
    if (restored?.role !== 'assistant') {
      throw new Error('expected assistant');
    }
    const fallback = restored.segments.find((segment) => segment.kind === 'chart_error');
    expect(fallback?.kind).toBe('chart_error');
  });
});
