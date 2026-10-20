import type {
  ConfirmDecision,
  ConfirmOutcome,
  ConfirmRequest,
  ConfirmResult,
  ConfirmStatus,
} from '@/features/chat/contract';

export type ConfirmMockMode =
  | 'ok'
  | `outcome:${ConfirmOutcome}`
  | 'expired'
  | 'alreadyDecided:confirmed'
  | 'alreadyDecided:cancelled'
  | 'alreadyDecided:bare'
  | `409:${string}`
  | 'notFound'
  | 'unauthorized'
  | '400'
  | '500'
  | 'nonJson500'
  | 'network'
  | 'slow'
  | 'hang'
  | 'unknownStatus'
  | 'flaky';

export type CreateConfirmMockOptions = {
  delayMs?: number;
};

type StoredDecision = {
  status: ConfirmStatus;
  result: ConfirmResult | null;
  body: string;
};

const KNOWN_OUTCOMES: ConfirmOutcome[] = [
  'added',
  'removed',
  'already_exists',
  'not_found',
  'saved',
  'forgotten',
];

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

function waitUntilAborted(signal?: AbortSignal): Promise<never> {
  return new Promise((_resolve, reject) => {
    if (!signal) {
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

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function errorEnvelope(
  status: number,
  code: string,
  message: string,
  extra?: {
    decision?: string;
    result?: ConfirmResult | null;
  },
): Response {
  const error: {
    code: string;
    message: string;
    decision?: string;
    result?: ConfirmResult | null;
  } = { code, message };
  if (extra?.decision !== undefined) {
    error.decision = extra.decision;
  }
  if (extra && 'result' in extra) {
    error.result = extra.result ?? null;
  }
  return jsonResponse(status, {
    error,
    requestId: 'req-mock-confirm',
  });
}

function outcomeSummary(outcome: ConfirmOutcome): string {
  switch (outcome) {
    case 'added':
      return 'Added DEMO to your watchlist.';
    case 'removed':
      return 'Removed DEMO from your watchlist.';
    case 'already_exists':
      return 'DEMO is already on your watchlist.';
    case 'not_found':
      return 'DEMO was not on your watchlist.';
    case 'saved':
      return 'Saved that preference to memory.';
    case 'forgotten':
      return 'Forgot that memory.';
    default:
      return `Completed with outcome ${outcome}.`;
  }
}

function parseOutcomeMode(mode: string): ConfirmOutcome | null {
  if (!mode.startsWith('outcome:')) {
    return null;
  }
  const value = mode.slice('outcome:'.length);
  if ((KNOWN_OUTCOMES as string[]).includes(value)) {
    return value as ConfirmOutcome;
  }
  // Allow unknown outcomes for open-union testing.
  return value.length > 0 ? (value as ConfirmOutcome) : null;
}

/**
 * Abort-aware confirm mock matching page 3. Stateful `ok` / `outcome:*` modes
 * store the first decision per pendingActionId for idempotent repeats.
 */
export function createConfirmMock(
  mode: ConfirmMockMode = 'ok',
  opts: CreateConfirmMockOptions = {},
): (req: ConfirmRequest, init?: RequestInit) => Promise<Response> {
  const delayMs = opts.delayMs ?? 0;
  const store = new Map<string, StoredDecision>();
  let flakyCalls = 0;

  return async (req: ConfirmRequest, init?: RequestInit): Promise<Response> => {
    const signal = init?.signal ?? undefined;
    if (signal?.aborted) {
      throw new DOMException('The operation was aborted.', 'AbortError');
    }

    if (mode === 'hang') {
      await waitUntilAborted(signal);
      throw new DOMException('The operation was aborted.', 'AbortError');
    }

    if (mode === 'network') {
      throw new TypeError('Failed to fetch');
    }

    const effectiveDelay = mode === 'slow' ? Math.max(delayMs, 2000) : delayMs;
    if (effectiveDelay > 0) {
      await sleep(effectiveDelay, signal);
    }

    if (mode === 'flaky') {
      flakyCalls += 1;
      if (flakyCalls === 1) {
        return errorEnvelope(500, 'INTERNAL', 'Internal error');
      }
      // Fall through to ok behaviour.
    }

    if (mode === 'expired') {
      return errorEnvelope(409, 'ACTION_EXPIRED', 'This action has expired.');
    }

    if (mode === 'alreadyDecided:confirmed') {
      return errorEnvelope(
        409,
        'ACTION_ALREADY_DECIDED',
        'This action was already confirmed.',
        {
          decision: 'confirmed',
          result: {
            outcome: 'added',
            summary: 'Added DEMO to your watchlist.',
          },
        },
      );
    }

    if (mode === 'alreadyDecided:cancelled') {
      return errorEnvelope(
        409,
        'ACTION_ALREADY_DECIDED',
        'This action was already cancelled.',
        {
          decision: 'cancelled',
          result: null,
        },
      );
    }

    if (mode === 'alreadyDecided:bare') {
      return errorEnvelope(
        409,
        'ACTION_ALREADY_DECIDED',
        'This action was already decided.',
      );
    }

    if (mode.startsWith('409:')) {
      const code = mode.slice('409:'.length) || 'UNKNOWN';
      return errorEnvelope(409, code, `Conflict: ${code}`);
    }

    if (mode === 'notFound') {
      return errorEnvelope(404, 'ACTION_NOT_FOUND', 'Action not found.');
    }

    if (mode === 'unauthorized') {
      return errorEnvelope(401, 'UNAUTHORIZED', 'Unauthorized');
    }

    if (mode === '400') {
      return errorEnvelope(400, 'INVALID_INPUT', 'Invalid input');
    }

    if (mode === '500') {
      return errorEnvelope(500, 'INTERNAL', 'Internal error');
    }

    if (mode === 'nonJson500') {
      return new Response('<html>error</html>', {
        status: 500,
        headers: { 'Content-Type': 'text/html' },
      });
    }

    if (mode === 'unknownStatus') {
      return jsonResponse(200, { status: 'pending', result: null });
    }

    // ok / outcome:* / flaky (after first) — stateful per pendingActionId
    const outcomeMode = parseOutcomeMode(mode);
    const confirmOutcome: ConfirmOutcome = outcomeMode ?? 'added';

    const existing = store.get(req.pendingActionId);
    if (existing) {
      const same =
        (req.decision === 'confirm' && existing.status === 'confirmed') ||
        (req.decision === 'cancel' && existing.status === 'cancelled');
      if (same) {
        return new Response(existing.body, {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return errorEnvelope(
        409,
        'ACTION_ALREADY_DECIDED',
        existing.status === 'confirmed'
          ? 'This action was already confirmed.'
          : 'This action was already cancelled.',
        {
          decision: existing.status,
          result: existing.result,
        },
      );
    }

    const decision: ConfirmDecision = req.decision;
    let status: ConfirmStatus;
    let result: ConfirmResult | null;

    if (decision === 'confirm') {
      status = 'confirmed';
      result = {
        outcome: confirmOutcome,
        summary: outcomeSummary(confirmOutcome),
      };
    } else {
      status = 'cancelled';
      result = null;
    }

    const payload = { status, result };
    const body = JSON.stringify(payload);
    store.set(req.pendingActionId, { status, result, body });
    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
}

const CONFIRM_MOCK_MODES: ConfirmMockMode[] = [
  'ok',
  'outcome:added',
  'outcome:removed',
  'outcome:already_exists',
  'outcome:not_found',
  'outcome:saved',
  'outcome:forgotten',
  'expired',
  'alreadyDecided:confirmed',
  'alreadyDecided:cancelled',
  'alreadyDecided:bare',
  'notFound',
  'unauthorized',
  '400',
  '500',
  'nonJson500',
  'network',
  'slow',
  'hang',
  'unknownStatus',
  'flaky',
];

/** Parse `?mockConfirm=` query values. */
export function parseMockConfirmParam(value: string): ConfirmMockMode | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if ((CONFIRM_MOCK_MODES as string[]).includes(trimmed)) {
    return trimmed as ConfirmMockMode;
  }
  if (trimmed.startsWith('409:') && trimmed.length > 4) {
    return trimmed as ConfirmMockMode;
  }
  if (trimmed.startsWith('outcome:') && trimmed.length > 8) {
    return trimmed as ConfirmMockMode;
  }
  return null;
}
