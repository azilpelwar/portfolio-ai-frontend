import type { ReactNode } from 'react';

/**
 * Horizontal ranked bars — hairline rows, single fill color, no chart chrome.
 * Prefer this over SVG bar charts for winners / holdings.
 */
export interface BarListRow {
  label: string;
  subtitle?: string;
  value: number;
  color?: string;
  secondary?: string | null;
}

interface BarListProps {
  data?: BarListRow[];
  labelKey?: keyof BarListRow;
  valueKey?: keyof BarListRow;
  maxValue?: number;
  formatValue?: (value: number, row: BarListRow) => string;
  /** Optional secondary line; may return a React node (additive, strings still work). */
  formatSecondary?: (row: BarListRow) => ReactNode;
  secondaryKey?: keyof BarListRow;
  color?: string;
  emptyLabel?: string;
}

export function BarList({
  data = [],
  labelKey = 'label',
  valueKey = 'value',
  maxValue,
  formatValue,
  formatSecondary,
  secondaryKey,
  color = 'var(--cp-accent)',
  emptyLabel = 'No data',
}: BarListProps) {
  if (!data.length) {
    return <p className="text-sm text-cp-muted py-8 text-center">{emptyLabel}</p>;
  }

  const peak =
    maxValue ??
    Math.max(
      ...data.map((row) => Math.abs(Number(row[valueKey]) || 0)),
      0
    );

  return (
    <ul className="space-y-3">
      {data.map((row, index) => {
        const value = Number(row[valueKey]) || 0;
        const width = peak > 0 ? Math.min(100, (Math.abs(value) / peak) * 100) : 0;
        const barColor = row.color || color;
        const secondary = secondaryKey
          ? row[secondaryKey]
          : formatSecondary
            ? formatSecondary(row)
            : null;

        return (
          <li key={`${String(row[labelKey])}-${index}`}>
            <div className="flex items-baseline justify-between gap-3 mb-1.5">
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-cp-text truncate">{row[labelKey]}</p>
                {row.subtitle ? (
                  <p className="text-[12px] text-cp-muted truncate">{row.subtitle}</p>
                ) : null}
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <p className="text-[14px] font-medium text-cp-text">
                  {formatValue ? formatValue(value, row) : value.toLocaleString()}
                </p>
                {secondary != null && secondary !== '' ? (
                  <p className="text-[12px] text-cp-muted">{secondary}</p>
                ) : null}
              </div>
            </div>
            <div className="h-1.5 rounded-full bg-cp-canvas border border-cp-border overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-500 ease-out"
                style={{
                  width: `${width}%`,
                  backgroundColor: barColor,
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
