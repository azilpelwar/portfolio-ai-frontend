import { useMemo } from 'react';
import { useCurrency } from '@/contexts/useCurrency';
import { formatCurrency } from '@/utils/formatters';
import { AppIcon } from '@/design/Icons';
import { TimeSeriesChart } from '@/design/charts';
import type { FamilyData } from '@/types/family';
import type { ConvertAmount, CurrencyAmounts, CurrencyCode } from '@/types/currency';
import { toDateString } from '@/utils/date';
import { round2 } from '@/utils/number';

interface FamilyNetWorthProps {
  familyData: FamilyData | null;
}

function convertNetWorthTotal(
  totalNetWorth: CurrencyAmounts | undefined,
  displayCurrency: CurrencyCode,
  convertAmount: ConvertAmount,
): number {
  const amounts = totalNetWorth || { USD: 0 };
  let total = 0;
  for (const [currency, amount] of Object.entries(amounts)) {
    if (amount > 0) {
      total += convertAmount(amount, currency, displayCurrency);
    }
  }
  return total;
}

const FamilyNetWorth = ({ familyData }: FamilyNetWorthProps) => {
  const { displayCurrency, convertAmount } = useCurrency();
  const totalNetWorth = familyData?.totalNetWorth;
  const monthlyChange = familyData?.monthlyChange || 0;
  const yearlyChange = familyData?.yearlyChange || 0;
  const convertedTotal = convertNetWorthTotal(totalNetWorth, displayCurrency, convertAmount);

  const series = useMemo(() => {
    if (convertedTotal <= 0) return [];
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const yearAgo = new Date(today);
    yearAgo.setFullYear(today.getFullYear() - 1);
    const monthAgo = new Date(today);
    monthAgo.setMonth(today.getMonth() - 1);

    const yearStart =
      yearlyChange !== -100
        ? convertedTotal / (1 + yearlyChange / 100)
        : convertedTotal;
    const monthStart =
      monthlyChange !== -100
        ? convertedTotal / (1 + monthlyChange / 100)
        : convertedTotal;

    return [
      { time: toDateString(yearAgo), value: round2(yearStart) },
      { time: toDateString(monthAgo), value: round2(monthStart) },
      { time: toDateString(today), value: round2(convertedTotal) },
    ];
  }, [convertedTotal, monthlyChange, yearlyChange]);

  const isMonthlyPositive = monthlyChange > 0;
  const isMonthlyNegative = monthlyChange < 0;
  const isYearlyPositive = yearlyChange > 0;
  const isYearlyNegative = yearlyChange < 0;

  return (
    <div className="bg-cp-card border border-cp-border rounded-cp-md p-6 sm:p-8">
      <h2 className="text-[13px] font-medium text-cp-muted uppercase tracking-[0.06em] mb-2">
        Family Net Worth
      </h2>
      <div className="text-[40px] sm:text-[48px] font-medium text-cp-text tracking-tight tabular-nums mb-2">
        {formatCurrency(convertedTotal, displayCurrency)}
      </div>
      <p className="text-[14px] text-cp-muted mb-6">
        {displayCurrency} equivalent across all accounts
      </p>

      {series.length > 0 && (
        <div className="mb-6 -mx-1">
          <TimeSeriesChart
            data={series}
            height={160}
            positive={isYearlyPositive}
            currency={displayCurrency}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-cp-canvas border border-cp-border rounded-cp p-4">
          <p className="text-[12px] font-medium text-cp-muted uppercase tracking-[0.06em] mb-1">
            This Month
          </p>
          <div className="flex items-center gap-2">
            {isMonthlyPositive || isMonthlyNegative ? (
              <AppIcon
                name={isMonthlyPositive ? 'arrowUp' : 'arrowDown'}
                size={18}
                color={isMonthlyPositive ? 'var(--cp-gain)' : 'var(--cp-loss)'}
              />
            ) : null}
            <span
              className={`text-2xl font-medium tabular-nums ${
                isMonthlyPositive ? 'text-cp-gain' : isMonthlyNegative ? 'text-cp-loss' : 'text-cp-muted'
              }`}
            >
              {isMonthlyPositive ? '+' : ''}
              {monthlyChange.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="bg-cp-canvas border border-cp-border rounded-cp p-4">
          <p className="text-[12px] font-medium text-cp-muted uppercase tracking-[0.06em] mb-1">
            This Year
          </p>
          <div className="flex items-center gap-2">
            {isYearlyPositive || isYearlyNegative ? (
              <AppIcon
                name={isYearlyPositive ? 'arrowUp' : 'arrowDown'}
                size={18}
                color={isYearlyPositive ? 'var(--cp-gain)' : 'var(--cp-loss)'}
              />
            ) : null}
            <span
              className={`text-2xl font-medium tabular-nums ${
                isYearlyPositive ? 'text-cp-gain' : isYearlyNegative ? 'text-cp-loss' : 'text-cp-muted'
              }`}
            >
              {isYearlyPositive ? '+' : ''}
              {yearlyChange.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};


export default FamilyNetWorth;
