import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Briefcase } from 'lucide-react';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { useCurrency } from '../../contexts/CurrencyContext';

const SummaryStatsCards = ({ summary, allocation }) => {
  const { displayCurrency, convertAmount, exchangeRates } = useCurrency();
  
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
      icon: DollarSign,
      bgColor: 'bg-primary-50',
      iconColor: 'text-primary-600'
    },
    {
      title: 'Total P&L',
      value: formatCurrency(convertedTotalPnl, displayCurrency),
      subtitle: `${formatPercent(summary.returnPercentage)} return`,
      icon: summary.totalPnl >= 0 ? TrendingUp : TrendingDown,
      bgColor: summary.totalPnl >= 0 ? 'bg-accent-50' : 'bg-red-50',
      iconColor: summary.totalPnl >= 0 ? 'text-accent-600' : 'text-red-600'
    },
    {
      title: 'Total Return',
      value: formatPercent(summary.returnPercentage),
      subtitle: `On ${formatCurrency(convertedTotalInvested, displayCurrency)} invested`,
      icon: summary.returnPercentage >= 0 ? TrendingUp : TrendingDown,
      bgColor: summary.returnPercentage >= 0 ? 'bg-accent-50' : 'bg-red-50',
      iconColor: summary.returnPercentage >= 0 ? 'text-accent-600' : 'text-red-600'
    },
    {
      title: 'Holdings',
      value: summary.holdingsCount || 0,
      subtitle: `${summary.currenciesCount || 0} ${(summary.currenciesCount || 0) === 1 ? 'currency' : 'currencies'}, ${summary.brokersCount || 0} ${(summary.brokersCount || 0) === 1 ? 'broker' : 'brokers'}`,
      icon: Briefcase,
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="
              bg-gradient-to-br from-white to-neutral-50
              rounded-xl
              border border-neutral-200
              p-6
              shadow-sm hover:shadow-xl
              transform hover:-translate-y-2
              transition-all duration-300
              group
              relative overflow-hidden
              animate-fade-in
            "
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Animated background gradient */}
            <div className="
              absolute inset-0 
              bg-gradient-to-br from-primary-50/50 to-accent-50/50
              opacity-0 group-hover:opacity-100
              transition-opacity duration-500
            " />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 ${card.bgColor} rounded-lg`}>
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
                {card.changePercent !== undefined && card.changePercent !== null && (
                  <div className={`flex items-center text-sm font-medium ${
                    card.changePercent >= 0 ? 'text-accent-600' : 'text-red-600'
                  }`}>
                    {card.changePercent >= 0 ? '+' : ''}{formatPercent(card.changePercent)}
                  </div>
                )}
              </div>
              <h3 className="text-sm font-medium text-neutral-600 mb-1">{card.title}</h3>
              <p className="text-2xl font-bold text-neutral-900 mb-1">{card.value}</p>
              {card.subtitle && (
                <p className="text-sm text-neutral-500 mt-1">{card.subtitle}</p>
              )}
              {(card.title === 'Total Value' || card.title === 'Total P&L') && (
                <p className="text-xs text-neutral-400 mt-1">{displayCurrency}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SummaryStatsCards;

