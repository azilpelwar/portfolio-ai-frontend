import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

import {
  ChatApiError,
  ChatParseError,
  readNdjson,
  streamChat,
  type ChatStreamEvent,
  type StreamChatResult,
} from '@/services/chat';

const encoder = new TextEncoder();

function encode(text: string): Uint8Array {
  return encoder.encode(text);
}

function streamFromChunks(chunks: Uint8Array[]): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });
}

async function collect(
  iterable: AsyncGenerator<ChatStreamEvent, StreamChatResult | void, undefined>,
): Promise<{ events: ChatStreamEvent[]; result: StreamChatResult | void }> {
  const events: ChatStreamEvent[] = [];
  let next = await iterable.next();
  while (!next.done) {
    events.push(next.value);
    next = await iterable.next();
  }
  return { events, result: next.value };
}

describe('readNdjson', () => {
  it('buffers a line split across chunks', async () => {
    const line = '{"type":"text_delta","seq":1,"text":"hello"}\n';
    const mid = Math.floor(line.length / 2);
    const stream = streamFromChunks([
      encode(line.slice(0, mid)),
      encode(line.slice(mid)),
    ]);

    const { events } = await collect(readNdjson(stream));

    expect(events).toEqual([{ type: 'text_delta', seq: 1, text: 'hello' }]);
  });

  it('cancels the reader when the consumer stops early', async () => {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encode('{"type":"text_delta","seq":1,"text":"a"}\n'));
      },
      cancel() {
        cancelled = true;
      },
    });

    const generator = readNdjson(stream);
    const first = await generator.next();
    expect(first.value).toEqual({ type: 'text_delta', seq: 1, text: 'a' });
    await generator.return(undefined);
    expect(cancelled).toBe(true);
  });

  it('parses several events in one chunk', async () => {
    const chunk =
      '{"type":"meta","seq":0,"conversationId":"c1"}\n' +
      '{"type":"text_delta","seq":1,"text":"a"}\n' +
      '{"type":"done","seq":2}\n';
    const stream = streamFromChunks([encode(chunk)]);

    const { events } = await collect(readNdjson(stream));

    expect(events).toEqual([
      { type: 'meta', seq: 0, conversationId: 'c1' },
      { type: 'text_delta', seq: 1, text: 'a' },
      { type: 'done', seq: 2 },
    ]);
  });

  it('handles a multi-byte UTF-8 character split across chunks', async () => {
    // € is U+20AC → UTF-8 e2 82 ac
    const euro = encode('€');
    expect(euro.length).toBe(3);

    const prefix = encode('{"type":"text_delta","seq":1,"text":"');
    const suffix = encode('"}\n');

    const stream = streamFromChunks([
      new Uint8Array([...prefix, euro[0]!]),
      new Uint8Array([euro[1]!, euro[2]!, ...suffix]),
    ]);

    const { events } = await collect(readNdjson(stream));

    expect(events).toEqual([{ type: 'text_delta', seq: 1, text: '€' }]);
  });

  it('flushes a trailing line with no newline at EOF', async () => {
    const stream = streamFromChunks([
      encode('{"type":"done","seq":3}'),
    ]);

    const { events } = await collect(readNdjson(stream));

    expect(events).toEqual([{ type: 'done', seq: 3 }]);
  });

  it('skips blank lines', async () => {
    const chunk =
      '{"type":"meta","seq":0}\n' +
      '\n' +
      '   \n' +
      '{"type":"done","seq":1}\n';
    const stream = streamFromChunks([encode(chunk)]);

    const { events } = await collect(readNdjson(stream));

    expect(events).toEqual([
      { type: 'meta', seq: 0 },
      { type: 'done', seq: 1 },
    ]);
  });

  it('throws ChatParseError on a malformed line', async () => {
    const stream = streamFromChunks([encode('not-json\n')]);

    await expect(collect(readNdjson(stream))).rejects.toBeInstanceOf(ChatParseError);
  });

  it('stops cleanly on abort mid-stream', async () => {
    const controller = new AbortController();
    let streamController!: ReadableStreamDefaultController<Uint8Array>;

    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        streamController = c;
      },
    });

    const iter = readNdjson(stream, controller.signal);

    streamController.enqueue(
      encode('{"type":"meta","seq":0}\n'),
    );

    const first = await iter.next();
    expect(first.done).toBe(false);
    expect(first.value).toEqual({ type: 'meta', seq: 0 });

    controller.abort();

    await expect(iter.next()).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('streamChat', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  function mockNdjsonResponse(chunks: Uint8Array[], init?: ResponseInit): Response {
    return new Response(streamFromChunks(chunks), {
      status: 200,
      headers: { 'Content-Type': 'application/x-ndjson' },
      ...init,
    });
  }

  function mockJsonError(
    status: number,
    body: { error: { code: string; message: string; resetAt?: string }; requestId: string },
  ): Response {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  it('yields events and reports receivedDone when done arrives', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockNdjsonResponse([
        encode(
          '{"type":"meta","seq":0}\n{"type":"text_delta","seq":1,"text":"hi"}\n{"type":"done","seq":2}\n',
        ),
      ]),
    );
    globalThis.fetch = fetchMock;

    const { events, result } = await collect(
      streamChat(
        { message: 'hello' },
        { getToken: async () => 'test-token' },
      ),
    );

    expect(events.map((e) => e.type)).toEqual(['meta', 'text_delta', 'done']);
    expect(result).toEqual({ receivedDone: true });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('reports receivedDone=false when the stream ends without done', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockNdjsonResponse([
        encode('{"type":"meta","seq":0}\n{"type":"text_delta","seq":1,"text":"partial"}\n'),
      ]),
    );

    const { events, result } = await collect(
      streamChat(
        { message: 'hello' },
        { getToken: async () => 'test-token' },
      ),
    );

    expect(events.map((e) => e.type)).toEqual(['meta', 'text_delta']);
    expect(result).toEqual({ receivedDone: false });
  });

  it('sets the Authorization header from the token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockNdjsonResponse([encode('{"type":"done","seq":0}\n')]),
    );
    globalThis.fetch = fetchMock;

    await collect(
      streamChat(
        { message: 'hello', displayCurrency: 'USD' },
        { getToken: async () => 'clerk-jwt-abc' },
      ),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.com/chat',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer clerk-jwt-abc',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          message: 'hello',
          displayCurrency: 'USD',
        }),
      }),
    );
  });

  it('throws ChatApiError on 401 UNAUTHORIZED', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockJsonError(401, {
        error: { code: 'UNAUTHORIZED', message: 'Invalid token' },
        requestId: 'req-401',
      }),
    );

    await expect(
      collect(
        streamChat({ message: 'hello' }, { getToken: async () => 'bad' }),
      ),
    ).rejects.toMatchObject({
      name: 'ChatApiError',
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Invalid token',
      requestId: 'req-401',
    } satisfies Partial<ChatApiError>);
  });

  it('throws ChatApiError UNAUTHORIZED when getToken returns null without fetching', async () => {
    const fetchImpl = vi.fn();

    await expect(
      collect(
        streamChat(
          { message: 'hello' },
          { getToken: async () => null, fetchImpl },
        ),
      ),
    ).rejects.toMatchObject({
      name: 'ChatApiError',
      status: 401,
      code: 'UNAUTHORIZED',
    } satisfies Partial<ChatApiError>);

    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('throws ChatApiError UNAUTHORIZED when getToken rejects without fetching', async () => {
    const fetchImpl = vi.fn();

    await expect(
      collect(
        streamChat(
          { message: 'hello' },
          {
            getToken: async () => {
              throw new Error('Clerk not ready');
            },
            fetchImpl,
          },
        ),
      ),
    ).rejects.toMatchObject({
      name: 'ChatApiError',
      status: 401,
      code: 'UNAUTHORIZED',
    } satisfies Partial<ChatApiError>);

    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('throws ChatApiError on 429 USAGE_LIMIT with resetAt', async () => {
    const resetAt = '2026-10-20T00:00:00.000Z';
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockJsonError(429, {
        error: {
          code: 'USAGE_LIMIT',
          message: 'Daily limit reached',
          resetAt,
        },
        requestId: 'req-429',
      }),
    );

    try {
      await collect(
        streamChat({ message: 'hello' }, { getToken: async () => 'tok' }),
      );
      expect.unreachable('expected ChatApiError');
    } catch (error) {
      expect(error).toBeInstanceOf(ChatApiError);
      const apiError = error as ChatApiError;
      expect(apiError.status).toBe(429);
      expect(apiError.code).toBe('USAGE_LIMIT');
      expect(apiError.resetAt).toBe(resetAt);
      expect(apiError.requestId).toBe('req-429');
    }
  });

  it('throws ChatApiError on 503 CHAT_DISABLED', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockJsonError(503, {
        error: { code: 'CHAT_DISABLED', message: 'Chat is disabled' },
        requestId: 'req-503',
      }),
    );

    await expect(
      collect(
        streamChat({ message: 'hello' }, { getToken: async () => 'tok' }),
      ),
    ).rejects.toMatchObject({
      name: 'ChatApiError',
      status: 503,
      code: 'CHAT_DISABLED',
    });
  });

  it('aborts mid-stream with AbortError, not ChatApiError', async () => {
    const abortController = new AbortController();
    let bodyController!: ReadableStreamDefaultController<Uint8Array>;

    const body = new ReadableStream<Uint8Array>({
      start(c) {
        bodyController = c;
      },
    });

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(body, {
        status: 200,
        headers: { 'Content-Type': 'application/x-ndjson' },
      }),
    );

    const iter = streamChat(
      { message: 'hello' },
      { signal: abortController.signal, getToken: async () => 'tok' },
    );

    bodyController.enqueue(encode('{"type":"meta","seq":0}\n'));

    const first = await iter.next();
    expect(first.value).toEqual({ type: 'meta', seq: 0 });

    abortController.abort();

    await expect(iter.next()).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('still yields every event when they arrive in one burst', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockNdjsonResponse([
        encode(
          '{"type":"meta","seq":0}\n' +
            '{"type":"text_delta","seq":1,"text":"one"}\n' +
            '{"type":"text_delta","seq":2,"text":"two"}\n' +
            '{"type":"usage","seq":3,"tokens":10}\n' +
            '{"type":"done","seq":4}\n',
        ),
      ]),
    );

    const { events, result } = await collect(
      streamChat({ message: 'burst' }, { getToken: async () => 'tok' }),
    );

    expect(events).toHaveLength(5);
    expect(result).toEqual({ receivedDone: true });
  });

  it('uses fetchImpl when provided instead of global fetch', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      mockNdjsonResponse([encode('{"type":"done","seq":0}\n')]),
    );
    const globalFetch = vi.fn();
    globalThis.fetch = globalFetch;

    const { result } = await collect(
      streamChat(
        { message: 'via-impl' },
        { getToken: async () => 'tok', fetchImpl },
      ),
    );

    expect(result).toEqual({ receivedDone: true });
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(globalFetch).not.toHaveBeenCalled();
  });
});
