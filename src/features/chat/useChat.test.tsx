import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { useChat, MAX_MESSAGE_LENGTH } from '@/features/chat/useChat';
import { streamErrorUnknown } from '@/features/chat/mocks/events';
import { createMockFetch } from '@/features/chat/mocks/mockFetch';
import { assistantPlainText, type AssistantMessage } from '@/features/chat/chatState';

vi.mock('@/hooks/useDisplayCurrency', () => ({
  useDisplayCurrency: () => ({
    displayCurrency: 'USD',
    convertAmount: (n: number) => n,
  }),
}));

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

vi.mock('@/lib/api/auth', () => ({
  getAuthHeaders: async () => ({
    Authorization: 'Bearer test-token',
    'Content-Type': 'application/json',
  }),
}));

function wrapper({ children }: { children: ReactNode }) {
  return <MemoryRouter>{children}</MemoryRouter>;
}

function lastAssistant(messages: ReturnType<typeof useChat>['messages']): AssistantMessage {
  const assistant = [...messages]
    .reverse()
    .find((message): message is AssistantMessage => message.role === 'assistant');
  if (!assistant) {
    throw new Error('no assistant message');
  }
  return assistant;
}

describe('useChat', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('streams progressively and ends done', async () => {
    const fetchImpl = createMockFetch('text', { chunking: 'lines', delayMs: 5 });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('Show me a summary');
    });

    await waitFor(() => {
      expect(result.current.isStreaming).toBe(false);
    });

    const assistant = lastAssistant(result.current.messages);
    expect(assistant.status).toBe('done');
    expect(assistantPlainText(assistant)).toContain('Portfolio snapshot');
    expect(assistantPlainText(assistant)).toContain('ACME');
  });

  it('produces the same final text for burst and split chunking', async () => {
    const burst = createMockFetch('text', { chunking: 'burst' });
    const split = createMockFetch('text', { chunking: 'split' });

    const burstHook = renderHook(() => useChat({ fetchImpl: burst }), { wrapper });
    await act(async () => {
      await burstHook.result.current.sendMessage('burst');
    });
    await waitFor(() => expect(burstHook.result.current.isStreaming).toBe(false));

    const splitHook = renderHook(() => useChat({ fetchImpl: split }), { wrapper });
    await act(async () => {
      await splitHook.result.current.sendMessage('split');
    });
    await waitFor(() => expect(splitHook.result.current.isStreaming).toBe(false));

    expect(assistantPlainText(lastAssistant(burstHook.result.current.messages))).toBe(
      assistantPlainText(lastAssistant(splitHook.result.current.messages)),
    );
  });

  it('sends message + displayCurrency and no portfolio fields; second turn sends conversationId', async () => {
    const bodies: unknown[] = [];
    const inner = createMockFetch('text', { chunking: 'burst' });
    const fetchImpl: typeof fetch = async (input, init) => {
      bodies.push(JSON.parse(String(init?.body ?? '{}')));
      return inner(input, init);
    };

    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('first');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    await act(async () => {
      await result.current.sendMessage('second');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    expect(bodies[0]).toEqual({
      message: 'first',
      displayCurrency: 'USD',
    });
    expect(bodies[0]).not.toHaveProperty('portfolioData');
    expect(bodies[0]).not.toHaveProperty('holdings');
    expect(bodies[1]).toEqual({
      message: 'second',
      displayCurrency: 'USD',
      conversationId: 'conv-mock-0001',
    });
  });

  it('Stop mid-stream keeps partial text and shows Stopped without error', async () => {
    const fetchImpl = createMockFetch('text', { chunking: 'lines', delayMs: 30 });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    let sendPromise: Promise<void>;
    act(() => {
      sendPromise = result.current.sendMessage('stop me');
    });

    await waitFor(() => {
      expect(result.current.isStreaming).toBe(true);
    });

    // Wait until some text has arrived
    await waitFor(() => {
      const assistant = lastAssistant(result.current.messages);
      expect(assistantPlainText(assistant).length).toBeGreaterThan(0);
    });

    act(() => {
      result.current.stop();
    });

    await act(async () => {
      await sendPromise!;
    });

    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    const assistant = lastAssistant(result.current.messages);
    expect(assistant.status).toBe('stopped');
    expect(assistant.notice).toBe('Stopped');
    expect(assistantPlainText(assistant).length).toBeGreaterThan(0);
    expect(result.current.notice).toBeNull();
  });

  it('connectionDrop shows Connection lost and Retry resends the same message', async () => {
    const bodies: unknown[] = [];
    const inner = createMockFetch('connectionDrop', { chunking: 'burst' });
    const fetchImpl: typeof fetch = async (input, init) => {
      bodies.push(JSON.parse(String(init?.body ?? '{}')));
      return inner(input, init);
    };

    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('will drop');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    const assistant = lastAssistant(result.current.messages);
    expect(assistant.status).toBe('connection_lost');
    expect(assistantPlainText(assistant)).toContain('Partial answer');
    expect(result.current.notice?.action).toBe('retry');

    const userCountBefore = result.current.messages.filter((m) => m.role === 'user').length;

    await act(async () => {
      await result.current.retry(assistant.id);
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    const userCountAfter = result.current.messages.filter((m) => m.role === 'user').length;
    expect(userCountAfter).toBe(userCountBefore);
    expect(bodies).toHaveLength(2);
    expect(bodies[0]).toMatchObject({ message: 'will drop' });
    expect(bodies[1]).toMatchObject({ message: 'will drop' });
  });

  it('streamError shows its message', async () => {
    const fetchImpl = createMockFetch('streamError:MODEL_ERROR', {
      chunking: 'burst',
    });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('err');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    const assistant = lastAssistant(result.current.messages);
    expect(assistant.status).toBe('error');
    expect(assistant.notice).toContain('model failed');
  });

  it('unknown stream error code keeps the stream and shows the generic notice', async () => {
    const fetchImpl = createMockFetch(streamErrorUnknown('FUTURE_ERROR_CODE'), {
      chunking: 'burst',
    });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('future-err');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    const assistant = lastAssistant(result.current.messages);
    expect(assistant.status).toBe('error');
    expect(assistant.streamError?.code).toBe('FUTURE_ERROR_CODE');
    expect(assistantPlainText(assistant)).toContain('I started looking into that');
    expect(assistant.notice).toBe('Something went wrong. Try again.');
  });

  it('unknown pre-stream error code with 5xx shows the generic retry notice', async () => {
    const fetchImpl = createMockFetch({
      kind: 'error',
      status: 502,
      code: 'FUTURE_GATEWAY_CODE',
      message: 'Brand new failure',
    });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('future-5xx');
    });

    expect(result.current.notice).toEqual({
      text: 'Something went wrong. Try again.',
      action: 'retry',
    });
    expect(lastAssistant(result.current.messages).status).toBe('connection_lost');
  });

  it('maxTokens and contentFiltered show only streamed text', async () => {
    for (const scenario of ['maxTokens', 'contentFiltered'] as const) {
      const fetchImpl = createMockFetch(scenario, { chunking: 'burst' });
      const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

      await act(async () => {
        await result.current.sendMessage(scenario);
      });
      await waitFor(() => expect(result.current.isStreaming).toBe(false));

      const assistant = lastAssistant(result.current.messages);
      expect(assistant.status).toBe('done');
      expect(assistant.streamError).toBeUndefined();
      if (scenario === 'maxTokens') {
        expect(assistantPlainText(assistant)).toContain('Answer was cut short');
      } else {
        expect(assistantPlainText(assistant)).toContain("can't help with that one");
      }
    }
  });

  it('429 shows the reset time', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-20T15:00:00.000Z'));

    const fetchImpl = createMockFetch(
      {
        kind: 'error',
        status: 429,
        code: 'USAGE_LIMIT',
        resetAt: '2026-10-20T20:00:00.000Z',
      },
      {},
    );
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('limit');
    });

    expect(result.current.notice?.text).toContain("You've reached your chat limit");
    expect(result.current.notice?.action).toBe('none');
    // Local time formatting — at least includes a time-ish fragment
    expect(result.current.notice?.text).toMatch(/\d/);

    vi.useRealTimers();
  });

  it('503 shows Assistant paused for today', async () => {
    const fetchImpl = createMockFetch({
      kind: 'error',
      status: 503,
      code: 'CHAT_DISABLED',
    });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('paused');
    });

    expect(result.current.notice?.text).toBe('Assistant paused for today');
  });

  it('401 shows sign-in prompt', async () => {
    const fetchImpl = createMockFetch({
      kind: 'error',
      status: 401,
      code: 'UNAUTHORIZED',
    });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('auth');
    });

    expect(result.current.notice?.action).toBe('sign_in');
    expect(result.current.notice?.text).toContain('session has expired');
  });

  it('404 CONVERSATION_NOT_FOUND clears conversationId for the next send', async () => {
    const bodies: unknown[] = [];
    let call = 0;
    const ok = createMockFetch('text', { chunking: 'burst' });
    const missing = createMockFetch({
      kind: 'error',
      status: 404,
      code: 'CONVERSATION_NOT_FOUND',
    });

    const fetchImpl: typeof fetch = async (input, init) => {
      call += 1;
      bodies.push(JSON.parse(String(init?.body ?? '{}')));
      if (call === 1) return ok(input, init);
      if (call === 2) return missing(input, init);
      return ok(input, init);
    };

    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('one');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    await act(async () => {
      await result.current.sendMessage('two');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));
    expect(result.current.notice?.clearConversationId).toBe(true);

    await act(async () => {
      await result.current.sendMessage('three');
    });
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    expect(bodies[1]).toMatchObject({
      message: 'two',
      conversationId: 'conv-mock-0001',
    });
    expect(bodies[2]).toEqual({
      message: 'three',
      displayCurrency: 'USD',
    });
    expect(bodies[2]).not.toHaveProperty('conversationId');
  });

  it('network failure offers Retry', async () => {
    const fetchImpl = createMockFetch({ kind: 'network' });
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('net');
    });

    expect(result.current.notice?.action).toBe('retry');
    expect(result.current.notice?.text).toBe('Connection lost');
    expect(lastAssistant(result.current.messages).status).toBe('connection_lost');
  });

  it('does not send empty, whitespace, or overlong messages', async () => {
    const fetchImpl = vi.fn(
      createMockFetch('text', { chunking: 'burst' }),
    ) as unknown as typeof fetch;
    const { result } = renderHook(() => useChat({ fetchImpl }), { wrapper });

    await act(async () => {
      await result.current.sendMessage('   ');
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.current.inputError).toBeTruthy();

    act(() => {
      result.current.setInputMessage('x'.repeat(MAX_MESSAGE_LENGTH + 1));
    });
    await act(async () => {
      await result.current.sendMessage();
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.current.inputError).toMatch(/4000/);
  });
});
