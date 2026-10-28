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
  /** A refresh failed, but the current list is still shown. */
  refreshFailed: boolean;
  /** 401 — sign in, don't offer a list retry. */
  sessionExpired: boolean;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  rename: (id: string, title: string) => Promise<string | null>;
  remove: (id: string) => Promise<string | null>;
  /** Show a conversation before the list request returns. */
  rememberConversation: (item: ConversationSummary) => void;
};

/** Backend titles a new conversation with the first 60 characters of the user message. */
export const CONVERSATION_TITLE_FROM_MESSAGE = 60;

export function conversationTitleFromMessage(text: string): string {
  const title = text.trim().slice(0, CONVERSATION_TITLE_FROM_MESSAGE);
  return title.length > 0 ? title : 'New chat';
}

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
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const transportRef = useRef(transport);
  const requestRef = useRef(0);
  const itemsRef = useRef<ConversationSummary[]>([]);
  /** Rows inserted locally that a successful list has not returned yet. */
  const pinnedRef = useRef<ConversationSummary[]>([]);

  useEffect(() => {
    transportRef.current = transport;
  }, [transport]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const noteListFailure = useCallback((caught: unknown) => {
    const mapped = mapChatError(caught);
    if (mapped?.action === 'sign_in') {
      setRefreshFailed(false);
      setSessionExpired(true);
      setError(mapped.text);
      setStatus(itemsRef.current.length > 0 ? 'ready' : 'error');
      return;
    }
    if (itemsRef.current.length > 0) {
      setRefreshFailed(true);
      setSessionExpired(false);
      setError(null);
      setStatus('ready');
      return;
    }
    setRefreshFailed(false);
    setSessionExpired(false);
    setError(mapped?.text ?? 'Could not load conversations.');
    setStatus('error');
  }, []);

  const applyPage = useCallback((page: { items: ConversationSummary[]; nextCursor: string | null }, requestId: number) => {
    if (requestRef.current !== requestId) {
      return;
    }
    const serverIds = new Set(page.items.map((item) => item.id));
    pinnedRef.current = pinnedRef.current.filter((item) => !serverIds.has(item.id));
    const merged = [...pinnedRef.current, ...page.items];
    itemsRef.current = merged;
    setItems(merged);
    setNextCursor(page.nextCursor);
    setStatus('ready');
    setError(null);
    setRefreshFailed(false);
    setSessionExpired(false);
  }, []);

  const rememberConversation = useCallback((item: ConversationSummary) => {
    const nextItem: ConversationSummary = {
      ...item,
      title: conversationTitleFromMessage(item.title),
    };
    pinnedRef.current = [
      nextItem,
      ...pinnedRef.current.filter((row) => row.id !== nextItem.id),
    ];
    const next = [
      nextItem,
      ...itemsRef.current.filter((row) => row.id !== nextItem.id),
    ];
    itemsRef.current = next;
    setItems(next);
    setStatus((current) =>
      current === 'loading' || current === 'error' ? 'ready' : current,
    );
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    if (itemsRef.current.length === 0) {
      setStatus('loading');
    }
    setError(null);
    setRefreshFailed(false);
    try {
      const page = await listConversations(undefined, transportRef.current);
      applyPage(page, requestId);
    } catch (caught: unknown) {
      if (requestRef.current !== requestId || isAbortError(caught)) {
        return;
      }
      noteListFailure(caught);
    }
  }, [applyPage, noteListFailure]);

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
        noteListFailure(caught);
      },
    );
    return () => {
      active = false;
    };
  }, [applyPage, enabled, noteListFailure, transport.fetchImpl]);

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
      setRefreshFailed(false);
      setSessionExpired(false);
    } catch (caught: unknown) {
      if (isAbortError(caught)) {
        setStatus('ready');
        return;
      }
      noteListFailure(caught);
    }
  }, [nextCursor, noteListFailure, status]);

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
    refreshFailed,
    sessionExpired,
    refresh,
    loadMore,
    rename,
    remove,
    rememberConversation,
  };
}
