import React, { useMemo } from 'react';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { useCurrency } from '../../contexts/CurrencyContext';
import { AppIcon } from '../../design/Icons';
import { IconWell } from '../../design/IconWell';
import { lightPalette } from '../../design/tokens';

const SummaryStatsCards = ({ summary, allocation }) => {
  const { displayCurrency, convertAmount, exchangeRates } = useCurrency();
  const p = lightPalette;
  
  // Convert values to display currency
  // The backend returns mixed-currency totals, so we need to use currency breakdown
  // from allocation data if available, otherwise convert assuming USD
  // Note: useMemo must be called before any early returns (React Hooks rules)
  const convertedValues = useMemo(() => {
    if (!summary) {
      return { totalValue: 0, totalPnl: 0, totalInvested: 0 };
    }
    // If we have allocation data with currency breakdown, use it for accurate conversion
    if (allocation?.byCurrency && allocation.byCurrency.length > 0) {
      let totalValue = 0;
      let totalInvested = 0;
      let totalPnl = 0;

      // Convert each currency's value to display currency
      allocation.byCurrency.forEach((item) => {
        const value = item.value || 0;
        const convertedValue = convertAmount(value, item.currency, displayCurrency);
        totalValue += convertedValue;
      });

      // For invested and PnL, we need to estimate from the totals
      // Since we don't have currency breakdown for these, we'll use the ratio
      // from totalValue to estimate
      const originalTotalValue = allocation.byCurrency.reduce((sum, item) => sum + (item.value || 0), 0);
      const conversionRatio = originalTotalValue > 0 ? totalValue / originalTotalValue : 1;

      totalInvested = (summary.totalInvested || 0) * conversionRatio;
      totalPnl = (summary.totalPnl || 0) * conversionRatio;

      return { totalValue, totalPnl, totalInvested };
    }

    // Fallback: assume all values are in USD (not accurate but better than nothing)
    const totalValue = summary.totalValue || 0;
    const totalPnl = summary.totalPnl || 0;
    const totalInvested = summary.totalInvested || 0;

    return {
      totalValue: convertAmount(totalValue, 'USD', displayCurrency),
      totalPnl: convertAmount(totalPnl, 'USD', displayCurrency),
      totalInvested: convertAmount(totalInvested, 'USD', displayCurrency)
    };
  }, [summary, summary?.totalValue, summary?.totalPnl, summary?.totalInvested, displayCurrency, convertAmount, exchangeRates, allocation]);

  const convertedTotalValue = convertedValues.totalValue;
  const convertedTotalPnl = convertedValues.totalPnl;
  const convertedTotalInvested = convertedValues.totalInvested;

  if (!summary) return null;

  const cards = [
    {
      title: 'Total Value',
      value: formatCurrency(convertedTotalValue, displayCurrency),
      change: summary.dayChange,
      changePercent: summary.dayChangePercentage,
      icon: 'wallet',
      tone: 'accent',
      iconColor: p.accent,
    },
    {
      title: 'Total P&L',
      value: formatCurrency(convertedTotalPnl, displayCurrency),
      subtitle: `${formatPercent(summary.returnPercentage)} return`,
      icon: 'pulse',
      tone: summary.totalPnl >= 0 ? 'success' : 'muted',
      iconColor: summary.totalPnl >= 0 ? p.gain : p.loss,
      valueClass: summary.totalPnl >= 0 ? 'text-cp-gain' : 'text-cp-loss',
    },
    {
      title: 'Total Return',
      value: formatPercent(summary.returnPercentage),
      subtitle: `On ${formatCurrency(convertedTotalInvested, displayCurrency)} invested`,
      icon: 'chart',
      tone: summary.returnPercentage >= 0 ? 'success' : 'muted',
      iconColor: summary.returnPercentage >= 0 ? p.gain : p.loss,
      valueClass: summary.returnPercentage >= 0 ? 'text-cp-gain' : 'text-cp-loss',
    },
    {
      title: 'Holdings',
      value: summary.holdingsCount || 0,
      subtitle: `${summary.currenciesCount || 0} ${(summary.currenciesCount || 0) === 1 ? 'currency' : 'currencies'}, ${summary.brokersCount || 0} ${(summary.brokersCount || 0) === 1 ? 'broker' : 'brokers'}`,
      icon: 'briefcase',
      tone: 'muted',
      iconColor: p.textSecondary,
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-cp-card border border-cp-border rounded-cp-md p-6 animate-fade-in"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex items-center justify-between mb-4">
            <IconWell palette={p} tone={card.tone} size={36} radius={9}>
              <AppIcon name={card.icon} color={card.iconColor} size={18} />
            </IconWell>
            {card.changePercent !== undefined && card.changePercent !== null && (
              <div
                className={`flex items-center text-sm font-medium tabular-nums ${
                  card.changePercent >= 0 ? 'text-cp-gain' : 'text-cp-loss'
                }`}
              >
                {card.changePercent >= 0 ? '+' : ''}
                {formatPercent(card.changePercent)}
              </div>
            )}
          </div>
          <h3 className="text-[13px] font-medium text-cp-muted mb-1">{card.title}</h3>
          <p
            className={`text-2xl font-medium tracking-tight tabular-nums mb-1 ${
              card.valueClass || 'text-cp-text'
            }`}
          >
            {card.value}
          </p>
          {card.subtitle && (
            <p className="text-sm text-cp-muted mt-1">{card.subtitle}</p>
          )}
          {(card.title === 'Total Value' || card.title === 'Total P&L') && (
            <p className="text-xs text-cp-muted mt-1">{displayCurrency}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default SummaryStatsCards;
