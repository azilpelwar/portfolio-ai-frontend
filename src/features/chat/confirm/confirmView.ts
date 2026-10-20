/**
 * Pure helpers for the confirm card: result → state mapping, countdown, a11y.
 */
import type { ConfirmDecision } from '@/features/chat/contract';
import type { ConfirmCallResult } from '@/services/chatConfirm';

export type ConfirmCardState =
  | 'pending'
  | 'confirming'
  | 'confirmed'
  | 'cancelled'
  | 'expired'
  | 'failed';

export type CardOutcome = {
  state: ConfirmCardState;
  text: string;
  canRetry: boolean;
  needsSignIn: boolean;
};

const ONE_MINUTE_MS = 60_000;

function cancelledText(summary: string | undefined | null): string {
  if (summary && summary.length > 0) {
    return `Cancelled. ${summary}`;
  }
  return 'Cancelled';
}

function confirmedText(summary: string | undefined | null): string {
  if (summary && summary.length > 0) {
    return summary;
  }
  return 'Confirmed';
}

/**
 * Map a POST /chat/confirm call result to card UI state (page 3 + D1–D3, D8, D11).
 */
export function mapConfirmResult(
  r: ConfirmCallResult,
  sent: ConfirmDecision,
): CardOutcome {
  switch (r.kind) {
    case 'ok': {
      if (r.status === 'confirmed') {
        return {
          state: 'confirmed',
          text: confirmedText(r.result?.summary),
          canRetry: false,
          needsSignIn: false,
        };
      }
      if (r.status === 'cancelled') {
        return {
          state: 'cancelled',
          text: cancelledText(r.result?.summary),
          canRetry: false,
          needsSignIn: false,
        };
      }
      // Unknown 200 status → failed + Retry (D3). Never look like success.
      return {
        state: 'failed',
        text: "Couldn't complete this. Try again.",
        canRetry: true,
        needsSignIn: false,
      };
    }
    case 'already_decided': {
      let decision: 'confirmed' | 'cancelled';
      if (r.decision === 'confirmed' || r.decision === 'cancelled') {
        decision = r.decision;
      } else {
        // Missing or unknown decision → infer opposite of what was just sent (D2).
        decision = sent === 'confirm' ? 'cancelled' : 'confirmed';
      }

      if (r.result === undefined || r.result === null) {
        return {
          state: decision,
          text:
            decision === 'confirmed' ? 'Already confirmed' : 'Already cancelled',
          canRetry: false,
          needsSignIn: false,
        };
      }

      if (decision === 'confirmed') {
        return {
          state: 'confirmed',
          text: confirmedText(r.result.summary),
          canRetry: false,
          needsSignIn: false,
        };
      }
      return {
        state: 'cancelled',
        text: cancelledText(r.result.summary),
        canRetry: false,
        needsSignIn: false,
      };
    }
    case 'expired':
      return {
        state: 'expired',
        text: 'Expired — ask again',
        canRetry: false,
        needsSignIn: false,
      };
    case 'unauthorized':
      return {
        state: 'pending',
        text: 'Your session has expired.',
        canRetry: false,
        needsSignIn: true,
      };
    case 'not_found':
      return {
        state: 'failed',
        text: 'This action is no longer available',
        canRetry: false,
        needsSignIn: false,
      };
    case 'failed':
      return {
        state: 'failed',
        text: "Couldn't complete this. Try again.",
        canRetry: true,
        needsSignIn: false,
      };
    case 'aborted':
      // Caller distinguishes timeout vs unmount; default is no UI change.
      return {
        state: 'pending',
        text: '',
        canRetry: false,
        needsSignIn: false,
      };
    default: {
      const _exhaustive: never = r;
      return _exhaustive;
    }
  }
}

/** Parse ISO expiry; null when unparseable (D5). */
export function parseExpiresAt(iso: string): number | null {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) {
    return null;
  }
  return ms;
}

export function remainingMs(expiresAtMs: number, nowMs: number): number {
  return expiresAtMs - nowMs;
}

/**
 * Format remaining ms as `m:ss`, clamped at `0:00`.
 * Above 60 minutes → `h:mm:ss`.
 */
export function formatCountdown(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  const ss = String(seconds).padStart(2, '0');

  if (hours > 0) {
    const mm = String(minutes).padStart(2, '0');
    return `${hours}:${mm}:${ss}`;
  }
  return `${minutes}:${ss}`;
}

/**
 * Announce only when crossing the 60 s or 0 s thresholds (never per tick).
 */
export function expiryAnnouncement(
  prevMs: number,
  nextMs: number,
): 'one_minute' | 'expired' | null {
  if (prevMs > 0 && nextMs <= 0) {
    return 'expired';
  }
  if (prevMs > ONE_MINUTE_MS && nextMs <= ONE_MINUTE_MS) {
    return 'one_minute';
  }
  return null;
}

export function stateLabel(state: ConfirmCardState): string {
  switch (state) {
    case 'pending':
      return 'Pending';
    case 'confirming':
      return 'Confirming…';
    case 'confirmed':
      return 'Confirmed';
    case 'cancelled':
      return 'Cancelled';
    case 'expired':
      return 'Expired';
    case 'failed':
      return 'Failed';
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}

/** Screen-reader announcement text for a committed state (D7). */
export function stateAnnouncement(
  state: ConfirmCardState,
  text: string,
  sentDecision: ConfirmDecision | null,
): string {
  switch (state) {
    case 'confirming':
      return sentDecision === 'cancel' ? 'Cancelling…' : 'Confirming…';
    case 'confirmed':
      return text ? `Confirmed: ${text}` : 'Confirmed';
    case 'cancelled':
      return 'Cancelled';
    case 'expired':
      return 'Expired — ask again';
    case 'failed':
      return text || "Couldn't complete this. Try again.";
    case 'pending':
      return text;
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}
