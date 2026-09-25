import React, { useMemo } from 'react';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { convertMixedCurrencyTotals } from '../../utils/currencyTotals';
import { useCurrency } from '../../contexts/CurrencyContext';
import { AppIcon } from '../../design/Icons';
import { IconWell } from '../../design/IconWell';
import { getPalette, getSystemTheme } from '../../design/tokens';

const SummaryStatsCards = ({ summary, allocation, currency }) => {
  const { displayCurrency: contextCurrency, convertAmount, exchangeRates } = useCurrency();
  const displayCurrency = currency || contextCurrency;
  const p = getPalette(getSystemTheme());

  const convertedValues = useMemo(
    () =>
      convertMixedCurrencyTotals({
        summary,
        allocation,
        displayCurrency,
        convertAmount,
      }),
    [summary, allocation, displayCurrency, convertAmount, exchangeRates]
  );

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
      showCurrency: true,
    },
    {
      title: 'Total P&L',
      value: formatCurrency(convertedTotalPnl, displayCurrency),
      subtitle: `${formatPercent(summary.returnPercentage)} return`,
      icon: 'pulse',
      tone: summary.totalPnl >= 0 ? 'success' : 'muted',
      iconColor: summary.totalPnl >= 0 ? p.gain : p.loss,
      valueClass: summary.totalPnl >= 0 ? 'text-cp-gain' : 'text-cp-loss',
      showCurrency: true,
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
          <div className="flex items-start gap-4">
            <IconWell palette={p} tone={card.tone} size={36} radius={9}>
              <AppIcon name={card.icon} color={card.iconColor} size={18} />
            </IconWell>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3 mb-1">
                <h3 className="text-[13px] font-medium text-cp-muted truncate">{card.title}</h3>
                {card.changePercent !== undefined && card.changePercent !== null && (
                  <div
                    className={`flex items-center shrink-0 text-sm font-medium tabular-nums ${
                      card.changePercent >= 0 ? 'text-cp-gain' : 'text-cp-loss'
                    }`}
                  >
                    {card.changePercent >= 0 ? '+' : ''}
                    {formatPercent(card.changePercent)}
                  </div>
                )}
              </div>
              <p
                className={`text-2xl font-medium tracking-tight tabular-nums ${
                  card.valueClass || 'text-cp-text'
                }`}
              >
                {card.value}
                {card.showCurrency && (
                  <span className="ml-1.5 text-xs font-medium text-cp-muted align-middle">
                    {displayCurrency}
                  </span>
                )}
              </p>
              {card.subtitle && (
                <p className="text-sm text-cp-muted mt-1">{card.subtitle}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SummaryStatsCards;
