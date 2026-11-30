import { useCallback, useEffect, useRef, useState } from 'react';
import type { ConfirmDecision, ConfirmRequest } from '@/features/chat/contract';
import {
  expiryAnnouncement,
  mapConfirmResult,
  parseExpiresAt,
  remainingMs as computeRemainingMs,
  stateAnnouncement,
  type ConfirmCardState,
} from '@/features/chat/confirm/confirmView';
import type { ConfirmCallResult } from '@/services/chatConfirm';
import { isAbortError } from '@/lib/api/errors';

export const CONFIRM_TIMEOUT_MS = 15_000;

export type DecideAction = (
  req: ConfirmRequest,
  signal: AbortSignal,
) => Promise<ConfirmCallResult>;

export type UseConfirmCardArgs = {
  pendingActionId: string;
  expiresAt: string;
  onDecide: DecideAction;
  /** Injectable clock for tests. Defaults to Date.now. */
  now?: () => number;
  /** Injectable confirm timeout (D4). Defaults to CONFIRM_TIMEOUT_MS. */
  timeoutMs?: number;
};

export type UseConfirmCardResult = {
  state: ConfirmCardState;
  sentDecision: ConfirmDecision | null;
  text: string;
  canRetry: boolean;
  needsSignIn: boolean;
  remainingMs: number | null;
  announcement: string;
  confirm: () => void;
  cancel: () => void;
  retry: () => void;
};

type CardSnapshot = {
  state: ConfirmCardState;
  sentDecision: ConfirmDecision | null;
  text: string;
  canRetry: boolean;
  needsSignIn: boolean;
  announcement: string;
};

function isTerminal(state: ConfirmCardState): boolean {
  return (
    state === 'confirmed' ||
    state === 'cancelled' ||
    state === 'expired'
  );
}

