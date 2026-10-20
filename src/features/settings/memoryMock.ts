/**
 * DEV / test stand-in for GET /memories and DELETE /memories/{id}.
 */
import type { MemoryItem } from '@/features/chat/contract';

export type MemoryMockMode = 'list' | 'empty' | 'error';

const SEED: MemoryItem[] = [
  {
    id: 'mem-cad',
    text: 'You prefer totals in CAD.',
    createdAt: '2026-10-12T15:00:00.000Z',
  },
  {
    id: 'mem-dividends',
    text: 'You care more about dividend income than growth.',
    createdAt: '2026-10-02T15:00:00.000Z',
  },
];

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function createMemoryMockFetch(mode: MemoryMockMode = 'list'): typeof fetch {
  const items: MemoryItem[] = mode === 'list' ? SEED.map((item) => ({ ...item })) : [];

  return async (input, init) => {
    const url = new URL(String(input), 'https://api.example.com');
    const method = (init?.method ?? 'GET').toUpperCase();
    const path = url.pathname;

    if (mode === 'error' && method === 'GET' && path === '/memories') {
      return json(
        {
          error: { code: 'UNKNOWN', message: 'Memories unavailable' },
          requestId: 'mem-mock',
        },
        500,
      );
    }

    if (method === 'GET' && path === '/memories') {
      return json({ items }, 200);
    }

    if (method === 'DELETE' && path.startsWith('/memories/')) {
      const id = decodeURIComponent(path.slice('/memories/'.length));
      const index = items.findIndex((item) => item.id === id);
      if (index < 0) {
        return json(
          { error: { code: 'UNKNOWN', message: 'Not found' }, requestId: 'mem-mock' },
          404,
        );
      }
      items.splice(index, 1);
      return new Response(null, { status: 204 });
    }

    return json(
      { error: { code: 'UNKNOWN', message: 'Not found' }, requestId: 'mem-mock' },
      404,
    );
  };
}
