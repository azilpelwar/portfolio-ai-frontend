/**
 * Chat API contract types (plain TypeScript).
 *
 * Source of truth: Notion page 3 ("API Contract"). When page 3 and Backend's
 * `portfolio-ai-backend/src/agent/contract.ts` differ, page 3 wins.
 *
 * Diff 1 (StopReason): page 3 uses
 * `'end_turn' | 'max_tokens' | 'content_filtered' | 'error'`.
 * `tool_use` is not valid in `done` (tracked backend #11).
 *
 * Diff 2 (ApiError.error): page 3 adds optional
 * `decision?: 'confirmed' | 'cancelled'` and
 * `result?: { outcome: ConfirmOutcome; summary: string } | null`
 * for `ACTION_ALREADY_DECIDED` (tracked backend #26).
 */

export type DisplayCurrency = 'USD' | 'CAD' | 'INR';

export type ActionType =
  | 'add_to_watchlist'
  | 'remove_from_watchlist'
  | 'save_memory'
  | 'forget_memory';

export type StopReason = 'end_turn' | 'max_tokens' | 'content_filtered' | 'error';

export type StreamErrorCode = 'TURN_TIMEOUT' | 'MODEL_ERROR' | 'TOOL_LIMIT' | 'INTERNAL';

export type PreStreamErrorCode =
  | 'INVALID_INPUT'
  | 'UNAUTHORIZED'
  | 'CONVERSATION_NOT_FOUND'
  | 'USAGE_LIMIT'
  | 'CHAT_DISABLED';

export type ChartKind =
  | 'net_worth'
  | 'holding_price'
  | 'holding_value'
  | 'allocation'
  | 'holdings_bar'
  | 'fx_rate'
  | 'net_worth_vs_benchmark';

export type ChartType = 'line' | 'bar' | 'pie';

export type ChartRange = '1W' | '1M' | '3M' | '6M' | '1Y';

export type ValueFormat = 'currency' | 'percent';

export type ConfirmOutcome =
  | 'added'
  | 'removed'
  | 'already_exists'
  | 'not_found'
  | 'saved'
  | 'forgotten';

export type ConfirmDecision = 'confirm' | 'cancel';

export type ConfirmStatus = 'confirmed' | 'cancelled';

export type SeriesPoint = {
  x: string;
  y: number;
  /** Benchmark % — only for net_worth_vs_benchmark. */
  b?: number;
};

// page 3, not yet published by backend
export type ChartPayload = {
  chartId: string;
  kind: ChartKind;
  type: ChartType;
  title: string;
  range: ChartRange | null;
  rangeOptions: ChartRange[];
  params: {
    symbol?: string;
    groupBy?: string;
  };
  defaultCurrency: DisplayCurrency;
  series: Partial<Record<DisplayCurrency, SeriesPoint[]>>;
  valueFormat: ValueFormat;
  asOf: string;
  footnotes: string[];
};

export type ChatRequest = {
  conversationId?: string;
  message: string;
  displayCurrency?: DisplayCurrency;
};

export type ConfirmResult = {
  outcome: ConfirmOutcome;
  summary: string;
};

// page 3, not yet published by backend
export type ConfirmRequest = {
  pendingActionId: string;
  decision: ConfirmDecision;
};

// page 3, not yet published by backend
export type ConfirmResponse = {
  status: ConfirmStatus;
  result: ConfirmResult;
};

// page 3, not yet published by backend
export type GetChartResponse = {
  chart: ChartPayload;
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    resetAt?: string;
    /** Present only for ACTION_ALREADY_DECIDED (Diff 2). */
    decision?: ConfirmStatus;
    /** Present only for ACTION_ALREADY_DECIDED (Diff 2). null when cancelled. */
    result?: ConfirmResult | null;
  };
  requestId: string;
};

// page 3, not yet published by backend
export type MetaEvent = {
  type: 'meta';
  seq: number;
  conversationId: string;
  messageId: string;
  model: string;
};

export type TextDeltaEvent = {
  type: 'text_delta';
  seq: number;
  text: string;
};

// page 3, not yet published by backend
export type ToolStartEvent = {
  type: 'tool_start';
  seq: number;
  toolCallId: string;
  name: string;
  label: string;
};

// page 3, not yet published by backend
export type ToolEndEvent = {
  type: 'tool_end';
  seq: number;
  toolCallId: string;
  status: 'ok' | 'error';
  ms: number;
};

// page 3, not yet published by backend
export type ChartEvent = {
  type: 'chart';
  seq: number;
  chart: ChartPayload;
};

// page 3, not yet published by backend
export type PendingActionEvent = {
  type: 'pending_action';
  seq: number;
  pendingActionId: string;
  actionType: string;
  summary: string;
  expiresAt: string;
};

// page 3, not yet published by backend
export type HeartbeatEvent = {
  type: 'heartbeat';
  seq: number;
};

// page 3, not yet published by backend
export type UsageEvent = {
  type: 'usage';
  seq: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
};

// page 3, not yet published by backend
export type StreamErrorEvent = {
  type: 'error';
  seq: number;
  code: StreamErrorCode | string;
  message: string;
};

export type DoneEvent = {
  type: 'done';
  seq: number;
  stopReason: StopReason | string;
};

export type StreamEvent =
  | MetaEvent
  | TextDeltaEvent
  | ToolStartEvent
  | ToolEndEvent
  | ChartEvent
  | PendingActionEvent
  | HeartbeatEvent
  | UsageEvent
  | StreamErrorEvent
  | DoneEvent;
