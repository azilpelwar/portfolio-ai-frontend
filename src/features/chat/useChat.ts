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
import type { ConfirmRequest, DisplayCurrency } from '@/features/chat/contract';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { isAbortError } from '@/lib/api/errors';
import {
  isChatApiError,
  streamChat,
  type ChatStreamEvent,
} from '@/services/chat';
import {
  postConfirm,
  type ConfirmCallResult,
} from '@/services/chatConfirm';
import { prefersReducedMotion } from '@/features/chat/useReducedMotion';

const MAX_MESSAGE_LENGTH = 4000;
/** Auto-scroll when the user is within this many px of the bottom (D8). */
const NEAR_BOTTOM_PX = 120;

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
  /** POST /chat/confirm via the same fetchImpl / getToken as the stream (D10). */
  decideAction: (
    req: ConfirmRequest,
    signal: AbortSignal,
  ) => Promise<ConfirmCallResult>;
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
      attempt: 0,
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
  /** Synchronous guard so two rapid sends/retries cannot both start. */
  const inFlightRef = useRef(false);
  const messagesRef = useRef(messages);
  const fetchImplRef = useRef(options.fetchImpl);
  const getTokenRef = useRef(options.getToken);
  /** Force scroll after the user sends / retries (D8). */
  const forceScrollRef = useRef(false);
  const mountedRef = useRef(true);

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
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const end = messagesEndRef.current;
    if (!end || !mountedRef.current) {
      return;
    }

    const scroller = end.parentElement?.parentElement;
    const force = forceScrollRef.current;
    forceScrollRef.current = false;

    if (!force && scroller) {
      const distance =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      if (distance > NEAR_BOTTOM_PX) {
        return;
      }
    }

    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    end.scrollIntoView({ behavior });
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

      const previous = abortRef.current;
      const controller = new AbortController();
      abortRef.current = controller;
      // Abort any prior run only after this controller is installed, so the
      // prior run's finally sees it is no longer current and skips cleanup.
      previous?.abort();

      const assistant =
        seed !== undefined
          ? resetAssistantForRetry(seed)
          : createAssistantMessage(assistantId, text);

      let turn: ChatTurnState = createTurnState(assistant, conversationId);
      patchAssistant(turn.assistant);
      setIsStreaming(true);
      setNotice(null);
      setInputError(null);

      const isCurrentRun = (): boolean => abortRef.current === controller;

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
          if (!isCurrentRun()) {
            // Superseded by a newer run — finalize this assistant only.
            turn = markStopped(turn);
            patchAssistant(turn.assistant);
            return;
          }
          const event = next.value as ChatStreamEvent;
          turn = reduceStreamEvent(turn, event);
          if (turn.conversationId) {
            conversationIdRef.current = turn.conversationId;
          }
          patchAssistant(turn.assistant);
          next = await iterator.next();
        }
        if (!isCurrentRun()) {
          turn = markStopped(turn);
          patchAssistant(turn.assistant);
          return;
        }

        const receivedDone = next.value?.receivedDone === true;

        if (controller.signal.aborted) {
          turn = markStopped(turn);
          patchAssistant(turn.assistant);
          return;
        }

        if (!receivedDone && turn.assistant.status === 'streaming') {
          turn = markConnectionLost(turn);
          patchAssistant(turn.assistant);
          setNotice({ text: 'Connection lost', action: 'retry' });
        }
      } catch (error: unknown) {
        if (isAbortError(error) || controller.signal.aborted) {
          // Always mark this run's assistant stopped (local `turn`), even when
          // superseded — but only the current run may touch shared flags.
          turn = markStopped(turn);
          patchAssistant(turn.assistant);
          return;
        }

        if (!isCurrentRun()) {
          return;
        }

        const mapped = mapChatError(error);
        if (mapped) {
          applyNoticeAction(mapped.action);
          setNotice(mapped);

          if (mapped.action === 'retry') {
            const lost = markConnectionLost(turn);
            turn = {
              ...lost,
              assistant: { ...lost.assistant, notice: mapped.text },
            };
            patchAssistant(turn.assistant);
          } else {
            turn = {
              ...turn,
              assistant: {
                ...turn.assistant,
                status: 'error',
                notice: mapped.text,
              },
            };
            patchAssistant(turn.assistant);
          }

          if (
            mapped.clearConversationId ||
            (isChatApiError(error) && error.code === 'CONVERSATION_NOT_FOUND')
          ) {
            conversationIdRef.current = undefined;
          }
        }
      } finally {
        // Only the latest run may clear shared streaming state.
        if (isCurrentRun()) {
          abortRef.current = null;
          setIsStreaming(false);
          inFlightRef.current = false;
        }
      }
    },
    [applyNoticeAction, displayCurrency, patchAssistant],
  );

  const sendMessage = useCallback(
    async (textArg?: string) => {
      if (inFlightRef.current) return;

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

      inFlightRef.current = true;
      forceScrollRef.current = true;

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
    [inputMessage, runStream],
  );

  const stop = useCallback(() => {
    const controller = abortRef.current;
    if (!controller || controller.signal.aborted) {
      return;
    }
    controller.abort();
    // Allow a new send/retry immediately. The aborted run's finally must not
    // clear shared state once a newer run has replaced abortRef.
    inFlightRef.current = false;
  }, []);

  const retry = useCallback(
    async (assistantId: string) => {
      if (inFlightRef.current) return;

      const assistant = messagesRef.current.find(
        (message): message is AssistantMessage =>
          message.role === 'assistant' && message.id === assistantId,
      );
      if (!assistant || !assistant.requestText) return;

      inFlightRef.current = true;
      forceScrollRef.current = true;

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
    [runStream],
  );

  const decideAction = useCallback(
    async (
      req: ConfirmRequest,
      signal: AbortSignal,
    ): Promise<ConfirmCallResult> => {
      return postConfirm(req, {
        signal,
        fetchImpl: fetchImplRef.current,
        getToken: getTokenRef.current,
      });
    },
    [],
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
    decideAction,
  };
}

export { MAX_MESSAGE_LENGTH };
