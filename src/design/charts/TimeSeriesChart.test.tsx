import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

const seriesApplyOptions = vi.fn();
const setData = vi.fn();
const fitContent = vi.fn();
const remove = vi.fn();
const chartApplyOptions = vi.fn();

const addSeries = vi.fn((_def: unknown, opts: unknown) => {
  void _def;
  void opts;
  return {
    applyOptions: seriesApplyOptions,
    setData,
  };
});

const createChart = vi.fn((_el: unknown, opts: unknown) => {
  void _el;
  void opts;
  return {
    addSeries,
    applyOptions: chartApplyOptions,
    timeScale: () => ({ fitContent }),
    remove,
  };
});

vi.mock('lightweight-charts', () => ({
  AreaSeries: { id: 'AreaSeries' },
  ColorType: { Solid: 'solid' },
  CrosshairMode: { Magnet: 0 },
  createChart: (el: unknown, opts: unknown) => createChart(el, opts),
}));

vi.mock('@/design/charts/chartTheme', () => ({
  getTimeSeriesTheme: () => ({
    background: 'card',
    text: 'muted',
    border: 'border',
    grid: 'grid',
    line: 'line',
    areaTop: 'top',
    areaBottom: 'bottom',
    crosshair: 'cross',
  }),
}));

import { TimeSeriesChart } from '@/design/charts/TimeSeriesChart';

function mockMatchMedia(): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function lastCreateOpts(): Record<string, unknown> {
  const call = createChart.mock.calls.at(-1);
  expect(call).toBeTruthy();
  return call![1] as Record<string, unknown>;
}

function lastSeriesOpts(): Record<string, unknown> {
  const call = addSeries.mock.calls.at(-1);
  expect(call).toBeTruthy();
  return call![1] as Record<string, unknown>;
}

describe('TimeSeriesChart backward-compatible defaults', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMatchMedia();
    global.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  afterEach(() => {
    cleanup();
  });

  it('passes the same createChart/addSeries options as before when no new props are set', () => {
    render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 100 }]}
        currency="USD"
        positive
      />,
    );

    expect(createChart).toHaveBeenCalledTimes(1);
    const chartOpts = lastCreateOpts();
    expect(chartOpts.handleScroll).toBe(false);
    expect(chartOpts.handleScale).toBe(false);
    expect((chartOpts.layout as { fontFamily: string }).fontFamily).toBe(
      'Inter, system-ui, sans-serif',
    );

    expect(addSeries).toHaveBeenCalledTimes(1);
    const seriesOpts = lastSeriesOpts();
    expect(seriesOpts).toMatchObject({
      lineWidth: 2,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 4,
      priceLineVisible: false,
      lastValueVisible: true,
      pointMarkersVisible: false,
    });

    expect(seriesApplyOptions).toHaveBeenCalled();
    const priceFormat = (
      seriesApplyOptions.mock.calls[0]![0] as {
        priceFormat: {
          type: string;
          minMove: number;
          formatter: (n: number) => string;
        };
      }
    ).priceFormat;
    expect(priceFormat.type).toBe('custom');
    expect(priceFormat.minMove).toBe(0.01);
    expect(priceFormat.formatter(1234.5)).toBe('$1,234.50');

    const localization = chartOpts.localization as {
      tickmarksPriceFormatter: (prices: number[]) => string[];
    };
    expect(localization.tickmarksPriceFormatter([10000])).toEqual(['$10K']);
  });

  it('formats percent valueFormat on axis and price', () => {
    render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 12.34 }]}
        valueFormat="percent"
      />,
    );

    const priceFormat = (
      seriesApplyOptions.mock.calls[0]![0] as {
        priceFormat: { formatter: (n: number) => string };
      }
    ).priceFormat;
    expect(priceFormat.formatter(12.345)).toBe('12.35%');

    const chartOpts = lastCreateOpts();
    const localization = chartOpts.localization as {
      tickmarksPriceFormatter: (prices: number[]) => string[];
    };
    expect(localization.tickmarksPriceFormatter([12.34])).toEqual(['12.3%']);
  });

  it('uses indian compact axis ticks when indianAxis is on for INR', () => {
    render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 98355000 }]}
        currency="INR"
        indianAxis
      />,
    );

    const chartOpts = lastCreateOpts();
    const localization = chartOpts.localization as {
      tickmarksPriceFormatter: (prices: number[]) => string[];
    };
    expect(localization.tickmarksPriceFormatter([98355000])).toEqual(['₹9.8Cr']);
    expect(localization.tickmarksPriceFormatter([45000])).toEqual(['₹45,000']);
  });

  it('sets pointMarkersVisible when pointMarkers is true', () => {
    render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 1 }]}
        pointMarkers
      />,
    );

    expect(lastSeriesOpts().pointMarkersVisible).toBe(true);
  });

  it('sets role=img and aria-label when ariaLabel is provided', () => {
    const { container } = render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 1 }]}
        ariaLabel="Net worth summary"
      />,
    );
    const el = container.querySelector('[role="img"]');
    expect(el).toHaveAttribute('aria-label', 'Net worth summary');
  });
});
