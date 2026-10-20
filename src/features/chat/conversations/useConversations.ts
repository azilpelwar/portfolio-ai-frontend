import { useCallback, useEffect, useRef, useState } from 'react';
import { mapChatError } from '@/features/chat/chatErrors';
import type { ConversationSummary } from '@/features/chat/contract';
import type { ChatTransportValue } from '@/features/chat/useChatTransport';
import { isAbortError } from '@/lib/api/errors';
import {
  deleteConversation,
  listConversations,
  renameConversation,
  validateConversationTitle,
} from '@/services/conversations';

export type ConversationListStatus = 'loading' | 'ready' | 'error' | 'loadingMore';

export type UseConversationsResult = {
  items: ConversationSummary[];
  nextCursor: string | null;
  status: ConversationListStatus;
  error: string | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  rename: (id: string, title: string) => Promise<string | null>;
  remove: (id: string) => Promise<string | null>;
};

function noticeText(error: unknown, fallback: string): string {
  const mapped = mapChatError(error);
  return mapped?.text ?? fallback;
}

export function useConversations(
  transport: ChatTransportValue,
  options: { enabled?: boolean } = {},
): UseConversationsResult {
  const enabled = options.enabled !== false;
  const [items, setItems] = useState<ConversationSummary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<ConversationListStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const transportRef = useRef(transport);
  const requestRef = useRef(0);

  useEffect(() => {
    transportRef.current = transport;
  }, [transport]);

  const applyPage = useCallback((page: { items: ConversationSummary[]; nextCursor: string | null }, requestId: number) => {
    if (requestRef.current !== requestId) {
      return;
    }
    setItems(page.items);
    setNextCursor(page.nextCursor);
    setStatus('ready');
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setStatus('loading');
    setError(null);
    try {
      const page = await listConversations(undefined, transportRef.current);
      applyPage(page, requestId);
    } catch (caught: unknown) {
      if (requestRef.current !== requestId || isAbortError(caught)) {
        return;
      }
      setError(noticeText(caught, 'Could not load conversations.'));
      setStatus('error');
    }
  }, [applyPage]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    let active = true;
    void listConversations(undefined, transportRef.current).then(
      (page) => {
        if (!active) {
          return;
        }
        applyPage(page, requestId);
      },
      (caught: unknown) => {
        if (!active || requestRef.current !== requestId || isAbortError(caught)) {
          return;
        }
        setError(noticeText(caught, 'Could not load conversations.'));
        setStatus('error');
      },
    );
    return () => {
      active = false;
    };
  }, [applyPage, enabled, transport.fetchImpl]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || status === 'loading' || status === 'loadingMore') {
      return;
    }
    const cursor = nextCursor;
    setStatus('loadingMore');
    setError(null);
    try {
      const page = await listConversations(cursor, transportRef.current);
      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const extra = page.items.filter((item) => !seen.has(item.id));
        return [...prev, ...extra];
      });
      setNextCursor(page.nextCursor);
      setStatus('ready');
    } catch (caught: unknown) {
      if (isAbortError(caught)) {
        setStatus('ready');
        return;
      }
      setError(noticeText(caught, 'Could not load more conversations.'));
      setStatus('ready');
    }
  }, [nextCursor, status]);

  const rename = useCallback(async (id: string, title: string) => {
    const invalid = validateConversationTitle(title);
    if (invalid) {
      return invalid;
    }
    try {
      const trimmed = title.trim();
      await renameConversation(id, trimmed, transportRef.current);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, title: trimmed } : item)),
      );
      return null;
    } catch (caught: unknown) {
      if (isAbortError(caught)) {
        return null;
      }
      return noticeText(caught, 'Could not rename this chat.');
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    try {
      await deleteConversation(id, transportRef.current);
      setItems((prev) => prev.filter((item) => item.id !== id));
      return null;
    } catch (caught: unknown) {
      if (isAbortError(caught)) {
        return null;
      }
      return noticeText(caught, 'Could not delete this chat.');
    }
  }, []);

  return {
    items,
    nextCursor,
    status,
    error,
    refresh,
    loadMore,
    rename,
    remove,
  };
}
