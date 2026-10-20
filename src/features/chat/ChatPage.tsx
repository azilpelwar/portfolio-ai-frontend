import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChatView } from '@/features/chat/ChatView';
import { useChat } from '@/features/chat/useChat';

export function ChatPage() {
  const [searchParams] = useSearchParams();
  // Read the param only in DEV so production builds drop mock wiring.
  const mockParam = import.meta.env.DEV ? searchParams.get('mockChat') : null;
  const mockConfirmParam = import.meta.env.DEV
    ? searchParams.get('mockConfirm')
    : null;
  const [fetchImpl, setFetchImpl] = useState<typeof fetch | undefined>(undefined);

  useEffect(() => {
    // Gated on DEV so production builds tree-shake mock mode out.
    if (!import.meta.env.DEV || !mockParam) {
      return;
    }

    let cancelled = false;

    void import('@/features/chat/mocks/mockFetch').then((mod) => {
      if (cancelled) return;
      const target = mod.parseMockChatParam(mockParam);
      if (!target) {
        return;
      }
      const confirm =
        mod.parseMockConfirmParam(mockConfirmParam ?? '') ?? 'ok';
      setFetchImpl(
        mod.createMockFetch(target, {
          chunking: 'lines',
          delayMs: 40,
          confirm,
        }),
      );
    });

    return () => {
      cancelled = true;
    };
  }, [mockParam, mockConfirmParam]);

  const chat = useChat(
    mockParam && fetchImpl
      ? {
          fetchImpl,
          // Mock mode never talks to Clerk; satisfy streamChat's auth header builder.
          getToken: async () => 'dev-mock-token',
        }
      : {},
  );
  return <ChatView {...chat} />;
}

export default ChatPage;
