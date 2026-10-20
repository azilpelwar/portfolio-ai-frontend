/**
 * Inline fallback when a chart cannot be shown (render error, or a stream
 * `chart` event missing chartId/type). Shared by ChartRenderBoundary and the
 * stream path so both surfaces stay identical.
 */

export type ChartErrorFallbackProps = {
  title?: string;
  asOf?: string;
};

export function ChartErrorFallback({
  title = 'Chart',
  asOf,
}: ChartErrorFallbackProps) {
  return (
    <div
      className="rounded-cp border border-cp-border bg-cp-canvas px-3 py-4 text-sm text-cp-muted"
      data-testid="chart-error-fallback"
    >
      <p className="text-cp-text font-medium">{title}</p>
      <p className="mt-1">Couldn&apos;t display this chart</p>
      {asOf ? <p className="mt-2 text-xs">As of {asOf}</p> : null}
    </div>
  );
}
