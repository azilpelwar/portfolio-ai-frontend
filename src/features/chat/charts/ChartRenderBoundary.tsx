import { Component, type ReactNode } from 'react';
import type { ChartPayload } from '@/features/chat/contract';
import { ChartErrorFallback } from '@/features/chat/charts/ChartErrorFallback';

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

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <ChartErrorFallback
          title={this.props.chart.title}
          asOf={this.props.chart.asOf || undefined}
        />
      );
    }
    return this.props.children;
  }
}
