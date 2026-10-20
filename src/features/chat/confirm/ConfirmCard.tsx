import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { ConfirmRequest } from '@/features/chat/contract';
import {
  formatCountdown,
  parseExpiresAt,
  type ConfirmCardState,
} from '@/features/chat/confirm/confirmView';
import {
  useConfirmCard,
  type DecideAction,
} from '@/features/chat/confirm/useConfirmCard';
import type { ConfirmCallResult } from '@/services/chatConfirm';
import { AppIcon, type AppIconName } from '@/design/Icons';
import { getPalette } from '@/design/tokens';
import { useSystemTheme } from '@/hooks/useSystemTheme';

function isTerminalState(state: ConfirmCardState): boolean {
  return (
    state === 'confirmed' ||
    state === 'cancelled' ||
    state === 'expired' ||
    state === 'failed'
  );
}

export type ConfirmCardProps = {
  pendingActionId: string;
  actionType: string;
  summary: string;
  expiresAt: string;
  onDecide: DecideAction;
  /** Injectable clock for tests. */
  now?: () => number;
  timeoutMs?: number;
};

function statusIcon(
  state: ConfirmCardState,
): { name: AppIconName; colorKey: 'gain' | 'loss' | 'textSecondary' | 'accent' } | null {
  switch (state) {
    case 'confirmed':
      return { name: 'check', colorKey: 'gain' };
    case 'cancelled':
      return { name: 'close', colorKey: 'textSecondary' };
    case 'expired':
    case 'failed':
      return { name: 'warning', colorKey: 'loss' };
    case 'pending':
    case 'confirming':
      return null;
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}

function formatExpiresAtLocal(expiresAt: string): string | null {
  const ms = parseExpiresAt(expiresAt);
  if (ms === null) {
    return null;
  }
  return new Date(ms).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ConfirmCard({
  pendingActionId,
  actionType: _actionType,
  summary,
  expiresAt,
  onDecide,
  now,
  timeoutMs,
}: ConfirmCardProps) {
  // actionType is intentionally unused for copy — card text always comes from summary.
  void _actionType;

  const titleId = useId();
  const descId = useId();
  const statusLineRef = useRef<HTMLElement | null>(null);
  const setStatusLineRef = (node: HTMLElement | null): void => {
    statusLineRef.current = node;
  };
  const prevStateRef = useRef<ConfirmCardState | null>(null);
  const [theme] = useSystemTheme();
  const palette = getPalette(theme);

  const card = useConfirmCard({
    pendingActionId,
    expiresAt,
    onDecide,
    now,
    timeoutMs,
  });

  const displaySummary =
    summary.trim().length > 0 ? summary : 'Pending action';
  const expiresLocal = formatExpiresAtLocal(expiresAt);
  const expiryAvailable = parseExpiresAt(expiresAt) !== null;
  const buttonsEnabled = card.state === 'pending';
  const icon = statusIcon(card.state);
  const busy = card.state === 'confirming';

  const confirmLabel =
    busy && card.sentDecision === 'confirm' ? 'Confirming…' : 'Confirm';
  const cancelLabel =
    busy && card.sentDecision === 'cancel' ? 'Cancelling…' : 'Cancel';

  // After a decision, move focus off the now-disabled button (#23).
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = card.state;
    if (prev === null || prev === card.state) {
      return;
    }
    if (!isTerminalState(card.state) && card.state !== 'pending') {
      return;
    }
    if (isTerminalState(card.state) || card.needsSignIn) {
      requestAnimationFrame(() => {
        if (statusLineRef.current) {
          statusLineRef.current.focus();
          return;
        }
        const composer = document.querySelector<HTMLElement>(
          'textarea[aria-label="Message"]',
        );
        composer?.focus();
      });
    }
  }, [card.state, card.needsSignIn]);

  return (
    <section
      role="group"
      aria-labelledby={titleId}
      aria-describedby={descId}
      aria-busy={busy || undefined}
      className="mt-3 rounded-cp border border-cp-border bg-cp-canvas px-3 py-3 sm:px-4 min-w-0 max-w-full"
      data-pending-action-id={pendingActionId}
    >
      <h3
        id={titleId}
        className="text-[15px] font-medium text-cp-text tracking-tight"
      >
        Confirm this change
      </h3>

      <div id={descId} className="mt-1 space-y-1">
        <p className="text-[15px] leading-relaxed text-cp-text">{displaySummary}</p>
        {expiresLocal ? (
          <p className="text-xs text-cp-muted">Expires at {expiresLocal}</p>
        ) : (
          <p className="text-xs text-cp-muted">Expiry time unavailable</p>
        )}
      </div>

      {card.state === 'pending' || card.state === 'confirming' ? (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-cp-muted">
          {expiryAvailable && card.remainingMs !== null ? (
            <span className="inline-flex items-center gap-1 tabular-nums" aria-hidden="true">
              <AppIcon name="clock" size={14} color={palette.textSecondary} />
              Expires in {formatCountdown(card.remainingMs)}
            </span>
          ) : null}
        </div>
      ) : null}

      {icon ? (
        <div
          ref={setStatusLineRef}
          tabIndex={-1}
          className="mt-3 flex items-start gap-2 text-[15px] text-cp-text outline-none focus-visible:ring-2 focus-visible:ring-primary-300 rounded-sm"
          data-testid={`confirm-status-${card.state}`}
        >
          <AppIcon
            name={icon.name}
            size={18}
            color={palette[icon.colorKey]}
          />
          <span>{card.text || (card.state === 'cancelled' ? 'Cancelled' : card.state)}</span>
        </div>
      ) : null}

      {card.needsSignIn ? (
        <p
          ref={!icon ? setStatusLineRef : undefined}
          tabIndex={-1}
          className="mt-2 text-sm text-cp-muted outline-none focus-visible:ring-2 focus-visible:ring-primary-300 rounded-sm"
        >
          Your session has expired.{' '}
          <Link
            to="/login"
            className="text-cp-accent underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300 rounded-sm"
          >
            Sign in
          </Link>
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {(card.state === 'pending' || card.state === 'confirming') && (
          <>
            <button
              type="button"
              onClick={card.confirm}
              disabled={!buttonsEnabled}
              aria-disabled={!buttonsEnabled}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-cp bg-cp-accent px-4 py-2.5 text-[15px] font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
            >
              {busy && card.sentDecision === 'confirm' ? (
                <AppIcon
                  name="spinner"
                  size={16}
                  color="currentColor"
                  className="motion-safe:animate-spin"
                />
              ) : null}
              {confirmLabel}
            </button>
            <button
              type="button"
              onClick={card.cancel}
              disabled={!buttonsEnabled}
              aria-disabled={!buttonsEnabled}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-cp border border-cp-border bg-transparent px-4 py-2.5 text-[15px] font-medium text-cp-text hover:border-primary-300 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
            >
              {busy && card.sentDecision === 'cancel' ? (
                <AppIcon
                  name="spinner"
                  size={16}
                  color="currentColor"
                  className="motion-safe:animate-spin"
                />
              ) : null}
              {cancelLabel}
            </button>
          </>
        )}

        {card.canRetry ? (
          <button
            type="button"
            onClick={card.retry}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-cp border border-cp-border bg-transparent px-4 py-2.5 text-[15px] font-medium text-cp-text hover:border-primary-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
          >
            Retry
          </button>
        ) : null}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {card.announcement}
      </p>
    </section>
  );
}

/** Re-export for tests that call onDecide directly. */
export type { ConfirmCallResult, ConfirmRequest };
