import { useMemo } from 'react';
import {
  buildEstimatedNetWorthSeries,
  formatChartMoney,
  TimeSeriesChart,
} from '@/design/charts';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import type { Allocation, AnalyticsSummary, NetWorthPoint } from '@/types/analytics';
import type { CurrencyCode } from '@/types/currency';
import { convertMixedCurrencyTotals } from '@/utils/currencyTotals';

/**
 * Net-worth area chart (Lightweight Charts). Uses estimated series until
 * backend portfolio history is available.
 */
interface NetWorthTrendChartProps {
  summary?: AnalyticsSummary;
  allocation?: Allocation;
  history?: NetWorthPoint[];
  currency?: CurrencyCode;
}

const NetWorthTrendChart = ({
  summary,
  allocation,
  history,
  currency,
}: NetWorthTrendChartProps) => {
  const { displayCurrency, convertAmount } = useDisplayCurrency(currency);

  const converted = useMemo(
    () =>
      convertMixedCurrencyTotals({
        summary,
        allocation,
        displayCurrency,
        convertAmount,
      }),
    [summary, allocation, displayCurrency, convertAmount]
  );

  const series = useMemo(() => {
    if (history?.length) {
      const nativeTotal = Number(summary?.totalValue) || 0;
      const ratio = nativeTotal > 0 ? converted.totalValue / nativeTotal : 1;
      return history.map((point) => ({
        ...point,
        value: Math.round(point.value * ratio * 100) / 100,
      }));
    }

    return buildEstimatedNetWorthSeries({
      ...summary,
      totalValue: converted.totalValue,
      totalInvested: converted.totalInvested,
    });
  }, [history, summary, converted]);

  if (!series.length) return null;

  const positive = (summary?.dayChangePercentage ?? summary?.returnPercentage ?? 0) >= 0;
  const isEstimated = !history?.length;

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-medium text-cp-text tracking-tight">Net worth trend</h2>
          <p className="text-[14px] text-cp-muted mt-1">
            {isEstimated
              ? 'Estimated from invested capital and recent change'
              : 'Portfolio value over time'}
          </p>
        </div>
        {converted.totalValue != null && (
          <p className="text-[22px] font-medium text-cp-text tabular-nums tracking-tight">
            {formatChartMoney(converted.totalValue, displayCurrency)}
          </p>
        )}
      </div>

      <TimeSeriesChart
        data={series}
        height={280}
        positive={positive}
        currency={displayCurrency}
      />
    </div>
  );
};

export default NetWorthTrendChart;
