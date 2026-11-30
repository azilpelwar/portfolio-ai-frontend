/**
 * JSON helper for chat-agent endpoints that are not the NDJSON stream.
 * Auth matches streamChat: injected getToken, otherwise a fresh Clerk token.
 */
import type { ChatTransportValue } from '@/features/chat/useChatTransport';
import { getFreshAuthHeaders } from '@/lib/api/auth';
import { getApiUrl } from '@/lib/api/client';
import { isAbortError } from '@/lib/api/errors';
import { ChatApiError } from '@/services/chat';

export type AgentRequestOptions = ChatTransportValue & {
  method?: 'GET' | 'PATCH' | 'DELETE' | 'POST';
  body?: unknown;
  query?: Record<string, string | undefined>;
  signal?: AbortSignal;
};

function abortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

async function resolveHeaders(
  getToken: AgentRequestOptions['getToken'],
): Promise<Record<string, string>> {
  if (getToken) {
    const token = await getToken();
    if (!token) {
      throw new ChatApiError('Your session has expired.', {
        status: 401,
        code: 'UNAUTHORIZED',
      });
    }
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }
  return getFreshAuthHeaders();
}

async function toChatApiError(response: Response): Promise<ChatApiError> {
  let code = 'UNKNOWN';
  let message = response.statusText || 'Request failed';
  let resetAt: string | undefined;
  let requestId: string | undefined;

  try {
    const body = (await response.json()) as {
      error?: { code?: string; message?: string; resetAt?: string };
      requestId?: string;
    };
    if (typeof body.error?.code === 'string' && body.error.code.length > 0) {
      code = body.error.code;
    }
    if (typeof body.error?.message === 'string' && body.error.message.length > 0) {
      message = body.error.message;
    }
    if (typeof body.error?.resetAt === 'string') {
      resetAt = body.error.resetAt;
    }
    if (typeof body.requestId === 'string') {
      requestId = body.requestId;
    }
  } catch {
    // Non-JSON error body — keep statusText fallback.
  }

  return new ChatApiError(message, {
    status: response.status,
    code,
    resetAt,
    requestId,
  });
}

function buildUrl(path: string, query?: AgentRequestOptions['query']): string {
  const base = getApiUrl(path);
  if (!query) {
    return base;
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value.length === 0) {
      continue;
    }
    params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/**
 * Performs one agent HTTP call. 204 (and other empty successes) return null.
 * Non-2xx throws ChatApiError. Abort throws AbortError.
 */
export async function agentRequest(
  path: string,
  options: AgentRequestOptions = {},
): Promise<unknown> {
  const { method = 'GET', body, query, signal, fetchImpl = globalThis.fetch, getToken } =
    options;

  if (signal?.aborted) {
    throw abortError();
  }

  let headers: Record<string, string>;
  try {
    headers = await resolveHeaders(getToken);
  } catch (error: unknown) {
    if (signal?.aborted || isAbortError(error)) {
      throw abortError();
    }
    if (error instanceof ChatApiError) {
      throw error;
    }
    throw new ChatApiError('Your session has expired.', {
      status: 401,
      code: 'UNAUTHORIZED',
    });
  }

  let response: Response;
  try {
    response = await fetchImpl(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error: unknown) {
    if (signal?.aborted || isAbortError(error)) {
      throw abortError();
    }
    throw error;
  }

  if (!response.ok) {
    throw await toChatApiError(response);
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (text.trim() === '') {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ChatApiError('Unexpected response', {
      status: response.status,
      code: 'UNKNOWN',
    });
  }
}
