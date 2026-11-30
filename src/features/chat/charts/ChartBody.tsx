import {
  AllocationLegend,
  ALLOCATION_COLORS,
  BarList,
  DonutChart,
  TimeSeriesChart,
} from '@/design/charts';
import { AppIcon } from '@/design/Icons';
import { getPalette } from '@/design/tokens';
import type { ChartPayload } from '@/features/chat/contract';
import {
  footnotesForChart,
  formatChartValue,
  groupPieSlices,
  isSeriesEmpty,
  resolveTimeSeriesValueFormat,
  toBenchmarkPoints,
  toLinePoints,
} from '@/features/chat/charts/chartFormat';
import { useSystemTheme } from '@/hooks/useSystemTheme';

export type ChartBodyProps = {
  chart: ChartPayload;
  currency: string;
};

function UnknownTypeFallback({
  chart,
}: {
  chart: ChartPayload;
}) {
  return (
    <div className="rounded-cp border border-cp-border bg-cp-canvas px-3 py-4 text-sm text-cp-muted">
      <p className="text-cp-text font-medium">{chart.title}</p>
      <p className="mt-1">This chart type isn&apos;t supported yet.</p>
      {chart.asOf ? (
        <p className="mt-2 text-xs">As of {chart.asOf}</p>
      ) : null}
      {footnotesForChart(chart).map((note) => (
        <p key={note} className="mt-1 text-xs">
          {note}
        </p>
      ))}
    </div>
  );
}

export function ChartBody({ chart, currency }: ChartBodyProps) {
  const [theme] = useSystemTheme();
  const palette = getPalette(theme);
  const empty = isSeriesEmpty(chart, currency);
  const footnotes = footnotesForChart(chart);

  if (chart.type !== 'line' && chart.type !== 'pie' && chart.type !== 'bar') {
    return <UnknownTypeFallback chart={chart} />;
  }

  if (empty) {
    return (
      <div className="rounded-cp border border-cp-border bg-cp-canvas px-3 py-6 text-center text-sm text-cp-muted">
        <p>No data for this range</p>
        {footnotes.map((note) => (
          <p key={note} className="mt-2 text-xs">
            {note}
          </p>
        ))}
      </div>
    );
  }

  const points = chart.series[currency] ?? [];
  const formatOpts = {
    currency,
    valueFormat: chart.valueFormat,
    kind: chart.kind,
  };

  if (chart.type === 'line') {
    const linePoints = toLinePoints(points);
    // D8: net_worth_vs_benchmark → two percent lines; benchmark only where b is present.
    const benchmarkPoints =
      chart.kind === 'net_worth_vs_benchmark'
        ? toBenchmarkPoints(points)
        : [];
    const valueFormat = resolveTimeSeriesValueFormat(chart);
    const positive =
      linePoints.length < 2
        ? true
        : linePoints[linePoints.length - 1]!.value >= linePoints[0]!.value;

    return (
      <TimeSeriesChart
        data={linePoints}
        height={220}
        currency={currency}
        positive={positive}
        valueFormat={valueFormat}
        indianAxis={currency === 'INR' && valueFormat === 'currency'}
        pointMarkers={linePoints.length === 1}
        secondaryData={
          benchmarkPoints.length > 0 ? benchmarkPoints : undefined
        }
        className="min-w-0 max-w-full w-full"
      />
    );
  }

  if (chart.type === 'pie') {
    const slices = groupPieSlices(points);
    return (
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
        <DonutChart
          data={slices}
          valueKey="value"
          nameKey="name"
          colors={ALLOCATION_COLORS}
          formatValue={(value) => formatChartValue(value, formatOpts)}
          size={160}
        />
        <AllocationLegend
          data={slices}
          valueKey="value"
          nameKey="name"
          colors={ALLOCATION_COLORS}
          formatValue={(value) => formatChartValue(value, formatOpts)}
        />
      </div>
    );
  }

  // bar — holdings_bar is current value (unsigned/neutral). Signed gain/loss
  // styling is reserved for real changes (e.g. deferred gain ranking).
  const valueBars = chart.kind === 'holdings_bar';
  const rows = points.map((point) => {
    if (valueBars) {
      return {
        label: point.x,
        value: point.y,
        color: palette.accent,
        secondary: null as string | null,
      };
    }
    const positive = point.y >= 0;
    return {
      label: point.x,
      value: point.y,
      color: positive ? palette.gain : palette.loss,
      secondary: positive ? 'up' : 'down',
    };
  });

  return (
    <BarList
      data={rows}
      formatValue={(value) => {
        if (valueBars) {
          return formatChartValue(value, formatOpts);
        }
        const sign = value > 0 ? '+' : value < 0 ? '−' : '';
        const abs = formatChartValue(Math.abs(value), formatOpts);
        return `${sign}${abs}`;
      }}
      formatSecondary={
        valueBars
          ? undefined
          : (row) => {
              const up = row.secondary === 'up';
              return (
                <span
                  className="inline-flex items-center gap-1"
                  style={{ color: up ? palette.gain : palette.loss }}
                >
                  <AppIcon
                    name={up ? 'arrowUp' : 'arrowDown'}
                    size={12}
                    color="currentColor"
                  />
                  <span aria-hidden="true">{up ? '+' : '−'}</span>
                </span>
              );
            }
      }
      emptyLabel="No data for this range"
    />
  );
}
