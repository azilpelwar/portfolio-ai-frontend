import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { ChartPayload } from '@/features/chat/contract';

export type ChartRenderBoundaryProps = {
  chart: ChartPayload;
  children: ReactNode;
};

type ChartRenderBoundaryState = {
  hasError: boolean;
};

/**
 * Per-card boundary: a throw inside one chart falls back to the unsupported
 * card without unmounting the rest of the chat tree.
 */
export class ChartRenderBoundary extends Component<
  ChartRenderBoundaryProps,
  ChartRenderBoundaryState
> {
  state: ChartRenderBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ChartRenderBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally empty — UI fallback is enough; no console.* per hard rules.
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="rounded-cp border border-cp-border bg-cp-canvas px-3 py-4 text-sm text-cp-muted"
          data-testid="chart-error-fallback"
        >
          <p className="text-cp-text font-medium">{this.props.chart.title}</p>
          <p className="mt-1">This chart type isn&apos;t supported yet.</p>
          {this.props.chart.asOf ? (
            <p className="mt-2 text-xs">As of {this.props.chart.asOf}</p>
          ) : null}
        </div>
      );
    }
    return this.props.children;
  }
}
