import { useId, useState } from 'react';
import type { AssistantStatus, ToolTraceRow } from '@/features/chat/chatState';
import {
  formatToolDuration,
  rowDisplayState,
  rowLabel,
  rowSrText,
  traceSummary,
  type RowDisplayState,
} from '@/features/chat/trace/toolTraceView';
import { AppIcon, type AppIconName } from '@/design/Icons';
import { getPalette } from '@/design/tokens';
import { useSystemTheme } from '@/hooks/useSystemTheme';

export type ToolTracePanelProps = {
  rows: ToolTraceRow[];
  messageStatus: AssistantStatus;
  /** Scoped with message id so Retry remounts fresh state via parent `key`. */
  attemptKey: string;
};

function iconForState(state: RowDisplayState): {
  name: AppIconName;
  spin: boolean;
  colorKey: 'accent' | 'gain' | 'loss' | 'textSecondary';
} {
  switch (state) {
    case 'running':
      return { name: 'spinner', spin: true, colorKey: 'accent' };
    case 'ok':
      return { name: 'check', spin: false, colorKey: 'gain' };
    case 'warning':
      return { name: 'warning', spin: false, colorKey: 'loss' };
    case 'interrupted':
      return { name: 'close', spin: false, colorKey: 'textSecondary' };
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}

export function ToolTracePanel(props: ToolTracePanelProps) {
  if (props.rows.length === 0) {
    return null;
  }
  return <ToolTracePanelBody {...props} />;
}

function ToolTracePanelBody({
  rows,
  messageStatus,
  attemptKey,
}: ToolTracePanelProps) {
  const listId = useId();
  const [theme] = useSystemTheme();
  const palette = getPalette(theme);
  // Parent keys this component on attemptKey; local choice starts null each run.
  const [userChoice, setUserChoice] = useState<boolean | null>(null);
  const expanded = userChoice ?? messageStatus === 'streaming';
  const summary = traceSummary(rows, messageStatus);

  return (
    <div className="mt-2 text-[13px] text-cp-text" data-attempt-key={attemptKey}>
      <button
        type="button"
        aria-expanded={expanded}
        {...(expanded ? { 'aria-controls': listId } : {})}
        onClick={() => setUserChoice(!expanded)}
        className="flex w-full min-h-11 items-center justify-between gap-2 rounded-cp px-1 py-1 text-left text-cp-muted hover:text-cp-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
      >
        <span>{summary}</span>
        <AppIcon
          name="chevronDown"
          size={16}
          color="currentColor"
          className={`shrink-0 motion-safe:transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>
      {expanded ? (
        <ul id={listId} className="mt-1 space-y-1.5 px-1">
          {rows.map((row) => {
            const state = rowDisplayState(row, messageStatus);
            const icon = iconForState(state);
            const label = rowLabel(row);
            const duration =
              state === 'ok' || state === 'warning'
                ? formatToolDuration(row.ms)
                : null;
            return (
              <li
                key={row.toolCallId}
                className="flex items-start gap-2 min-w-0"
              >
                <AppIcon
                  name={icon.name}
                  size={16}
                  color={palette[icon.colorKey]}
                  className={`mt-0.5 shrink-0 ${icon.spin ? 'motion-safe:animate-spin' : ''}`}
                />
                <span className="min-w-0 flex-1 break-words" aria-hidden="true">
                  {label}
                </span>
                {duration ? (
                  <span
                    className="shrink-0 tabular-nums text-cp-muted"
                    aria-hidden="true"
                  >
                    {duration}
                  </span>
                ) : null}
                <span className="sr-only">{rowSrText(row, state)}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
