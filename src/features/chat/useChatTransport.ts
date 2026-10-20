import { createContext, useContext } from 'react';

export type ChatTransportValue = {
  fetchImpl?: typeof fetch;
  getToken?: () => Promise<string | null>;
};

export const ChatTransportContext = createContext<ChatTransportValue>({});

export function useChatTransport(): ChatTransportValue {
  return useContext(ChatTransportContext);
}
