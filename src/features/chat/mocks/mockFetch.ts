import type { StreamEvent } from '@/features/chat/contract';
import {
  ALL_SCENARIO_NAMES,
  getScenarioEvents,
  type NamedScenario,
} from '@/features/chat/mocks/events';
import { rangeChart } from '@/features/chat/mocks/fixtures';

export type MockChunking = 'lines' | 'split' | 'burst';

export type MockPreStreamError =
  | { kind: 'error'; status: 400; code: 'INVALID_INPUT'; message?: string }
  | { kind: 'error'; status: 401; code: 'UNAUTHORIZED'; message?: string }
  | {
      kind: 'error';
      status: 404;
      code: 'CONVERSATION_NOT_FOUND';
      message?: string;
    }
  | {
      kind: 'error';
      status: 429;
      code: 'USAGE_LIMIT';
      message?: string;
      resetAt: string;
    }
  | { kind: 'error'; status: 503; code: 'CHAT_DISABLED'; message?: string }
  /** Any status/code — for unknown-code / unmapped 5xx coverage. */
  | {
      kind: 'error';
      status: number;
      code: string;
      message?: string;
      resetAt?: string;
    }
  | { kind: 'network' }
  | { kind: 'nonJson500' };

export type MockFetchTarget = NamedScenario | StreamEvent[] | MockPreStreamError;

export type MockChartFetchError =
  | 'INVALID_INPUT'
  | 'UNKNOWN_SYMBOL'
  | 'network'
  | 'nonJson500';

export type CreateMockFetchOptions = {
  chunking?: MockChunking;
  delayMs?: number;
  requestId?: string;
  /**
   * When true, after the last event the stream stays open until AbortSignal
   * aborts. `?mockChat=toolRunning` implies this.
   */
  holdOpen?: boolean;
  /** Forces GET /chart to fail with this error mode. */
  chartError?: MockChartFetchError;
  /** Extra delay for GET /chart (abort-aware). */
  chartDelayMs?: number;
};

const encoder = new TextEncoder();

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The operation was aborted.', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(new DOMException('The operation was aborted.', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** Resolve only when the signal aborts (no timers). */
function waitForAbort(signal?: AbortSignal): Promise<void> {
  return new Promise((_resolve, reject) => {
    if (!signal) {
      // No signal: stay open forever (tests always pass AbortSignal via fetch).
      return;
    }
    if (signal.aborted) {
      reject(new DOMException('The operation was aborted.', 'AbortError'));
      return;
    }
    signal.addEventListener(
      'abort',
      () => {
        reject(new DOMException('The operation was aborted.', 'AbortError'));
      },
      { once: true },
    );
  });
}

function serializeEvents(events: StreamEvent[]): string {
  return events.map((event) => `${JSON.stringify(event)}\n`).join('');
}

function buildChunks(ndjson: string, chunking: MockChunking): Uint8Array[] {
  if (chunking === 'burst') {
    return [encoder.encode(ndjson)];
  }

  const lines = ndjson.split('\n').filter((line) => line.length > 0);
  if (chunking === 'lines') {
    return lines.map((line) => encoder.encode(`${line}\n`));
  }

  // split: cut each line mid-JSON across two chunks
  const chunks: Uint8Array[] = [];
  for (const line of lines) {
    const full = `${line}\n`;
    const mid = Math.max(1, Math.floor(full.length / 2));
    chunks.push(encoder.encode(full.slice(0, mid)));
    chunks.push(encoder.encode(full.slice(mid)));
  }
  return chunks;
}

