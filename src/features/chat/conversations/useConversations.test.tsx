import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  conversationTitleFromMessage,
  useConversations,
} from '@/features/chat/conversations/useConversations';
import { ChatApiError } from '@/services/chat';
import { listConversations } from '@/services/conversations';

vi.mock('@/services/conversations', async () => {
  const actual = await vi.importActual<typeof import('@/services/conversations')>(
    '@/services/conversations',
  );
  return {
    ...actual,
    listConversations: vi.fn(),
  };
});

const list = vi.mocked(listConversations);

describe('conversationTitleFromMessage', () => {
  it('uses the first 60 characters', () => {
    expect(conversationTitleFromMessage(`  ${'a'.repeat(80)}  `)).toBe('a'.repeat(60));
    expect(conversationTitleFromMessage('   ')).toBe('New chat');
  });
});

describe('useConversations', () => {
  beforeEach(() => {
    list.mockReset();
  });

  it('inserts a new conversation at the top and replaces it when the list succeeds', async () => {
    list
      .mockResolvedValueOnce({ items: [], nextCursor: null })
      .mockResolvedValueOnce({
        items: [
          {
            id: 'c-new',
            title: 'Server title',
            updatedAt: '2026-10-28T12:00:00.000Z',
          },
        ],
        nextCursor: null,
      });

    const { result } = renderHook(() => useConversations({}));
    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    act(() => {
      result.current.rememberConversation({
        id: 'c-new',
        title: 'How has my money grown this month?',
        updatedAt: '2026-10-28T00:00:00.000Z',
      });
    });
    expect(result.current.items[0]).toMatchObject({
      id: 'c-new',
      title: 'How has my money grown this month?',
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.refreshFailed).toBe(false);
    expect(result.current.items).toEqual([
      {
        id: 'c-new',
        title: 'Server title',
        updatedAt: '2026-10-28T12:00:00.000Z',
      },
    ]);
  });

  it('keeps the current list and flags a non-401 refresh failure', async () => {
    list
      .mockResolvedValueOnce({
        items: [
          { id: 'old', title: 'Older chat', updatedAt: '2026-10-01T00:00:00.000Z' },
        ],
        nextCursor: null,
      })
      .mockRejectedValueOnce(new ChatApiError('forbidden', { status: 403, code: 'UNKNOWN' }));

    const { result } = renderHook(() => useConversations({}));
    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    act(() => {
      result.current.rememberConversation({
        id: 'c-new',
        title: 'Show my allocation by sector',
        updatedAt: '2026-10-28T00:00:00.000Z',
      });
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.refreshFailed).toBe(true);
    expect(result.current.sessionExpired).toBe(false);
    expect(result.current.items.map((item) => item.id)).toEqual(['c-new', 'old']);
  });

  it('does not offer a list retry when refresh returns 401', async () => {
    list
      .mockResolvedValueOnce({ items: [], nextCursor: null })
      .mockRejectedValueOnce(
        new ChatApiError('unauthorized', { status: 401, code: 'UNAUTHORIZED' }),
      );

    const { result } = renderHook(() => useConversations({}));
    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    act(() => {
      result.current.rememberConversation({
        id: 'c-new',
        title: 'New question',
        updatedAt: '2026-10-28T00:00:00.000Z',
      });
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.refreshFailed).toBe(false);
    expect(result.current.sessionExpired).toBe(true);
    expect(result.current.items.map((item) => item.id)).toEqual(['c-new']);
    expect(result.current.error).toMatch(/session has expired/i);
  });
});
