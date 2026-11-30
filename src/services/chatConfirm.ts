/**
 * POST /chat/confirm client. Mirrors streamChat auth/URL handling; returns a
 * tagged result instead of throwing (except AbortError → `{ kind: 'aborted' }`).
 */
import type {
  ConfirmDecision,
  ConfirmOutcome,
  ConfirmRequest,
  ConfirmResult,
  ConfirmStatus,
} from '@/features/chat/contract';
import { getFreshAuthHeaders } from '@/lib/api/auth';
import { getApiUrl } from '@/lib/api/client';
import { isAbortError } from '@/lib/api/errors';

export type ConfirmCallResult =
  | { kind: 'ok'; status: ConfirmStatus; result: ConfirmResult | null }
  | { kind: 'already_decided'; decision?: string; result?: ConfirmResult | null }
  | { kind: 'expired' }
  | { kind: 'not_found' }
  | { kind: 'unauthorized' }
  | { kind: 'failed'; httpStatus?: number; code?: string; requestId?: string }
  | { kind: 'aborted' };

export type PostConfirmOptions = {
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
  getToken?: () => Promise<string | null>;
};

function abortResult(): ConfirmCallResult {
  return { kind: 'aborted' };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseConfirmResult(value: unknown): ConfirmResult | null | undefined {
  if (value === null) {
    return null;
  }
  if (!isRecord(value)) {
    return undefined;
  }
  const outcome = value.outcome;
  const summary = value.summary;
  if (typeof outcome !== 'string' || typeof summary !== 'string') {
    return undefined;
  }
  return {
    outcome: outcome as ConfirmOutcome,
    summary,
  };
}

async function resolveAuthHeaders(
  getToken?: PostConfirmOptions['getToken'],
): Promise<Record<string, string>> {
  if (getToken) {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }
  return getFreshAuthHeaders();
}

async function readJsonBody(response: Response): Promise<unknown | undefined> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * POST /chat/confirm. Never throws for HTTP/network failures — returns a
 * tagged union. Abort maps to `{ kind: 'aborted' }`.
 */
export async function postConfirm(
  req: ConfirmRequest,
  opts: PostConfirmOptions = {},
): Promise<ConfirmCallResult> {
  const { signal, getToken, fetchImpl = globalThis.fetch } = opts;

  if (signal?.aborted) {
    return abortResult();
  }

  let headers: Record<string, string>;
  try {
    // Missing token → same as 401 (sign-in), never "failed" (#23 / page 5:48).
    if (getToken) {
      const token = await getToken();
      if (!token) {
        return { kind: 'unauthorized' };
      }
      headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };
    } else {
      headers = await resolveAuthHeaders(undefined);
    }
  } catch (error: unknown) {
    if (signal?.aborted || isAbortError(error)) {
      return abortResult();
    }
    return { kind: 'unauthorized' };
  }

  const body = JSON.stringify({
    pendingActionId: req.pendingActionId,
    decision: req.decision,
  } satisfies { pendingActionId: string; decision: ConfirmDecision });

  let response: Response;
  try {
    response = await fetchImpl(getApiUrl('/chat/confirm'), {
      method: 'POST',
      headers,
      body,
      signal,
    });
  } catch (error: unknown) {
    if (signal?.aborted || isAbortError(error)) {
      return abortResult();
    }
    if (error instanceof TypeError) {
      return { kind: 'failed' };
    }
    return { kind: 'failed' };
  }

  if (signal?.aborted) {
    return abortResult();
  }

  if (response.status === 200) {
    const parsed = await readJsonBody(response);
    if (!isRecord(parsed) || typeof parsed.status !== 'string') {
      return { kind: 'failed', httpStatus: 200 };
    }
    const resultField = 'result' in parsed ? parseConfirmResult(parsed.result) : null;
    if (resultField === undefined) {
      return { kind: 'failed', httpStatus: 200 };
    }
    return {
      kind: 'ok',
      status: parsed.status as ConfirmStatus,
      result: resultField,
    };
  }

  if (response.status === 401) {
    return { kind: 'unauthorized' };
  }

  if (response.status === 404) {
    return { kind: 'not_found' };
  }

  const parsed = await readJsonBody(response);
  let code: string | undefined;
  let requestId: string | undefined;
  let decision: string | undefined;
  let result: ConfirmResult | null | undefined;

  if (isRecord(parsed)) {
    if (typeof parsed.requestId === 'string') {
      requestId = parsed.requestId;
    }
    if (isRecord(parsed.error)) {
      if (typeof parsed.error.code === 'string') {
        code = parsed.error.code;
      }
      if (typeof parsed.error.decision === 'string') {
        decision = parsed.error.decision;
      }
      if ('result' in parsed.error) {
        const parsedResult = parseConfirmResult(parsed.error.result);
        if (parsedResult !== undefined) {
          result = parsedResult;
        } else if (parsed.error.result === null) {
          result = null;
        }
      }
    }
  }

  if (response.status === 409) {
    if (code === 'ACTION_EXPIRED') {
      return { kind: 'expired' };
    }
    if (code === 'ACTION_ALREADY_DECIDED') {
      const already: {
        kind: 'already_decided';
        decision?: string;
        result?: ConfirmResult | null;
      } = { kind: 'already_decided' };
      if (decision !== undefined) {
        already.decision = decision;
      }
      if (result !== undefined) {
        already.result = result;
      }
      return already;
    }
    return {
      kind: 'failed',
      httpStatus: 409,
      code,
      requestId,
    };
  }

  if (parsed === undefined) {
    return {
      kind: 'failed',
      httpStatus: response.status,
      requestId,
    };
  }

  return {
    kind: 'failed',
    httpStatus: response.status,
    code,
    requestId,
  };
}