function createNdjsonStream(
  events: StreamEvent[],
  options: {
    chunking: MockChunking;
    delayMs: number;
    signal?: AbortSignal;
    holdOpen: boolean;
  },
): ReadableStream<Uint8Array> {
  const chunks = buildChunks(serializeEvents(events), options.chunking);
  let index = 0;
  let holding = false;

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (options.signal?.aborted) {
        controller.error(new DOMException('The operation was aborted.', 'AbortError'));
        return;
      }
      if (index >= chunks.length) {
        if (options.holdOpen) {
          holding = true;
          try {
            await waitForAbort(options.signal);
          } catch (error: unknown) {
            controller.error(error);
            return;
          }
          controller.close();
          return;
        }
        controller.close();
        return;
      }
      try {
        await sleep(options.delayMs, options.signal);
      } catch (error: unknown) {
        controller.error(error);
        return;
      }
      if (options.signal?.aborted) {
        controller.error(new DOMException('The operation was aborted.', 'AbortError'));
        return;
      }
      controller.enqueue(chunks[index]!);
      index += 1;
    },
    cancel() {
      // AbortSignal rejection in pull/holdOpen cleans up; no timers while holding.
      void holding;
    },
  });
}

function isNamedScenario(value: string): value is NamedScenario {
  return (ALL_SCENARIO_NAMES as readonly string[]).includes(value);
}

function resolveEvents(target: MockFetchTarget): StreamEvent[] | MockPreStreamError {
  if (typeof target === 'string') {
    return getScenarioEvents(target);
  }
  if (Array.isArray(target)) {
    return target;
  }
  return target;
}

