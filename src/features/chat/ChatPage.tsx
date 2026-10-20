import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChatView } from '@/features/chat/ChatView';
import { useChat } from '@/features/chat/useChat';

export function ChatPage() {
  const [searchParams] = useSearchParams();
  const [fetchImpl, setFetchImpl] = useState<typeof fetch | undefined>(undefined);

  useEffect(() => {
    // Gated on DEV so production builds tree-shake mock mode out.
    if (!import.meta.env.DEV) {
      return;
    }

    let cancelled = false;
    const raw = searchParams.get('mockChat');
    if (!raw) {
      setFetchImpl(undefined);
      return;
    }

    void import('@/features/chat/mocks/mockFetch').then((mod) => {
      if (cancelled) return;
      const target = mod.parseMockChatParam(raw);
      if (!target) {
        setFetchImpl(undefined);
        return;
      }
      setFetchImpl(
        mod.createMockFetch(target, { chunking: 'lines', delayMs: 40 }),
      );
    });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const chat = useChat(fetchImpl ? { fetchImpl } : {});
  return <ChatView {...chat} />;
}

export default ChatPage;
