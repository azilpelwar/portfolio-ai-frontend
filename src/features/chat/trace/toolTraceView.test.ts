import { describe, expect, it } from 'vitest';
import type { AssistantStatus, ToolTraceRow } from '@/features/chat/chatState';
import {
  formatToolDuration,
  rowDisplayState,
  rowLabel,
  rowSrText,
  traceSummary,
} from '@/features/chat/trace/toolTraceView';

function row(partial: Partial<ToolTraceRow> & Pick<ToolTraceRow, 'status'>): ToolTraceRow {
  return {
    toolCallId: partial.toolCallId ?? 't1',
    name: partial.name ?? 'get_holdings',
    label: partial.label ?? 'Reading your holdings',
    status: partial.status,
    ms: partial.ms,
  };
}

describe('rowDisplayState', () => {
  it('maps ok and error', () => {
    expect(rowDisplayState(row({ status: 'ok' }), 'streaming')).toBe('ok');
    expect(rowDisplayState(row({ status: 'error' }), 'streaming')).toBe('warning');
  });

  it('keeps running only while the message is streaming', () => {
    expect(rowDisplayState(row({ status: 'running' }), 'streaming')).toBe('running');
  });

  it.each([
    'done',
    'stopped',
    'connection_lost',
    'error',
  ] as const satisfies readonly AssistantStatus[])(
    'marks running as interrupted when message is %s',
    (status) => {
      expect(rowDisplayState(row({ status: 'running' }), status)).toBe('interrupted');
    },
  );

  it('treats unknown status as warning', () => {
    expect(rowDisplayState(row({ status: 'skipped' }), 'done')).toBe('warning');
    expect(rowDisplayState(row({ status: 'weird' }), 'streaming')).toBe('warning');
  });
});

describe('formatToolDuration', () => {
  it.each([
    [0, '0 ms'],
    [42, '42 ms'],
    [999, '999 ms'],
    [999.4, '999 ms'],
    [999.5, '1.0 s'],
    [999.6, '1.0 s'],
    [1000, '1.0 s'],
    [1234, '1.2 s'],
    [59_949, '59.9 s'],
    [59_950, '1 min 0 s'],
    [59_960, '1 min 0 s'],
    [60_000, '1 min 0 s'],
    [65_000, '1 min 5 s'],
    [119_499, '1 min 59 s'],
    [119_500, '2 min 0 s'],
  ] as const)('formats %s → %s', (ms, expected) => {
    expect(formatToolDuration(ms)).toBe(expected);
  });

  it('returns null for invalid values', () => {
    expect(formatToolDuration(-1)).toBeNull();
    expect(formatToolDuration(Number.NaN)).toBeNull();
    expect(formatToolDuration(Number.POSITIVE_INFINITY)).toBeNull();
    expect(formatToolDuration(undefined)).toBeNull();
    expect(formatToolDuration('42')).toBeNull();
  });
});

describe('rowLabel', () => {
  it('returns the trimmed label', () => {
    expect(rowLabel(row({ status: 'ok', label: '  Hello  ' }))).toBe('Hello');
  });

  it('falls back and never returns the tool name', () => {
    expect(rowLabel(row({ status: 'ok', label: '', name: 'get_holdings' }))).toBe(
      'Working on a step',
    );
    expect(rowLabel(row({ status: 'ok', label: '   ', name: 'secret_tool' }))).toBe(
      'Working on a step',
    );
    expect(rowLabel(row({ status: 'ok', label: '', name: 'secret_tool' }))).not.toBe(
      'secret_tool',
    );
  });
});

describe('traceSummary', () => {
  it('summarizes in-progress work while streaming', () => {
    const rows = [
      row({ toolCallId: 'a', status: 'ok' }),
      row({ toolCallId: 'b', status: 'running' }),
      row({ toolCallId: 'c', status: 'running' }),
    ];
    expect(traceSummary(rows, 'streaming')).toBe('Working… 1 of 3 steps done');
  });

  it('summarizes finished tools with warnings and interruptions', () => {
    const rows = [
      row({ toolCallId: 'a', status: 'ok' }),
      row({ toolCallId: 'b', status: 'error' }),
      row({ toolCallId: 'c', status: 'running' }),
    ];
    expect(traceSummary(rows, 'stopped')).toBe(
      "Used 3 tools, 1 with a warning, 1 didn't finish",
    );
  });

  it('uses singular tool wording', () => {
    expect(traceSummary([row({ status: 'ok' })], 'done')).toBe('Used 1 tool');
  });
});

describe('rowSrText', () => {
  it('announces each display state', () => {
    expect(rowSrText(row({ status: 'ok', ms: 42 }), 'ok')).toBe(
      'Reading your holdings: completed in 42 ms',
    );
    expect(rowSrText(row({ status: 'ok' }), 'ok')).toBe(
      'Reading your holdings: completed',
    );
    expect(rowSrText(row({ status: 'error' }), 'warning')).toBe(
      'Reading your holdings: failed',
    );
    expect(rowSrText(row({ status: 'running' }), 'running')).toBe(
      'Reading your holdings: in progress',
    );
    expect(rowSrText(row({ status: 'running' }), 'interrupted')).toBe(
      "Reading your holdings: didn't finish",
    );
  });

  it('renders a row without duration cleanly (no blank gap / NaN / 0 ms)', () => {
    const text = rowSrText(row({ status: 'ok', ms: undefined }), 'ok');
    expect(text).toBe('Reading your holdings: completed');
    expect(text).not.toMatch(/NaN|0 ms|:\s*$/);
    expect(formatToolDuration(undefined)).toBeNull();
  });
});
