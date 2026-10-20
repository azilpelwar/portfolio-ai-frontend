import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  mapChatError,
  type ChatNotice,
  type ChatNoticeAction,
} from '@/features/chat/chatErrors';
import {
  createAssistantMessage,
  createTurnState,
  markConnectionLost,
  markStopped,
  reduceStreamEvent,
  resetAssistantForRetry,
  type AssistantMessage,
  type ChatTurnState,
  type ChatUiMessage,
  type UserMessage,
} from '@/features/chat/chatState';
import type { DisplayCurrency } from '@/features/chat/contract';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { isAbortError } from '@/lib/api/errors';
import {
  isChatApiError,
  streamChat,
  type ChatStreamEvent,
} from '@/services/chat';

const MAX_MESSAGE_LENGTH = 4000;

const WELCOME_TEXT =
  "Hi! I'm your AI portfolio assistant. I can analyze your investments across USD, CAD, and INR currencies. Try asking me about your portfolio performance or investment insights!";

export type UseChatOptions = {
  fetchImpl?: typeof fetch;
  /** Optional token getter (tests / DEV mock). When omitted, streamChat uses getAuthHeaders(). */
  getToken?: () => Promise<string | null>;
};

export type UseChatResult = {
  messages: ChatUiMessage[];
  inputMessage: string;
  setInputMessage: (value: string) => void;
  isStreaming: boolean;
  sendMessage: (text?: string) => Promise<void>;
  stop: () => void;
  retry: (assistantId: string) => Promise<void>;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  inputError: string | null;
  notice: ChatNotice | null;
  dismissNotice: () => void;
};