function jsonErrorResponse(
  status: number,
  code: string,
  message: string,
  requestId: string,
  resetAt?: string,
): Response {
  const body: {
    error: { code: string; message: string; resetAt?: string };
    requestId: string;
  } = {
    error: { code, message },
    requestId,
  };
  if (resetAt !== undefined) {
    body.error.resetAt = resetAt;
  }
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function requestUrl(input: RequestInfo | URL): URL {
  if (typeof input === 'string') {
    return new URL(input, 'https://mock.local');
  }
  if (input instanceof URL) {
    return input;
  }
  return new URL(input.url, 'https://mock.local');
}

function isGetChartRequest(input: RequestInfo | URL, init?: RequestInit): boolean {
  const method = (init?.method ?? 'GET').toUpperCase();
  if (method !== 'GET') {
    return false;
  }
  const url = requestUrl(input);
  return url.pathname.endsWith('/chart');
}

async function handleChartRequest(
  input: RequestInfo | URL,
  options: {
    requestId: string;
    chartError?: MockChartFetchError;
    chartDelayMs: number;
    signal?: AbortSignal;
  },
): Promise<Response> {
  if (options.chartDelayMs > 0) {
    await sleep(options.chartDelayMs, options.signal);
  }

  if (options.chartError === 'network') {
    throw new TypeError('Failed to fetch');
  }
  if (options.chartError === 'nonJson500') {
    return new Response('internal server error', {
      status: 500,
      headers: { 'Content-Type': 'text/plain' },
    });
  }
  if (options.chartError === 'INVALID_INPUT') {
    return jsonErrorResponse(
      400,
      'INVALID_INPUT',
      'Invalid chart range or params',
      options.requestId,
    );
  }
  if (options.chartError === 'UNKNOWN_SYMBOL') {
    return jsonErrorResponse(
      404,
      'UNKNOWN_SYMBOL',
      'Unknown symbol',
      options.requestId,
    );
  }

  const url = requestUrl(input);
  const kind = url.searchParams.get('kind') ?? 'net_worth';
  const range = url.searchParams.get('range') ?? undefined;
  const symbol = url.searchParams.get('symbol') ?? undefined;
  const groupBy = url.searchParams.get('groupBy') ?? undefined;
  const chart = rangeChart(kind, range, { symbol, groupBy });
  return new Response(JSON.stringify({ chart }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Returns a fetch-compatible function that serves mock NDJSON chat streams
 * or pre-stream JSON errors. Used by tests and DEV-only ?mockChat=.
 * GET requests whose pathname ends with `/chart` return JSON `{ chart }`.
 */
export function createMockFetch(
  scenarioOrError: MockFetchTarget,
  options: CreateMockFetchOptions = {},
): typeof fetch {
  const chunking = options.chunking ?? 'lines';
  const delayMs = options.delayMs ?? 0;
  const requestId = options.requestId ?? 'req-mock-1';
  // ?mockChat=toolRunning implies holdOpen; tests may also pass it explicitly.
  const holdOpen =
    options.holdOpen ??
    (scenarioOrError === 'toolRunning');
  const chartDelayMs = options.chartDelayMs ?? 0;

  const mockFetch: typeof fetch = async (input, init) => {
    const signal = init?.signal ?? undefined;
    if (signal?.aborted) {
      throw new DOMException('The operation was aborted.', 'AbortError');
    }

    if (isGetChartRequest(input, init)) {
      return handleChartRequest(input, {
        requestId,
        chartError: options.chartError,
        chartDelayMs,
        signal,
      });
    }

    const resolved = resolveEvents(scenarioOrError);

    if (!Array.isArray(resolved)) {
      if (resolved.kind === 'network') {
        throw new TypeError('Failed to fetch');
      }
      if (resolved.kind === 'nonJson500') {
        return new Response('internal server error', {
          status: 500,
          headers: { 'Content-Type': 'text/plain' },
        });
      }

      const defaults: Record<string, string> = {
        INVALID_INPUT: 'Invalid input',
        UNAUTHORIZED: 'Unauthorized',
        CONVERSATION_NOT_FOUND: 'Conversation not found',
        USAGE_LIMIT: 'Usage limit reached',
        CHAT_DISABLED: 'Chat is disabled',
      };
      const message =
        resolved.message ?? defaults[resolved.code] ?? resolved.code;
      const resetAt =
        'resetAt' in resolved && typeof resolved.resetAt === 'string'
          ? resolved.resetAt
          : undefined;
      return jsonErrorResponse(
        resolved.status,
        resolved.code,
        message,
        requestId,
        resetAt,
      );
    }

    const body = createNdjsonStream(resolved, {
      chunking,
      delayMs,
      signal,
      holdOpen,
    });
    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'application/x-ndjson' },
    });
  };

  return mockFetch;
}

/** Parse `?mockChat=` query values into a mock fetch target. */
export function parseMockChatParam(value: string): MockFetchTarget | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('error:')) {
    const code = trimmed.slice('error:'.length);
    switch (code) {
      case '400':
      case 'INVALID_INPUT':
        return { kind: 'error', status: 400, code: 'INVALID_INPUT' };
      case '401':
      case 'UNAUTHORIZED':
        return { kind: 'error', status: 401, code: 'UNAUTHORIZED' };
      case '404':
      case 'CONVERSATION_NOT_FOUND':
        return { kind: 'error', status: 404, code: 'CONVERSATION_NOT_FOUND' };
      case '429':
      case 'USAGE_LIMIT':
        return {
          kind: 'error',
          status: 429,
          code: 'USAGE_LIMIT',
          resetAt: new Date(Date.UTC(2026, 9, 21, 0, 0, 0)).toISOString(),
        };
      case '503':
      case 'CHAT_DISABLED':
        return { kind: 'error', status: 503, code: 'CHAT_DISABLED' };
      case 'network':
        return { kind: 'network' };
      case '500':
        return { kind: 'nonJson500' };
      default:
        return null;
    }
  }

  if (trimmed.startsWith('streamError:')) {
    const name = trimmed as NamedScenario;
    if (
      name === 'streamError:TURN_TIMEOUT' ||
      name === 'streamError:MODEL_ERROR' ||
      name === 'streamError:TOOL_LIMIT' ||
      name === 'streamError:INTERNAL'
    ) {
      return name;
    }
    return null;
  }

  if (isNamedScenario(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Parse `?mockChartFetch=` into createMockFetch chart options.
 * Values: ok | slow | error:400 | error:404 | network | 500
 */
export function parseMockChartFetchParam(
  value: string | null | undefined,
): Pick<CreateMockFetchOptions, 'chartError' | 'chartDelayMs'> {
  if (!value) {
    return {};
  }
  const trimmed = value.trim();
  switch (trimmed) {
    case 'ok':
      return {};
    case 'slow':
      return { chartDelayMs: 1500 };
    case 'error:400':
      return { chartError: 'INVALID_INPUT' };
    case 'error:404':
      return { chartError: 'UNKNOWN_SYMBOL' };
    case 'network':
      return { chartError: 'network' };
    case '500':
      return { chartError: 'nonJson500' };
    default:
      return {};
  }
}
