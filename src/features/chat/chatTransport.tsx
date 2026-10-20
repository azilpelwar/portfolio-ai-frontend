import { createContext, useContext, type ReactNode } from 'react';

export type ChatTransportValue = {
  fetchImpl?: typeof fetch;
  getToken?: () => Promise<string | null>;
};

const ChatTransportContext = createContext<ChatTransportValue>({});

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

export function useChatTransport(): ChatTransportValue {
  return useContext(ChatTransportContext);
}
