import type { ReactNode } from 'react';
import {
  ChatTransportContext,
  type ChatTransportValue,
} from '@/features/chat/useChatTransport';

export type { ChatTransportValue };

export function ChatTransportProvider({
  value,
  children,
}: {
  value: ChatTransportValue;
  children: ReactNode;
}) {
  return (
    <ChatTransportContext.Provider value={value}>
      {children}
    </ChatTransportContext.Provider>
  );
}
