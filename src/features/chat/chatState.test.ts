import { describe, expect, it } from 'vitest';
import {
  createAssistantMessage,
  createTurnState,
  reduceStreamEvent,
  resetAssistantForRetry,
  type ChatTurnState,
} from '@/features/chat/chatState';
import type { ChatStreamEvent } from '@/services/chat';
import { netWorthChart } from '@/features/chat/mocks/fixtures';

function apply(state: ChatTurnState, events: ChatStreamEvent[]): ChatTurnState {
  return events.reduce((acc, event) => reduceStreamEvent(acc, event), state);
}

function fresh(): ChatTurnState {
  return createTurnState(createAssistantMessage('a1', 'hello'));
}

describe('reduceStreamEvent', () => {
  it('handles every page-3 event type', () => {
    const state = apply(fresh(), [
      {
        type: 'meta',
        seq: 1,
        conversationId: 'c1',
        messageId: 'm1',
        model: 'mock',
      },
      { type: 'text_delta', seq: 2, text: 'Hello ' },
      {
        type: 'tool_start',
        seq: 3,
        toolCallId: 't1',
        name: 'get_holdings',
        label: 'Reading your holdings',
      },
      { type: 'tool_end', seq: 4, toolCallId: 't1', status: 'ok', ms: 10 },
      { type: 'chart', seq: 5, chart: netWorthChart },
      {
        type: 'pending_action',
        seq: 6,
        pendingActionId: 'p1',
        actionType: 'add_to_watchlist',
        summary: 'Add ACME',
        expiresAt: '2026-10-20T12:00:00.000Z',
      },
      { type: 'text_delta', seq: 7, text: 'world' },
      { type: 'heartbeat', seq: 8 },
      {
        type: 'usage',
        seq: 9,
        inputTokens: 1,
        outputTokens: 2,
        costUsd: 0.01,
      },
      { type: 'error', seq: 10, code: 'MODEL_ERROR', message: 'boom' },
      { type: 'done', seq: 11, stopReason: 'error' },
    ]);

    expect(state.conversationId).toBe('c1');
    expect(state.messageId).toBe('m1');
    expect(state.model).toBe('mock');
    expect(state.assistant.segments).toEqual([
      { kind: 'text', text: 'Hello ' },
      { kind: 'chart', chart: netWorthChart },
      {
        kind: 'pending_action',
        pendingActionId: 'p1',
        actionType: 'add_to_watchlist',
        summary: 'Add ACME',
        expiresAt: '2026-10-20T12:00:00.000Z',
      },
      { kind: 'text', text: 'world' },
    ]);
    expect(state.assistant.toolTrace).toEqual([
      {
        toolCallId: 't1',
        name: 'get_holdings',
        label: 'Reading your holdings',
        status: 'ok',
        ms: 10,
      },
    ]);
    expect(state.assistant.usage).toEqual({
      inputTokens: 1,
      outputTokens: 2,
      costUsd: 0.01,
    });
    expect(state.assistant.streamError).toEqual({
      code: 'MODEL_ERROR',
      message: 'boom',
    });
    expect(state.assistant.status).toBe('error');
    expect(state.assistant.stopReason).toBe('error');
  });

  it('matches toolCallId when ends arrive in reverse order', () => {
    const state = apply(fresh(), [
      {
        type: 'tool_start',
        seq: 1,
        toolCallId: 'a',
        name: 'get_holdings',
        label: 'Reading your holdings',
      },
      {
        type: 'tool_start',
        seq: 2,
        toolCallId: 'b',
        name: 'get_fx_rates',
        label: 'Checking exchange rates',
      },
      { type: 'tool_end', seq: 3, toolCallId: 'b', status: 'error', ms: 5 },
      { type: 'tool_end', seq: 4, toolCallId: 'a', status: 'ok', ms: 9 },
    ]);

    expect(state.assistant.toolTrace.map((row) => row.toolCallId)).toEqual([
      'a',
      'b',
    ]);
    expect(state.assistant.toolTrace[0]?.status).toBe('ok');
    expect(state.assistant.toolTrace[1]?.status).toBe('error');
  });

  it('accepts meta at seq 0 and records conversationId and messageId', () => {
    const state = reduceStreamEvent(fresh(), {
      type: 'meta',
      seq: 0,
      conversationId: 'conv-live',
      messageId: 'msg-live',
      model: 'claude',
    });
    expect(state.conversationId).toBe('conv-live');
    expect(state.messageId).toBe('msg-live');
    expect(state.model).toBe('claude');
    expect(state.lastSeq).toBe(0);
  });

  it('drops events with seq <= last seen', () => {
    let state = apply(fresh(), [{ type: 'text_delta', seq: 5, text: 'ok' }]);
    state = reduceStreamEvent(state, { type: 'text_delta', seq: 5, text: 'dup' });
    state = reduceStreamEvent(state, { type: 'text_delta', seq: 4, text: 'old' });
    expect(state.assistant.segments).toEqual([{ kind: 'text', text: 'ok' }]);
    expect(state.lastSeq).toBe(5);
  });

  it('ignores unknown event types but advances seq', () => {
    const state = apply(fresh(), [
      { type: 'text_delta', seq: 1, text: 'a' },
      { type: 'future_thing', seq: 2, foo: true },
      { type: 'text_delta', seq: 3, text: 'b' },
    ]);
    expect(state.assistant.segments).toEqual([{ kind: 'text', text: 'ab' }]);
    expect(state.lastSeq).toBe(3);
  });

  it.each([
    ['end_turn', 'done'],
    ['max_tokens', 'done'],
    ['content_filtered', 'done'],
    ['error', 'error'],
    ['something_new', 'done'],
    ['tool_use', 'done'],
  ] as const)('stopReason %s → status %s', (stopReason, status) => {
    const state = apply(fresh(), [
      { type: 'text_delta', seq: 1, text: 'partial' },
      { type: 'done', seq: 2, stopReason },
    ]);
    expect(state.assistant.status).toBe(status);
    expect(state.assistant.stopReason).toBe(
      stopReason === 'something_new' || stopReason === 'tool_use'
        ? 'end_turn'
        : stopReason,
    );
    expect(state.assistant.streamError).toBeUndefined();
  });

  it('max_tokens adds no error', () => {
    const state = apply(fresh(), [
      { type: 'text_delta', seq: 1, text: 'cut' },
      {
        type: 'text_delta',
        seq: 2,
        text: '\n\n_(Answer was cut short. Ask me to continue.)_',
      },
      { type: 'done', seq: 3, stopReason: 'max_tokens' },
    ]);
    expect(state.assistant.status).toBe('done');
    expect(state.assistant.streamError).toBeUndefined();
    expect(state.assistant.notice).toBeUndefined();
  });

  it('accepts an unknown stream error code without dropping the event', () => {
    const state = apply(fresh(), [
      { type: 'text_delta', seq: 1, text: 'partial' },
      {
        type: 'error',
        seq: 2,
        code: 'FUTURE_ERROR_CODE',
        message: 'Server said something new.',
      },
      {
        type: 'usage',
        seq: 3,
        inputTokens: 1,
        outputTokens: 1,
        costUsd: 0,
      },
      { type: 'done', seq: 4, stopReason: 'error' },
    ]);

    expect(state.assistant.segments).toEqual([{ kind: 'text', text: 'partial' }]);
    expect(state.assistant.streamError).toEqual({
      code: 'FUTURE_ERROR_CODE',
      message: 'Server said something new.',
    });
    expect(state.assistant.notice).toBe('Something went wrong. Try again.');
    expect(state.assistant.status).toBe('error');
    expect(state.lastSeq).toBe(4);
  });

  it('keeps a single row when tool_start is duplicated for the same id', () => {
    const state = apply(fresh(), [
      {
        type: 'tool_start',
        seq: 1,
        toolCallId: 't1',
        name: 'get_holdings',
        label: 'Reading your holdings',
      },
      {
        type: 'tool_start',
        seq: 2,
        toolCallId: 't1',
        name: 'get_holdings',
        label: 'Reading your holdings again',
      },
    ]);

    expect(state.assistant.toolTrace).toHaveLength(1);
    expect(state.assistant.toolTrace[0]).toMatchObject({
      toolCallId: 't1',
      label: 'Reading your holdings again',
      status: 'running',
    });
  });

  it('stores an unknown tool_end.status as-is', () => {
    const state = apply(fresh(), [
      {
        type: 'tool_start',
        seq: 1,
        toolCallId: 't1',
        name: 'get_holdings',
        label: 'Reading your holdings',
      },
      {
        type: 'tool_end',
        seq: 2,
        toolCallId: 't1',
        status: 'skipped',
        ms: 9,
      },
    ]);

    expect(state.assistant.toolTrace[0]?.status).toBe('skipped');
    expect(state.assistant.toolTrace[0]?.ms).toBe(9);
  });

  it('starts attempt at 0 and increments it on retry reset', () => {
    const created = createAssistantMessage('a1', 'hello');
    expect(created.attempt).toBe(0);
    const once = resetAssistantForRetry(created);
    expect(once.attempt).toBe(1);
    const twice = resetAssistantForRetry(once);
    expect(twice.attempt).toBe(2);
    expect(twice.toolTrace).toEqual([]);
  });

  it('normalizes stream chart payloads via normalizeChart (missing series)', () => {
    const state = apply(fresh(), [
      {
        type: 'chart',
        seq: 1,
        chart: {
          chartId: 'stream-1',
          kind: 'net_worth',
          type: 'line',
          title: 'Stream chart',
          range: '3M',
          defaultCurrency: 'USD',
          valueFormat: 'currency',
          asOf: '2026-10-01',
          // series intentionally omitted — must be coerced to {}
        } as unknown as typeof netWorthChart,
      },
    ]);
    const segment = state.assistant.segments[0];
    expect(segment?.kind).toBe('chart');
    if (segment?.kind === 'chart') {
      expect(segment.chart.series).toEqual({});
      expect(segment.chart.rangeOptions).toEqual([]);
      expect(segment.chart.chartId).toBe('stream-1');
    }
  });

  it('renders a chart_error segment for stream payloads missing chartId or type', () => {
    const withGood = apply(fresh(), [
      { type: 'chart', seq: 1, chart: netWorthChart },
    ]);
    const afterEmpty = apply(withGood, [
      {
        type: 'chart',
        seq: 2,
        chart: {
          title: 'Broken stream chart',
          asOf: '2026-10-01',
        } as unknown as typeof netWorthChart,
      },
    ]);
    expect(afterEmpty.assistant.segments).toHaveLength(2);
    expect(afterEmpty.assistant.segments[0]?.kind).toBe('chart');
    const errorSeg = afterEmpty.assistant.segments[1];
    expect(errorSeg).toEqual({
      kind: 'chart_error',
      title: 'Broken stream chart',
      asOf: '2026-10-01',
    });
  });

  it('updates an existing pending_action by pendingActionId instead of duplicating', () => {
    const state = apply(fresh(), [
      {
        type: 'pending_action',
        seq: 1,
        pendingActionId: 'pa-1',
        actionType: 'add_to_watchlist',
        summary: 'Add ACME',
        expiresAt: '2026-10-20T12:00:00.000Z',
      },
      {
        type: 'pending_action',
        seq: 2,
        pendingActionId: 'pa-1',
        actionType: 'add_to_watchlist',
        summary: 'Add ACME (updated)',
        expiresAt: '2026-10-20T13:00:00.000Z',
      },
      {
        type: 'pending_action',
        seq: 3,
        pendingActionId: 'pa-2',
        actionType: 'remove_from_watchlist',
        summary: 'Remove BETA',
        expiresAt: '2026-10-20T14:00:00.000Z',
      },
    ]);
    const pending = state.assistant.segments.filter(
      (segment) => segment.kind === 'pending_action',
    );
    expect(pending).toHaveLength(2);
    expect(pending[0]).toMatchObject({
      pendingActionId: 'pa-1',
      summary: 'Add ACME (updated)',
      expiresAt: '2026-10-20T13:00:00.000Z',
    });
    expect(pending[1]).toMatchObject({ pendingActionId: 'pa-2' });
  });
});
