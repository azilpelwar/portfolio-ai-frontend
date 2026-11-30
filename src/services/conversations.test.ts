import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

import {
  deleteConversation,
  listConversations,
  parseConversationList,
  renameConversation,
  validateConversationTitle,
} from '@/services/conversations';
import { ChatApiError } from '@/services/chat';

const transport = {
  getToken: async () => 'test-token',
};

describe('validateConversationTitle', () => {
  it('accepts 1 to 80 characters and rejects empty or longer titles', () => {
    expect(validateConversationTitle('  Net worth  ')).toBeNull();
    expect(validateConversationTitle('   ')).toMatch(/1–80/);
    expect(validateConversationTitle('')).toMatch(/1–80/);
    expect(validateConversationTitle('a'.repeat(81))).toMatch(/1–80/);
    expect(validateConversationTitle('a'.repeat(80))).toBeNull();
  });
});

describe('parseConversationList', () => {
  it('keeps a cursor and treats a missing cursor as the last page', () => {
    expect(
      parseConversationList({
        items: [{ id: 'c1', title: 'A', updatedAt: '2026-10-01T00:00:00.000Z' }],
        nextCursor: '20',
      }).nextCursor,
    ).toBe('20');
    expect(
      parseConversationList({
        items: [],
      }).nextCursor,
    ).toBeNull();
  });
});

describe('conversation requests', () => {
  it('requests the first page without a cursor and the next page with one', async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const cursor = new URL(url).searchParams.get('cursor');
      const start = cursor === '20' ? 20 : 0;
      const items = Array.from({ length: 20 }, (_, index) => ({
        id: `c${start + index}`,
        title: `Chat ${start + index}`,
        updatedAt: '2026-10-01T00:00:00.000Z',
      }));
      return new Response(
        JSON.stringify({
          items,
          nextCursor: start === 0 ? '20' : null,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const first = await listConversations(undefined, { ...transport, fetchImpl });
    expect(first.items).toHaveLength(20);
    expect(first.nextCursor).toBe('20');
    expect(String(fetchImpl.mock.calls[0]?.[0])).not.toContain('cursor=');

    const second = await listConversations('20', { ...transport, fetchImpl });
    expect(second.items[0]?.id).toBe('c20');
    expect(second.nextCursor).toBeNull();
    expect(String(fetchImpl.mock.calls[1]?.[0])).toContain('cursor=20');
  });

  it('sends a trimmed title and maps 404 on delete', async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (init?.method === 'PATCH') {
        expect(init.body).toBe(JSON.stringify({ title: 'Renamed' }));
        return new Response(null, { status: 204 });
      }
      expect(url).toContain('/conversations/missing');
      return new Response(
        JSON.stringify({
          error: { code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found' },
          requestId: 'req-1',
        }),
        { status: 404 },
      );
    });

    await renameConversation('c1', '  Renamed  ', { ...transport, fetchImpl });
    await expect(
      deleteConversation('missing', { ...transport, fetchImpl }),
    ).rejects.toMatchObject({ code: 'CONVERSATION_NOT_FOUND' });
  });

  it('does not call the network for an invalid title', async () => {
    const fetchImpl = vi.fn();
    await expect(
      renameConversation('c1', ' ', { ...transport, fetchImpl }),
    ).rejects.toBeInstanceOf(ChatApiError);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('throws ChatApiError 401 when there is no token and does not fetch', async () => {
    const fetchImpl = vi.fn();

    await expect(
      listConversations(undefined, { getToken: async () => null, fetchImpl }),
    ).rejects.toMatchObject({
      name: 'ChatApiError',
      status: 401,
      code: 'UNAUTHORIZED',
    } satisfies Partial<ChatApiError>);

    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
