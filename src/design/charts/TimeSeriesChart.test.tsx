import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

const applyOptions = vi.fn();
const setData = vi.fn();
const fitContent = vi.fn();
const remove = vi.fn();
const seriesApplyOptions = vi.fn();
const chartApplyOptions = vi.fn();

const addSeries = vi.fn(() => ({
  applyOptions: seriesApplyOptions,
  setData,
}));

const createChart = vi.fn(() => ({
  addSeries,
  applyOptions: chartApplyOptions,
  timeScale: () => ({ fitContent }),
  remove,
}));

vi.mock('lightweight-charts', () => ({
  AreaSeries: { id: 'AreaSeries' },
  ColorType: { Solid: 'solid' },
  CrosshairMode: { Magnet: 0 },
  createChart: (...args: unknown[]) => createChart(...args),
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

import {
  TimeSeriesChart,
  __testFormatters,
} from '@/design/charts/TimeSeriesChart';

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

describe('TimeSeriesChart backward-compatible defaults', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMatchMedia();
    // ResizeObserver not in jsdom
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
    const [, chartOpts] = createChart.mock.calls[0]!;
    expect(chartOpts.handleScroll).toBe(false);
    expect(chartOpts.handleScale).toBe(false);
    expect(chartOpts.layout.fontFamily).toBe('Inter, system-ui, sans-serif');

    expect(addSeries).toHaveBeenCalledTimes(1);
    const [, seriesOpts] = addSeries.mock.calls[0]!;
    expect(seriesOpts).toMatchObject({
      lineWidth: 2,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 4,
      priceLineVisible: false,
      lastValueVisible: true,
      pointMarkersVisible: false,
    });

    expect(seriesApplyOptions).toHaveBeenCalled();
    const priceFormat = seriesApplyOptions.mock.calls[0]![0].priceFormat;
    expect(priceFormat.type).toBe('custom');
    expect(priceFormat.minMove).toBe(0.01);
    expect(priceFormat.formatter(1234.5)).toBe(
      __testFormatters.formatExactMoney(1234.5, 'USD'),
    );

    const tickFn = chartOpts.localization.tickmarksPriceFormatter;
    expect(tickFn([10000])).toEqual([
      __testFormatters.formatAxisMoney(10000, 'USD'),
    ]);
  });

  it('formats percent valueFormat on axis and price', () => {
    render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 12.34 }]}
        valueFormat="percent"
      />,
    );

    const priceFormat = seriesApplyOptions.mock.calls[0]![0].priceFormat;
    expect(priceFormat.formatter(12.345)).toBe('12.35%');

    const [, chartOpts] = createChart.mock.calls[0]!;
    const tickFn = chartOpts.localization.tickmarksPriceFormatter;
    expect(tickFn([12.34])).toEqual(['12.34%']);
  });

  it('uses indian compact axis ticks when indianAxis is on for INR', () => {
    render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 98355000 }]}
        currency="INR"
        indianAxis
      />,
    );

    const [, chartOpts] = createChart.mock.calls[0]!;
    const tickFn = chartOpts.localization.tickmarksPriceFormatter;
    expect(tickFn([98355000])).toEqual(['₹9.8Cr']);
    expect(tickFn([45000])).toEqual(['₹45,000']);
  });

  it('sets pointMarkersVisible when pointMarkers is true', () => {
    render(
      <TimeSeriesChart
        data={[{ time: '2026-10-01', value: 1 }]}
        pointMarkers
      />,
    );

    const [, seriesOpts] = addSeries.mock.calls[0]!;
    expect(seriesOpts.pointMarkersVisible).toBe(true);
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

describe('default money formatters (Overview parity)', () => {
  it('keeps exact and axis money formatters unchanged', () => {
    expect(__testFormatters.formatExactMoney(118500, 'USD')).toMatch(/118,500/);
    expect(__testFormatters.formatExactMoney(9835500, 'INR')).toMatch(/98,35,500/);
    expect(__testFormatters.formatAxisMoney(10000, 'USD')).toMatch(/\$10K|\$10,000/);
  });
});
