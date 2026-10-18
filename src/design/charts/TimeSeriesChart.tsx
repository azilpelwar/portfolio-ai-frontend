import { useEffect, useRef } from 'react';
import {
  AreaSeries,
  ColorType,
  createChart,
  CrosshairMode,
  type BarPrice,
  type IChartApi,
} from 'lightweight-charts';
import type { NetWorthPoint } from '@/types/analytics';
import { getTimeSeriesTheme } from '@/design/charts/chartTheme';

/**
 * TradingView Lightweight Charts area series, themed to CapitalPulse tokens.
 * `data`: [{ time: 'YYYY-MM-DD' | unix, value: number }, ...]
 */
interface TimeSeriesChartProps {
  data?: NetWorthPoint[];
  height?: number;
  positive?: boolean;
  currency?: string;
  className?: string;
}

export function TimeSeriesChart({
  data = [],
  height = 280,
  positive = true,
  currency = 'USD',
  className = '',
}: TimeSeriesChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const theme = getTimeSeriesTheme({ positive });
    const chart = createChart(el, {
      width: el.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: theme.background },
        textColor: theme.text,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
      },
      grid: {
        vertLines: { color: theme.grid, style: 0, visible: true },
        horzLines: { color: theme.grid, style: 0, visible: true },
      },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: {
          color: theme.crosshair,
          width: 1,
          style: 2,
          labelBackgroundColor: theme.border,
        },
        horzLine: {
          color: theme.crosshair,
          width: 1,
          style: 2,
          labelBackgroundColor: theme.border,
        },
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.12, bottom: 0.08 },
      },
      timeScale: {
        borderVisible: false,
        fixLeftEdge: true,
        fixRightEdge: true,
      },
      handleScroll: false,
      handleScale: false,
      localization: {
        tickmarksPriceFormatter: (priceValue: BarPrice[]) =>
          priceValue.map((price) => formatAxisMoney(price, currency)),
      },
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: theme.line,
      topColor: theme.areaTop,
      bottomColor: theme.areaBottom,
      lineWidth: 2,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 4,
      priceLineVisible: false,
      lastValueVisible: true,
    });

    series.applyOptions({
      priceFormat: {
        type: 'custom',
        formatter: (price: number) => formatExactMoney(price, currency),
        minMove: 0.01,
      },
    });

    if (data.length) {
      series.setData(data);
      chart.timeScale().fitContent();
    }

    chartRef.current = chart;

    const ro = new ResizeObserver(() => {
      if (!containerRef.current || !chartRef.current) return;
      chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
    });
    ro.observe(el);

    const onTheme = () => {
      const next = getTimeSeriesTheme({ positive });
      chart.applyOptions({
        layout: {
          background: { type: ColorType.Solid, color: next.background },
          textColor: next.text,
        },
        grid: {
          vertLines: { color: next.grid },
          horzLines: { color: next.grid },
        },
      });
      series.applyOptions({
        lineColor: next.line,
        topColor: next.areaTop,
        bottomColor: next.areaBottom,
      });
    };

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', onTheme);

    return () => {
      mq.removeEventListener('change', onTheme);
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [data, height, positive, currency]);

  if (!data.length) {
    return (
      <div
        className={`flex items-center justify-center text-sm text-cp-muted border border-cp-border rounded-cp bg-cp-canvas ${className}`}
        style={{ height }}
      >
        No trend data yet
      </div>
    );
  }

  return <div ref={containerRef} className={className} style={{ height }} />;
}

function formatExactMoney(value: number, currency: string): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      notation: 'standard',
    }).format(value);
  } catch {
    return value.toFixed(2);
  }
}

function formatAxisMoney(value: number, currency: string): string {
  const abs = Math.abs(value);
  const digits = abs >= 1000 ? 0 : 2;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: abs >= 10000 ? 'compact' : 'standard',
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return value.toFixed(digits);
  }
}
