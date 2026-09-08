import React, { useState, useEffect, useMemo } from 'react';
import { useCurrency } from '../../contexts/CurrencyContext';
import { formatCurrency } from '../../utils/formatters';
import { AppIcon } from '../../design/Icons';
import { TimeSeriesChart } from '../../design/charts';

const FamilyNetWorth = ({ familyData }) => {
  const { displayCurrency, convertAmount } = useCurrency();
  const totalNetWorth = familyData?.totalNetWorth;
  const monthlyChange = familyData?.monthlyChange || 0;
  const yearlyChange = familyData?.yearlyChange || 0;
  const [convertedTotal, setConvertedTotal] = useState(0);

  useEffect(() => {
    const amounts = totalNetWorth || { USD: 0 };
    let total = 0;
    for (const [currency, amount] of Object.entries(amounts)) {
      if (amount > 0) {
        total += convertAmount(amount, currency, displayCurrency);
      }
    }
    setConvertedTotal(total);
  }, [totalNetWorth, displayCurrency, convertAmount]);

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
      { time: toDate(yearAgo), value: round(yearStart) },
      { time: toDate(monthAgo), value: round(monthStart) },
      { time: toDate(today), value: round(convertedTotal) },
    ];
  }, [convertedTotal, monthlyChange, yearlyChange]);

  const isMonthlyPositive = monthlyChange >= 0;
  const isYearlyPositive = yearlyChange >= 0;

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
            <AppIcon
              name={isMonthlyPositive ? 'arrowUp' : 'arrowDown'}
              size={18}
              color={isMonthlyPositive ? 'var(--cp-gain)' : 'var(--cp-loss)'}
            />
            <span
              className={`text-2xl font-medium tabular-nums ${
                isMonthlyPositive ? 'text-cp-gain' : 'text-cp-loss'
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
            <AppIcon
              name={isYearlyPositive ? 'arrowUp' : 'arrowDown'}
              size={18}
              color={isYearlyPositive ? 'var(--cp-gain)' : 'var(--cp-loss)'}
            />
            <span
              className={`text-2xl font-medium tabular-nums ${
                isYearlyPositive ? 'text-cp-gain' : 'text-cp-loss'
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

function toDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function round(n) {
  return Math.round(n * 100) / 100;
}

export default FamilyNetWorth;
