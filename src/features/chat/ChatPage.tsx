import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChatTransportProvider } from '@/features/chat/chatTransport';
import { ChatView } from '@/features/chat/ChatView';
import { useChat } from '@/features/chat/useChat';

export function ChatPage() {
  const [searchParams] = useSearchParams();
  // Read the param only in DEV so production builds drop mock wiring.
  const mockParam = import.meta.env.DEV ? searchParams.get('mockChat') : null;
  const mockConfirmParam = import.meta.env.DEV
    ? searchParams.get('mockConfirm')
    : null;
  const mockChartFetchParam = import.meta.env.DEV
    ? searchParams.get('mockChartFetch')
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
      const chartOpts = mod.parseMockChartFetchParam(mockChartFetchParam);
      // Wrap in an updater so React does not call the fetch impl as a reducer.
      setFetchImpl(() =>
        mod.createMockFetch(target, {
          chunking: 'lines',
          delayMs: 40,
          confirm,
          ...chartOpts,
        }),
      );
    });

    return () => {
      cancelled = true;
    };
  }, [mockParam, mockConfirmParam, mockChartFetchParam]);

  const transport = useMemo(
    () =>
      mockParam && fetchImpl
        ? {
            fetchImpl,
            // Mock mode never talks to Clerk; satisfy streamChat's auth header builder.
            getToken: async () => 'dev-mock-token',
          }
        : {},
    [mockParam, fetchImpl],
  );

  const chat = useChat(transport);
  return (
    <ChatTransportProvider value={transport}>
      <ChatView {...chat} />
    </ChatTransportProvider>
  );
}

export default ChatPage;
