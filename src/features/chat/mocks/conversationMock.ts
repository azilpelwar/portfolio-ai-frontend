/**
 * In-memory conversation API for the DEV mock fetch and tests.
 * Page size is 20 (page 3).
 */
import type { ConversationSummary, HistoryMessage } from '@/features/chat/contract';
import { netWorthChart } from '@/features/chat/mocks/fixtures';

export const CONVERSATION_PAGE_SIZE = 20;

const FUTURE_EXPIRY = new Date(Date.now() + 10 * 60 * 1000).toISOString();
const PAST_EXPIRY = '2000-01-01T00:00:00.000Z';

function historyFor(id: string): HistoryMessage[] {
  return [
    {
      id: `${id}-user`,
      role: 'user',
      text: 'How has my money grown this month?',
      charts: [],
      toolTrace: [],
      createdAt: '2026-10-18T15:00:00.000Z',
    },
    {
      id: `${id}-assistant`,
      role: 'assistant',
      text: 'Here is your net worth over the last three months.',
      charts: [netWorthChart],
      toolTrace: [
        {
          name: 'get_net_worth_history',
          label: 'Loading net worth history',
          status: 'ok',
        },
        {
          name: 'render_chart',
          label: 'Drawing a chart',
          status: 'ok',
        },
      ],
      pendingAction: {
        pendingActionId: '11111111-1111-4111-8111-111111111111',
        actionType: 'add_to_watchlist',
        summary: 'Add ACME to your watchlist',
        expiresAt: id.endsWith('expired') ? PAST_EXPIRY : FUTURE_EXPIRY,
      },
      createdAt: '2026-10-18T15:00:02.000Z',
    },
  ];
}

export type ConversationMockStore = {
  items: ConversationSummary[];
  messages: Map<string, HistoryMessage[]>;
};

export function createConversationMockStore(): ConversationMockStore {
  const items: ConversationSummary[] = [
    {
      id: 'conv-net-worth',
      title: 'How has my money grown this month?',
      updatedAt: '2026-10-18T15:00:02.000Z',
    },
    {
      id: 'conv-allocation',
      title: 'Show my allocation by sector',
      updatedAt: '2026-10-17T12:00:00.000Z',
    },
    {
      id: 'conv-expired',
      title: 'Watchlist change that expired',
      updatedAt: '2026-10-16T12:00:00.000Z',
    },
  ];
  const messages = new Map<string, HistoryMessage[]>();
  for (const item of items) {
    messages.set(item.id, historyFor(item.id));
  }
  return { items, messages };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function notFound(): Response {
  return json(
    {
      error: { code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found' },
      requestId: 'req-mock-conv',
    },
    404,
  );
}

function conversationIdFromPath(pathname: string): string | null {
  const match = pathname.match(/\/conversations\/([^/]+)(?:\/messages)?$/);
  if (!match?.[1]) {
    return null;
  }
  return decodeURIComponent(match[1]);
}

/** Record a mock POST /chat so the sidebar can show the new conversation. */
export function noteSentConversation(
  store: ConversationMockStore,
  message: string,
  conversationId: string,
): void {
  const title = message.trim().slice(0, 60) || 'New chat';
  const updatedAt = new Date().toISOString();
  const existing = store.items.find((item) => item.id === conversationId);
  if (existing) {
    existing.updatedAt = updatedAt;
    return;
  }
  store.items.unshift({ id: conversationId, title, updatedAt });
  store.messages.set(conversationId, [
    {
      id: `${conversationId}-user`,
      role: 'user',
      text: message,
      charts: [],
      toolTrace: [],
      createdAt: updatedAt,
    },
  ]);
}

export function isConversationRequest(pathname: string): boolean {
  return pathname.includes('/conversations');
}

export function handleConversationMock(
  store: ConversationMockStore,
  pathname: string,
  method: string,
  url: URL,
  bodyText: string | undefined,
): Response {
  if (pathname.endsWith('/conversations') && method === 'GET') {
    const cursor = url.searchParams.get('cursor');
    const start = cursor ? Number.parseInt(cursor, 10) : 0;
    const offset = Number.isFinite(start) && start > 0 ? start : 0;
    const slice = store.items.slice(offset, offset + CONVERSATION_PAGE_SIZE);
    const next = offset + CONVERSATION_PAGE_SIZE;
    return json({
      items: slice,
      nextCursor: next < store.items.length ? String(next) : null,
    });
  }

  const id = conversationIdFromPath(pathname);
  if (!id) {
    return notFound();
  }

  if (pathname.endsWith('/messages') && method === 'GET') {
    const messages = store.messages.get(id);
    if (!messages) {
      return notFound();
    }
    return json({ messages });
  }

  if (method === 'PATCH') {
    let title = '';
    try {
      const parsed = JSON.parse(bodyText ?? '') as { title?: unknown };
      title = typeof parsed.title === 'string' ? parsed.title.trim() : '';
    } catch {
      title = '';
    }
    if (title.length < 1 || title.length > 80) {
      return json(
        {
          error: { code: 'INVALID_INPUT', message: 'Title must be 1–80 characters.' },
          requestId: 'req-mock-conv',
        },
        400,
      );
    }
    const item = store.items.find((row) => row.id === id);
    if (!item) {
      return notFound();
    }
    item.title = title;
    return new Response(null, { status: 204 });
  }

  if (method === 'DELETE') {
    const index = store.items.findIndex((row) => row.id === id);
    if (index === -1) {
      return notFound();
    }
    store.items.splice(index, 1);
    store.messages.delete(id);
    return new Response(null, { status: 204 });
  }

  return notFound();
}
