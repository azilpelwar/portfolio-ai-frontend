import type { AssistantStatus, ToolTraceRow } from '@/features/chat/chatState';

export type RowDisplayState = 'running' | 'ok' | 'warning' | 'interrupted';

const FALLBACK_LABEL = 'Working on a step';

export function rowDisplayState(
  row: ToolTraceRow,
  messageStatus: AssistantStatus,
): RowDisplayState {
  if (row.status === 'ok') {
    return 'ok';
  }
  if (row.status === 'error') {
    return 'warning';
  }
  if (row.status === 'running') {
    return messageStatus === 'streaming' ? 'running' : 'interrupted';
  }
  // Unknown tool_end.status → warning (never look like success).
  return 'warning';
}

/** Human label only — never the raw tool `name`. */
export function rowLabel(row: Pick<ToolTraceRow, 'label'>): string {
  const trimmed = row.label.trim();
  return trimmed.length > 0 ? trimmed : FALLBACK_LABEL;
}

/**
 * Finished-row duration only; invalid / missing ms → null.
 * Round to the display unit first, then pick the unit (D5).
 */
export function formatToolDuration(ms: unknown): string | null {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) {
    return null;
  }
  if (Math.round(ms) < 1000) {
    return `${Math.round(ms)} ms`;
  }
  const tenths = Math.round(ms / 100);
  if (tenths < 600) {
    return `${(tenths / 10).toFixed(1)} s`;
  }
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} min ${seconds} s`;
}

export function traceSummary(
  rows: ToolTraceRow[],
  messageStatus: AssistantStatus,
): string {
  const total = rows.length;
  if (messageStatus === 'streaming') {
    const finished = rows.filter((row) => row.status !== 'running').length;
    return `Working… ${finished} of ${total} steps done`;
  }

  const toolWord = total === 1 ? 'tool' : 'tools';
  let summary = `Used ${total} ${toolWord}`;

  const warningCount = rows.filter(
    (row) => rowDisplayState(row, messageStatus) === 'warning',
  ).length;
  const interruptedCount = rows.filter(
    (row) => rowDisplayState(row, messageStatus) === 'interrupted',
  ).length;

  if (warningCount > 0) {
    summary += `, ${warningCount} with a warning`;
  }
  if (interruptedCount > 0) {
    summary += `, ${interruptedCount} didn't finish`;
  }
  return summary;
}

export function rowSrText(row: ToolTraceRow, state: RowDisplayState): string {
  const label = rowLabel(row);
  switch (state) {
    case 'ok': {
      const duration = formatToolDuration(row.ms);
      return duration
        ? `${label}: completed in ${duration}`
        : `${label}: completed`;
    }
    case 'warning':
      return `${label}: failed`;
    case 'running':
      return `${label}: in progress`;
    case 'interrupted':
      return `${label}: didn't finish`;
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}