export function useConfirmCard({
  pendingActionId,
  expiresAt,
  onDecide,
  now = Date.now,
  timeoutMs = CONFIRM_TIMEOUT_MS,
}: UseConfirmCardArgs): UseConfirmCardResult {
  const expiresAtMs = parseExpiresAt(expiresAt);
  const initialRemaining =
    expiresAtMs === null ? null : computeRemainingMs(expiresAtMs, now());
  const startsExpired = initialRemaining !== null && initialRemaining <= 0;

  const [snapshot, setSnapshot] = useState<CardSnapshot>(() => {
    if (startsExpired) {
      return {
        state: 'expired',
        sentDecision: null,
        text: 'Expired — ask again',
        canRetry: false,
        needsSignIn: false,
        announcement: 'Expired — ask again',
      };
    }
    return {
      state: 'pending',
      sentDecision: null,
      text: '',
      canRetry: false,
      needsSignIn: false,
      announcement: '',
    };
  });

  const [remaining, setRemaining] = useState<number | null>(() =>
    startsExpired ? 0 : initialRemaining,
  );

  const inFlightRef = useRef(false);
  const requestTokenRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const timedOutRef = useRef(false);
  const stateRef = useRef(snapshot.state);
  const sentDecisionRef = useRef<ConfirmDecision | null>(snapshot.sentDecision);
  const mountedRef = useRef(true);
  const prevRemainingRef = useRef<number | null>(
    startsExpired ? 0 : initialRemaining,
  );

  useEffect(() => {
    stateRef.current = snapshot.state;
  }, [snapshot.state]);

  useEffect(() => {
    sentDecisionRef.current = snapshot.sentDecision;
  }, [snapshot.sentDecision]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      abortRef.current = null;
      inFlightRef.current = false;
    };
  }, []);

  // Countdown: single 1 s interval only while pending (D5/D6).
  useEffect(() => {
    if (snapshot.state !== 'pending') {
      return;
    }
    if (expiresAtMs === null) {
      return;
    }

    const tick = (): void => {
      if (stateRef.current !== 'pending') {
        return;
      }
      const next = computeRemainingMs(expiresAtMs, now());
      const prev = prevRemainingRef.current;
      prevRemainingRef.current = next;
      setRemaining(Math.max(0, next));

      if (prev !== null) {
        const crossed = expiryAnnouncement(prev, next);
        if (crossed === 'one_minute') {
          setSnapshot((s) =>
            s.state === 'pending'
              ? { ...s, announcement: '1 minute left to decide' }
              : s,
          );
        } else if (crossed === 'expired') {
          // Only flip to expired while still pending (D6: not while confirming).
          setSnapshot((s) => {
            if (s.state !== 'pending') {
              return s;
            }
            return {
              state: 'expired',
              sentDecision: s.sentDecision,
              text: 'Expired — ask again',
              canRetry: false,
              needsSignIn: false,
              announcement: 'Expired — ask again',
            };
          });
        }
      }

      if (next <= 0 && stateRef.current === 'pending') {
        setSnapshot((s) => {
          if (s.state !== 'pending') {
            return s;
          }
          return {
            state: 'expired',
            sentDecision: s.sentDecision,
            text: 'Expired — ask again',
            canRetry: false,
            needsSignIn: false,
            announcement: 'Expired — ask again',
          };
        });
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => {
      clearInterval(id);
    };
  }, [snapshot.state, expiresAtMs, now]);

  const commitOutcome = useCallback(
    (
      token: number,
      result: ConfirmCallResult,
      sent: ConfirmDecision,
    ): void => {
      if (!mountedRef.current) {
        return;
      }
      if (token !== requestTokenRef.current) {
        return;
      }
      if (isTerminal(stateRef.current)) {
        return;
      }

      // Timeout abort → failed (D4). Unmount/supersede abort → ignore.
      if (result.kind === 'aborted') {
        if (timedOutRef.current) {
          timedOutRef.current = false;
          inFlightRef.current = false;
          abortRef.current = null;
          setSnapshot({
            state: 'failed',
            sentDecision: sent,
            text: "Couldn't complete this. Try again.",
            canRetry: true,
            needsSignIn: false,
            announcement: "Couldn't complete this. Try again.",
          });
          return;
        }
        inFlightRef.current = false;
        abortRef.current = null;
        return;
      }

      const outcome = mapConfirmResult(result, sent);
      inFlightRef.current = false;
      abortRef.current = null;
      timedOutRef.current = false;

      setSnapshot({
        state: outcome.state,
        sentDecision: sent,
        text: outcome.text,
        canRetry: outcome.canRetry,
        needsSignIn: outcome.needsSignIn,
        announcement: stateAnnouncement(
          outcome.state,
          outcome.text,
          sent,
        ),
      });
    },
    [],
  );

  const runDecision = useCallback(
    async (decision: ConfirmDecision) => {
      // Synchronous guard before any await/setState (§1a.2).
      if (inFlightRef.current) {
        return;
      }
      if (isTerminal(stateRef.current)) {
        return;
      }

      inFlightRef.current = true;
      timedOutRef.current = false;

      const previous = abortRef.current;
      const controller = new AbortController();
      abortRef.current = controller;
      previous?.abort();

      const token = requestTokenRef.current + 1;
      requestTokenRef.current = token;

      sentDecisionRef.current = decision;
      setSnapshot({
        state: 'confirming',
        sentDecision: decision,
        text: '',
        canRetry: false,
        needsSignIn: false,
        announcement:
          decision === 'cancel' ? 'Cancelling…' : 'Confirming…',
      });

      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      if (timeoutMs > 0) {
        timeoutId = setTimeout(() => {
          timedOutRef.current = true;
          controller.abort();
        }, timeoutMs);
      }

      try {
        const result = await onDecide(
          { pendingActionId, decision },
          controller.signal,
        );
        if (timeoutId !== undefined) {
          clearTimeout(timeoutId);
        }
        commitOutcome(token, result, decision);
      } catch (error: unknown) {
        if (timeoutId !== undefined) {
          clearTimeout(timeoutId);
        }
        if (isAbortError(error)) {
          commitOutcome(token, { kind: 'aborted' }, decision);
          return;
        }
        commitOutcome(token, { kind: 'failed' }, decision);
      }
    },
    [commitOutcome, onDecide, pendingActionId, timeoutMs],
  );

  const confirm = useCallback(() => {
    if (stateRef.current !== 'pending') {
      return;
    }
    if (inFlightRef.current) {
      return;
    }
    void runDecision('confirm');
  }, [runDecision]);

  const cancel = useCallback(() => {
    if (stateRef.current !== 'pending') {
      return;
    }
    if (inFlightRef.current) {
      return;
    }
    void runDecision('cancel');
  }, [runDecision]);

  const retry = useCallback(() => {
    if (stateRef.current !== 'failed') {
      return;
    }
    if (!snapshot.canRetry) {
      return;
    }
    if (inFlightRef.current) {
      return;
    }
    const sent = sentDecisionRef.current;
    if (!sent) {
      return;
    }
    void runDecision(sent);
  }, [runDecision, snapshot.canRetry]);

  return {
    state: snapshot.state,
    sentDecision: snapshot.sentDecision,
    text: snapshot.text,
    canRetry: snapshot.canRetry,
    needsSignIn: snapshot.needsSignIn,
    remainingMs: remaining,
    announcement: snapshot.announcement,
    confirm,
    cancel,
    retry,
  };
}
