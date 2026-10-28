import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

import { deleteMemory, listMemories, parseMemoryList } from '@/services/memories';
import { ChatApiError } from '@/services/chat';

const transport = {
  getToken: async () => 'test-token',
};

describe('parseMemoryList', () => {
  it('reads id, text, and createdAt', () => {
    expect(
      parseMemoryList({
        items: [
          {
            id: 'm1',
            text: 'You prefer CAD',
            createdAt: '2026-10-01T00:00:00.000Z',
          },
        ],
      }).items,
    ).toEqual([
      {
        id: 'm1',
        text: 'You prefer CAD',
        createdAt: '2026-10-01T00:00:00.000Z',
      },
    ]);
  });

  it('rejects a payload that is not a list', () => {
    expect(() => parseMemoryList({ items: 'nope' })).toThrow(ChatApiError);
  });
});

describe('memory requests', () => {
  it('lists memories and deletes one by id', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if ((init?.method ?? 'GET') === 'DELETE') {
        return new Response(null, { status: 204 });
      }
      return new Response(
        JSON.stringify({
          items: [
            {
              id: 'm1',
              text: 'You prefer CAD',
              createdAt: '2026-10-01T00:00:00.000Z',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const page = await listMemories({ ...transport, fetchImpl });
    expect(page.items).toHaveLength(1);
    expect(String(fetchImpl.mock.calls[0]?.[0])).toBe('https://api.example.com/memories');

    await deleteMemory('m1', { ...transport, fetchImpl });
    expect(fetchImpl.mock.calls[1]?.[1]).toMatchObject({ method: 'DELETE' });
    expect(String(fetchImpl.mock.calls[1]?.[0])).toBe(
      'https://api.example.com/memories/m1',
    );
  });

  it('surfaces a failed delete as ChatApiError', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          error: { code: 'UNKNOWN', message: 'Not found' },
          requestId: 'req-1',
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(deleteMemory('missing', { ...transport, fetchImpl })).rejects.toBeInstanceOf(
      ChatApiError,
    );
  });

  it('throws ChatApiError 401 when there is no token and does not fetch', async () => {
    const fetchImpl = vi.fn();

    await expect(
      listMemories({ getToken: async () => null, fetchImpl }),
    ).rejects.toMatchObject({
      name: 'ChatApiError',
      status: 401,
      code: 'UNAUTHORIZED',
    } satisfies Partial<ChatApiError>);

    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
