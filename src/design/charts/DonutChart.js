import React, { useId, useMemo, useState } from 'react';
import { ALLOCATION_COLORS } from './chartTheme';

/**
 * Mercury-style donut: thin ring + center metric; legend lives beside, not on slices.
 */
export function DonutChart({
  data = [],
  valueKey = 'value',
  nameKey = 'name',
  colors = ALLOCATION_COLORS,
  size = 160,
  thickness = 18,
  formatValue,
  emptyLabel = 'No data',
}) {
  const gradId = useId();
  const [activeIndex, setActiveIndex] = useState(null);

  const { slices, total } = useMemo(() => {
    const rows = (data || [])
      .map((row, index) => ({
        name: row[nameKey],
        value: Number(row[valueKey]) || 0,
        color: row.color || colors[index % colors.length],
        raw: row,
      }))
      .filter((row) => row.value > 0);

    const sum = rows.reduce((acc, row) => acc + row.value, 0);
    let angle = -Math.PI / 2;
    const built = rows.map((row) => {
      const portion = sum > 0 ? row.value / sum : 0;
      const start = angle;
      const end = angle + portion * Math.PI * 2;
      angle = end;
      return { ...row, portion, start, end, percentage: portion * 100 };
    });
    return { slices: built, total: sum };
  }, [data, valueKey, nameKey, colors]);

  if (!slices.length) {
    return (
      <div
        className="flex items-center justify-center text-sm text-cp-muted"
        style={{ width: size, height: size }}
      >
        {emptyLabel}
      </div>
    );
  }

  const r = size / 2;
  const inner = r - thickness;
  const active = activeIndex != null ? slices[activeIndex] : null;
  const centerLabel = active
    ? active.name
    : 'Total';
  const centerValue = active
    ? (formatValue ? formatValue(active.value, active) : `${active.percentage.toFixed(1)}%`)
    : (formatValue ? formatValue(total) : `${total.toLocaleString()}`);

  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--cp-border)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--cp-border)" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <circle cx={r} cy={r} r={(r + inner) / 2} fill="none" stroke={`url(#${gradId})`} strokeWidth={thickness} />
        {slices.map((slice, index) => {
          const path = donutSegment(r, r, r - 1, inner, slice.start, slice.end);
          const isActive = activeIndex === index;
          return (
            <path
              key={`${slice.name}-${index}`}
              d={path}
              fill={slice.color}
              opacity={activeIndex == null || isActive ? 1 : 0.45}
              className="transition-opacity duration-150 cursor-pointer"
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
            />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-cp-muted truncate max-w-full">
          {centerLabel}
        </p>
        <p className="text-[15px] font-medium text-cp-text tabular-nums tracking-tight mt-0.5 truncate max-w-full">
          {centerValue}
        </p>
      </div>
    </div>
  );
}

function donutSegment(cx, cy, outer, inner, start, end) {
  const large = end - start > Math.PI ? 1 : 0;
  const ox1 = cx + Math.cos(start) * outer;
  const oy1 = cy + Math.sin(start) * outer;
  const ox2 = cx + Math.cos(end) * outer;
  const oy2 = cy + Math.sin(end) * outer;
  const ix1 = cx + Math.cos(end) * inner;
  const iy1 = cy + Math.sin(end) * inner;
  const ix2 = cx + Math.cos(start) * inner;
  const iy2 = cy + Math.sin(start) * inner;
  return [
    `M ${ox1} ${oy1}`,
    `A ${outer} ${outer} 0 ${large} 1 ${ox2} ${oy2}`,
    `L ${ix1} ${iy1}`,
    `A ${inner} ${inner} 0 ${large} 0 ${ix2} ${iy2}`,
    'Z',
  ].join(' ');
}

export function AllocationLegend({
  data = [],
  valueKey = 'value',
  nameKey = 'name',
  colors = ALLOCATION_COLORS,
  formatValue,
  formatPercent,
}) {
  const total = data.reduce((sum, row) => sum + (Number(row[valueKey]) || 0), 0);

  return (
    <ul className="space-y-2 w-full">
      {data.map((row, index) => {
        const value = Number(row[valueKey]) || 0;
        const pct = total > 0 ? (value / total) * 100 : 0;
        const color = row.color || colors[index % colors.length];
        return (
          <li
            key={`${row[nameKey]}-${index}`}
            className="flex items-center justify-between gap-3 py-2 border-b border-cp-border last:border-0"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="text-[14px] font-medium text-cp-text truncate">{row[nameKey]}</span>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <p className="text-[14px] font-medium text-cp-text">
                {formatValue ? formatValue(value, row) : value.toLocaleString()}
              </p>
              {(() => {
                const pctLabel = formatPercent
                  ? formatPercent(pct, row)
                  : `${pct.toFixed(1)}%`;
                if (pctLabel == null || pctLabel === false) return null;
                return <p className="text-[12px] text-cp-muted">{pctLabel}</p>;
              })()}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
