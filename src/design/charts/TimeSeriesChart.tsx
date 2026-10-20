import { useEffect, useRef } from 'react';
import {
  AreaSeries,
  ColorType,
  createChart,
  CrosshairMode,
  LineSeries,
  type BarPrice,
  type IChartApi,
} from 'lightweight-charts';
import type { NetWorthPoint } from '@/types/analytics';
import { getChartColors, getTimeSeriesTheme } from '@/design/charts/chartTheme';
import { formatIndianCompact } from '@/design/charts/indianAxis';

/**
 * TradingView Lightweight Charts area series, themed to CapitalPulse tokens.
 * `data`: [{ time: 'YYYY-MM-DD' | unix, value: number }, ...]
 *
 * Opt-in props (`valueFormat`, `indianAxis`, `pointMarkers`, `ariaLabel`,
 * `secondaryData`) default to today's Overview behaviour when omitted.
 */
interface TimeSeriesChartProps {
  data?: NetWorthPoint[];
  height?: number;
  positive?: boolean;
  currency?: string;
  className?: string;
  /** Default `'currency'` — Overview behaviour. */
  valueFormat?: 'currency' | 'percent' | 'number';
  /** When true + INR + currency format, axis ticks use L/Cr. Default false. */
  indianAxis?: boolean;
  /** When true, show point markers (single-point dots). Default false. */
  pointMarkers?: boolean;
  /** When set, container gets role="img" + aria-label. */
  ariaLabel?: string;
  /**
   * Optional second line series (e.g. benchmark %). Drawn only when provided
   * and non-empty. Default undefined — Overview unchanged.
   */
  secondaryData?: NetWorthPoint[];
}

export function TimeSeriesChart({
  data = [],
  height = 280,
  positive = true,
  currency = 'USD',
  className = '',
  valueFormat = 'currency',
  indianAxis = false,
  pointMarkers = false,
  ariaLabel,
  secondaryData,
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
          priceValue.map((price) =>
            formatAxisValue(price, currency, valueFormat, indianAxis),
          ),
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
      pointMarkersVisible: pointMarkers,
    });

    const priceFormat = {
      type: 'custom' as const,
      formatter: (price: number) =>
        formatExactValue(price, currency, valueFormat),
      minMove: valueFormat === 'number' ? 0.0001 : 0.01,
    };

    series.applyOptions({ priceFormat });

    if (data.length) {
      series.setData(data);
    }

    let secondarySeries: ReturnType<typeof chart.addSeries> | null = null;
    if (secondaryData && secondaryData.length > 0) {
      const colors = getChartColors();
      secondarySeries = chart.addSeries(LineSeries, {
        color: colors.accent,
        lineWidth: 2,
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 3,
        priceLineVisible: false,
        lastValueVisible: true,
      });
      secondarySeries.applyOptions({ priceFormat });
      secondarySeries.setData(secondaryData);
    }

    if (data.length || (secondaryData && secondaryData.length > 0)) {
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
      if (secondarySeries) {
        const colors = getChartColors();
        secondarySeries.applyOptions({ color: colors.accent });
      }
    };

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', onTheme);

    return () => {
      mq.removeEventListener('change', onTheme);
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [
    data,
    height,
    positive,
    currency,
    valueFormat,
    indianAxis,
    pointMarkers,
    secondaryData,
  ]);

  if (!data.length) {
    return (
      <div
        className={`flex items-center justify-center text-sm text-cp-muted border border-cp-border rounded-cp bg-cp-canvas ${className}`}
        style={{ height }}
        {...(ariaLabel
          ? { role: 'img' as const, 'aria-label': ariaLabel }
          : {})}
      >
        No trend data yet
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ height }}
      {...(ariaLabel
        ? { role: 'img' as const, 'aria-label': ariaLabel }
        : {})}
    />
  );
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

function formatExactValue(
  value: number,
  currency: string,
  valueFormat: 'currency' | 'percent' | 'number',
): string {
  if (valueFormat === 'percent') {
    return `${value.toFixed(2)}%`;
  }
  if (valueFormat === 'number') {
    return value.toFixed(4);
  }
  return formatExactMoney(value, currency);
}

function formatAxisValue(
  value: number,
  currency: string,
  valueFormat: 'currency' | 'percent' | 'number',
  indianAxis: boolean,
): string {
  if (valueFormat === 'percent') {
    return `${value.toFixed(1)}%`;
  }
  if (valueFormat === 'number') {
    return value.toFixed(4);
  }
  // D6: L/Cr compact applies to axis ticks only.
  if (indianAxis && currency === 'INR') {
    return formatIndianCompact(value);
  }
  return formatAxisMoney(value, currency);
}
