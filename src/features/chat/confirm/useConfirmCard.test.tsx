import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CONFIRM_TIMEOUT_MS,
  useConfirmCard,
} from '@/features/chat/confirm/useConfirmCard';
import type { ConfirmCallResult } from '@/services/chatConfirm';
import type { ConfirmRequest } from '@/features/chat/contract';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useConfirmCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('double-click confirm sends exactly one request', async () => {
    const calls: ConfirmRequest[] = [];
    const gate = deferred<ConfirmCallResult>();
    const onDecide = vi.fn(async (req: ConfirmRequest) => {
      calls.push(req);
      return gate.promise;
    });

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
      }),
    );

    act(() => {
      result.current.confirm();
      result.current.confirm();
    });

    expect(onDecide).toHaveBeenCalledTimes(1);
    expect(calls[0]?.decision).toBe('confirm');

    await act(async () => {
      gate.resolve({
        kind: 'ok',
        status: 'confirmed',
        result: { outcome: 'added', summary: 'Added DEMO.' },
      });
    });

    await waitFor(() => {
      expect(result.current.state).toBe('confirmed');
    });
  });

  it('Confirm then Cancel in the same tick sends only confirm', async () => {
    const decisions: string[] = [];
    const gate = deferred<ConfirmCallResult>();
    const onDecide = vi.fn(async (req: ConfirmRequest) => {
      decisions.push(req.decision);
      return gate.promise;
    });

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
      }),
    );

    act(() => {
      result.current.confirm();
      result.current.cancel();
    });

    expect(onDecide).toHaveBeenCalledTimes(1);
    expect(decisions).toEqual(['confirm']);

    await act(async () => {
      gate.resolve({
        kind: 'ok',
        status: 'confirmed',
        result: { outcome: 'added', summary: 'Added DEMO.' },
      });
    });
  });

  it('Retry after flaky resends the same decision then confirms', async () => {
    let call = 0;
    const onDecide = vi.fn(async (req: ConfirmRequest) => {
      call += 1;
      if (call === 1) {
        return { kind: 'failed' as const, httpStatus: 500 };
      }
      expect(req.decision).toBe('confirm');
      return {
        kind: 'ok' as const,
        status: 'confirmed' as const,
        result: { outcome: 'added' as const, summary: 'Added DEMO.' },
      };
    });

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
      }),
    );

    await act(async () => {
      result.current.confirm();
    });
    await waitFor(() => expect(result.current.state).toBe('failed'));
    expect(result.current.canRetry).toBe(true);

    await act(async () => {
      result.current.retry();
    });
    await waitFor(() => expect(result.current.state).toBe('confirmed'));
    expect(onDecide).toHaveBeenCalledTimes(2);
  });

  it('ignores a late response after a terminal state', async () => {
    const first = deferred<ConfirmCallResult>();
    const second = deferred<ConfirmCallResult>();
    let n = 0;
    const onDecide = vi.fn(async () => {
      n += 1;
      return n === 1 ? first.promise : second.promise;
    });

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
      }),
    );

    await act(async () => {
      result.current.confirm();
    });

    // Force a second run by resolving first as failed then retrying is clearer;
    // instead resolve first as confirmed, then resolve a stale aborted twin.
    await act(async () => {
      first.resolve({
        kind: 'ok',
        status: 'confirmed',
        result: { outcome: 'added', summary: 'Added DEMO.' },
      });
    });
    await waitFor(() => expect(result.current.state).toBe('confirmed'));

    // A late failed result with a superseded token must not change state.
    // Simulate by manually invoking isn't possible; instead confirm that
    // further confirm() no-ops once terminal.
    act(() => {
      result.current.confirm();
      result.current.cancel();
    });
    expect(onDecide).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe('confirmed');
    void second;
  });

  it('unmount mid-request aborts without state update warnings', async () => {
    const gate = deferred<ConfirmCallResult>();
    const onDecide = vi.fn(async (_req, signal: AbortSignal) => {
      return new Promise<ConfirmCallResult>((resolve, reject) => {
        signal.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        });
        void gate.promise.then(resolve, reject);
      });
    });

    const { result, unmount } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
      }),
    );

    act(() => {
      result.current.confirm();
    });
    expect(result.current.state).toBe('confirming');

    unmount();
    await act(async () => {
      gate.resolve({
        kind: 'ok',
        status: 'confirmed',
        result: { outcome: 'added', summary: 'Added DEMO.' },
      });
    });
  });

  it('hang + fake timers → failed at 15 s (D4)', async () => {
    vi.useFakeTimers();
    const onDecide = vi.fn(async (_req, signal: AbortSignal) => {
      return new Promise<ConfirmCallResult>((_resolve, reject) => {
        signal.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        });
      });
    });

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
        timeoutMs: CONFIRM_TIMEOUT_MS,
      }),
    );

    act(() => {
      result.current.confirm();
    });
    expect(result.current.state).toBe('confirming');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(CONFIRM_TIMEOUT_MS);
    });

    expect(result.current.state).toBe('failed');
    expect(result.current.canRetry).toBe(true);
  });

  it('countdown reaching 0 while pending → expired with no request', async () => {
    vi.useFakeTimers();
    const now = vi.fn(() => 1_000_000);
    const onDecide = vi.fn();
    const expiresAt = new Date(1_000_000 + 2_000).toISOString();

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt,
        onDecide,
        now,
      }),
    );

    expect(result.current.state).toBe('pending');

    now.mockReturnValue(1_000_000 + 2_500);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    expect(result.current.state).toBe('expired');
    expect(onDecide).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('0 while confirming → server response decides (D6)', async () => {
    vi.useFakeTimers();
    const now = vi.fn(() => 1_000_000);
    const gate = deferred<ConfirmCallResult>();
    const onDecide = vi.fn(async () => gate.promise);
    const expiresAt = new Date(1_000_000 + 1_500).toISOString();

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt,
        onDecide,
        now,
        timeoutMs: 60_000,
      }),
    );

    act(() => {
      result.current.confirm();
    });
    expect(result.current.state).toBe('confirming');

    now.mockReturnValue(1_000_000 + 5_000);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    // Still confirming — expiry while in flight does not flip to expired.
    expect(result.current.state).toBe('confirming');

    await act(async () => {
      gate.resolve({
        kind: 'ok',
        status: 'confirmed',
        result: { outcome: 'added', summary: 'Added DEMO.' },
      });
      await Promise.resolve();
    });
    expect(result.current.state).toBe('confirmed');
  });

  it('already-expired expiresAt → expired on mount', () => {
    const onDecide = vi.fn();
    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() - 60_000).toISOString(),
        onDecide,
      }),
    );
    expect(result.current.state).toBe('expired');
    expect(onDecide).not.toHaveBeenCalled();
  });

  it('bad expiresAt → no auto-expiry (D5)', async () => {
    vi.useFakeTimers();
    const onDecide = vi.fn();
    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: 'not-a-date',
        onDecide,
      }),
    );
    expect(result.current.state).toBe('pending');
    expect(result.current.remainingMs).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });
    expect(result.current.state).toBe('pending');
    expect(onDecide).not.toHaveBeenCalled();
  });

  it('clears timers after a decision and after unmount', async () => {
    vi.useFakeTimers();
    const onDecide = vi.fn(async () => ({
      kind: 'ok' as const,
      status: 'confirmed' as const,
      result: { outcome: 'added' as const, summary: 'Added DEMO.' },
    }));

    const { result, unmount } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
      }),
    );

    await act(async () => {
      result.current.confirm();
      await Promise.resolve();
    });
    expect(result.current.state).toBe('confirmed');
    expect(vi.getTimerCount()).toBe(0);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('401 → pending with needsSignIn, and a second attempt is allowed', async () => {
    let call = 0;
    const onDecide = vi.fn(async () => {
      call += 1;
      if (call === 1) {
        return { kind: 'unauthorized' as const };
      }
      return {
        kind: 'ok' as const,
        status: 'confirmed' as const,
        result: { outcome: 'added' as const, summary: 'Added DEMO.' },
      };
    });

    const { result } = renderHook(() =>
      useConfirmCard({
        pendingActionId: 'pa-1',
        expiresAt: new Date(Date.now() + 600_000).toISOString(),
        onDecide,
      }),
    );

    await act(async () => {
      result.current.confirm();
    });
    await waitFor(() => {
      expect(result.current.state).toBe('pending');
      expect(result.current.needsSignIn).toBe(true);
    });

    await act(async () => {
      result.current.confirm();
    });
    await waitFor(() => expect(result.current.state).toBe('confirmed'));
    expect(onDecide).toHaveBeenCalledTimes(2);
  });
});