function toDisplayCurrency(value: string): DisplayCurrency {
  if (value === 'USD' || value === 'CAD' || value === 'INR') {
    return value;
  }
  return 'CAD';
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useChat(options: UseChatOptions = {}): UseChatResult {
  const { displayCurrency: hookCurrency } = useDisplayCurrency();
  const displayCurrency = toDisplayCurrency(hookCurrency);

  const [messages, setMessages] = useState<ChatUiMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      status: 'done',
      segments: [{ kind: 'text', text: WELCOME_TEXT }],
      toolTrace: [],
      requestText: '',
      createdAt: Date.now(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [notice, setNotice] = useState<ChatNotice | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const conversationIdRef = useRef<string | undefined>(undefined);
  const abortRef = useRef<AbortController | null>(null);
  const turnRef = useRef<ChatTurnState | null>(null);
  const messagesRef = useRef(messages);
  const fetchImplRef = useRef(options.fetchImpl);
  const getTokenRef = useRef(options.getToken);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    fetchImplRef.current = options.fetchImpl;
  }, [options.fetchImpl]);

  useEffect(() => {
    getTokenRef.current = options.getToken;
  }, [options.getToken]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const dismissNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const applyNoticeAction = useCallback((action: ChatNoticeAction) => {
    if (action === 'clear_conversation') {
      conversationIdRef.current = undefined;
    }
  }, []);

  const patchAssistant = useCallback((assistant: AssistantMessage) => {
    setMessages((prev) =>
      prev.map((message) => (message.id === assistant.id ? assistant : message)),
    );
  }, []);

  const runStream = useCallback(
    async (args: {
      text: string;
      assistantId: string;
      conversationId?: string;
      seed?: AssistantMessage;
    }) => {
      const { text, assistantId, conversationId, seed } = args;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const assistant =
        seed !== undefined
          ? resetAssistantForRetry(seed)
          : createAssistantMessage(assistantId, text);

      let turn = createTurnState(assistant, conversationId);
      turnRef.current = turn;
      patchAssistant(turn.assistant);
      setIsStreaming(true);
      setNotice(null);
      setInputError(null);

      try {
        const body: {
          message: string;
          displayCurrency: DisplayCurrency;
          conversationId?: string;
        } = {
          message: text,
          displayCurrency,
        };
        if (conversationId) {
          body.conversationId = conversationId;
        }

        const iterator = streamChat(body, {
          signal: controller.signal,
          fetchImpl: fetchImplRef.current,
          getToken: getTokenRef.current,
        });

        let next = await iterator.next();
        while (!next.done) {
          const event = next.value as ChatStreamEvent;
          turn = reduceStreamEvent(turn, event);
          turnRef.current = turn;
          if (turn.conversationId) {
            conversationIdRef.current = turn.conversationId;
          }
          patchAssistant(turn.assistant);
          next = await iterator.next();
        }
        const receivedDone = next.value?.receivedDone === true;

        if (controller.signal.aborted) {
          turn = markStopped(turn);
          turnRef.current = turn;
          patchAssistant(turn.assistant);
          return;
        }

        if (!receivedDone && turn.assistant.status === 'streaming') {
          turn = markConnectionLost(turn);
          turnRef.current = turn;
          patchAssistant(turn.assistant);
          setNotice({ text: 'Connection lost', action: 'retry' });
        }
      } catch (error: unknown) {
        if (isAbortError(error) || controller.signal.aborted) {
          const current = turnRef.current;
          if (current) {
            const stopped = markStopped(current);
            turnRef.current = stopped;
            patchAssistant(stopped.assistant);
          }
          return;
        }

        const mapped = mapChatError(error);
        if (mapped) {
          applyNoticeAction(mapped.action);
          setNotice(mapped);

          const current = turnRef.current;
          if (current) {
            if (mapped.action === 'retry') {
              const lost = markConnectionLost(current);
              const withNotice = {
                ...lost,
                assistant: { ...lost.assistant, notice: mapped.text },
              };
              turnRef.current = withNotice;
              patchAssistant(withNotice.assistant);
            } else {
              const nextAssistant: AssistantMessage = {
                ...current.assistant,
                status: 'error',
                notice: mapped.text,
              };
              turnRef.current = { ...current, assistant: nextAssistant };
              patchAssistant(nextAssistant);
            }
          }

          // Ensure clear_conversation also drops conversationId when
          // CONVERSATION_NOT_FOUND arrives (Lead Q3).
          if (mapped.clearConversationId || isChatApiError(error) && error.code === 'CONVERSATION_NOT_FOUND') {
            conversationIdRef.current = undefined;
          }
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setIsStreaming(false);
        turnRef.current = null;
      }
    },
    [applyNoticeAction, displayCurrency, patchAssistant],
  );

  const sendMessage = useCallback(
    async (textArg?: string) => {
      if (isStreaming) return;

      const raw = textArg ?? inputMessage;
      const text = raw.trim();

      if (!text) {
        setInputError('Enter a message to send.');
        return;
      }
      if (text.length > MAX_MESSAGE_LENGTH) {
        setInputError(`Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
        return;
      }

      setInputError(null);
      setNotice(null);

      const userMessage: UserMessage = {
        id: newId('user'),
        role: 'user',
        text,
        createdAt: Date.now(),
      };
      const assistantId = newId('assistant');
      const assistant = createAssistantMessage(assistantId, text);

      setMessages((prev) => [...prev, userMessage, assistant]);
      if (textArg === undefined) {
        setInputMessage('');
      }

      await runStream({
        text,
        assistantId,
        conversationId: conversationIdRef.current,
      });
    },
    [inputMessage, isStreaming, runStream],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const retry = useCallback(
    async (assistantId: string) => {
      if (isStreaming) return;

      const assistant = messagesRef.current.find(
        (message): message is AssistantMessage =>
          message.role === 'assistant' && message.id === assistantId,
      );
      if (!assistant || !assistant.requestText) return;

      const reset = resetAssistantForRetry(assistant);
      setMessages((prev) =>
        prev.map((message) => (message.id === assistantId ? reset : message)),
      );

      await runStream({
        text: assistant.requestText,
        assistantId,
        conversationId: conversationIdRef.current,
        seed: assistant,
      });
    },
    [isStreaming, runStream],
  );

  return {
    messages,
    inputMessage,
    setInputMessage,
    isStreaming,
    sendMessage,
    stop,
    retry,
    messagesEndRef,
    inputError,
    notice,
    dismissNotice,
  };
}

export { MAX_MESSAGE_LENGTH };
