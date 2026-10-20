import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

vi.mock('@/lib/api/auth', () => ({
  getAuthHeaders: async () => ({
    Authorization: 'Bearer default-token',
    'Content-Type': 'application/json',
  }),
  getFreshAuthHeaders: async () => ({
    Authorization: 'Bearer default-token',
    'Content-Type': 'application/json',
  }),
}));

import { postConfirm } from '@/services/chatConfirm';

describe('postConfirm', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('POSTs to /chat/confirm with pendingActionId/decision and auth headers', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({
        status: 'confirmed',
        result: { outcome: 'added', summary: 'Added DEMO.' },
      }),
    );

    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      {
        fetchImpl: fetchImpl as unknown as typeof fetch,
        getToken: async () => 'bearer-token',
      },
    );

    expect(result).toEqual({
      kind: 'ok',
      status: 'confirmed',
      result: { outcome: 'added', summary: 'Added DEMO.' },
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const call = fetchImpl.mock.calls[0] as unknown as [
      string,
      RequestInit | undefined,
    ];
    const [url, init] = call;
    expect(url).toBe('https://api.example.com/chat/confirm');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toEqual({
      Authorization: 'Bearer bearer-token',
      'Content-Type': 'application/json',
    });
    expect(JSON.parse(String(init?.body))).toEqual({
      pendingActionId: 'pa-1',
      decision: 'confirm',
    });
  });

  it('returns ok with null result for cancelled', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ status: 'cancelled', result: null }),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'cancel' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({
      kind: 'ok',
      status: 'cancelled',
      result: null,
    });
  });

  it('returns ok carrying an unknown 200 status', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ status: 'pending', result: null }),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({
      kind: 'ok',
      status: 'pending',
      result: null,
    });
  });

  it('returns already_decided for 409 ACTION_ALREADY_DECIDED', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(
        {
          error: {
            code: 'ACTION_ALREADY_DECIDED',
            message: 'This action was already confirmed.',
            decision: 'confirmed',
            result: { outcome: 'added', summary: 'Added DEMO.' },
          },
          requestId: 'req-1',
        },
        { status: 409 },
      ),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'cancel' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({
      kind: 'already_decided',
      decision: 'confirmed',
      result: { outcome: 'added', summary: 'Added DEMO.' },
    });
  });

  it('returns expired for 409 ACTION_EXPIRED', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(
        {
          error: { code: 'ACTION_EXPIRED', message: 'Expired' },
          requestId: 'req-1',
        },
        { status: 409 },
      ),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({ kind: 'expired' });
  });

  it('returns failed for an unknown 409 code', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(
        {
          error: { code: 'FOO', message: 'Conflict' },
          requestId: 'req-1',
        },
        { status: 409 },
      ),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({
      kind: 'failed',
      httpStatus: 409,
      code: 'FOO',
      requestId: 'req-1',
    });
  });

  it('returns not_found for 404', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(
        {
          error: { code: 'ACTION_NOT_FOUND', message: 'Missing' },
          requestId: 'req-1',
        },
        { status: 404 },
      ),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-other', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({ kind: 'not_found' });
  });

  it('returns unauthorized for 401', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(
        {
          error: { code: 'UNAUTHORIZED', message: 'Unauthorized' },
          requestId: 'req-1',
        },
        { status: 401 },
      ),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({ kind: 'unauthorized' });
  });

  it('returns failed for a non-JSON 500', async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response('<html>err</html>', {
          status: 500,
          headers: { 'Content-Type': 'text/html' },
        }),
    );
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({ kind: 'failed', httpStatus: 500 });
  });

  it('returns failed for a network TypeError', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({ kind: 'failed' });
  });

  it('returns unauthorized when getToken yields null (never failed)', async () => {
    const fetchImpl = vi.fn();
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      {
        fetchImpl: fetchImpl as unknown as typeof fetch,
        getToken: async () => null,
      },
    );
    expect(result).toEqual({ kind: 'unauthorized' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('returns unauthorized when getToken yields undefined', async () => {
    const fetchImpl = vi.fn();
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      {
        fetchImpl: fetchImpl as unknown as typeof fetch,
        getToken: async () => undefined as unknown as string | null,
      },
    );
    expect(result).toEqual({ kind: 'unauthorized' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('returns failed for an invalid 200 body', async () => {
    const fetchImpl = vi.fn(async () => Response.json({ nope: true }));
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({ kind: 'failed', httpStatus: 200 });
  });

  it('returns aborted when the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchImpl = vi.fn();
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      {
        fetchImpl: fetchImpl as unknown as typeof fetch,
        signal: controller.signal,
      },
    );
    expect(result).toEqual({ kind: 'aborted' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('returns aborted when fetch throws AbortError', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new DOMException('The operation was aborted.', 'AbortError');
    });
    const result = await postConfirm(
      { pendingActionId: 'pa-1', decision: 'confirm' },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(result).toEqual({ kind: 'aborted' });
  });
});
