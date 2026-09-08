import React, { useState, useEffect } from 'react';
import { useCurrency } from '../../contexts/CurrencyContext';
import { formatCurrency } from '../../utils/formatters';
import CurrencySwitch from '../Common/CurrencySwitch';
import { AppIcon } from '../../design/Icons';
import { IconWell } from '../../design/IconWell';
import { lightPalette } from '../../design/tokens';

const PortfolioSummary = ({ portfolioData, isLoading }) => {
  const { displayCurrency, convertAmount } = useCurrency();
  const [convertedTotal, setConvertedTotal] = useState(0);
  const [convertedTotals, setConvertedTotals] = useState({ USD: 0, CAD: 0, INR: 0 });
  const p = lightPalette;

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return 'N/A';
    const num = parseFloat(value);
    if (isNaN(num)) return 'N/A';
    
    const color = num >= 0 ? 'text-cp-gain' : 'text-cp-loss';
    const iconName = num >= 0 ? 'arrowUp' : 'arrowDown';
    
    return (
      <span className={`flex items-center gap-1 tabular-nums ${color}`}>
        <AppIcon name={iconName} size={14} color={num >= 0 ? p.gain : p.loss} />
        {Math.abs(num).toFixed(2)}%
      </span>
    );
  };

  const calculateTotals = () => {
    if (!portfolioData?.holdings) return { USD: 0, CAD: 0, INR: 0 };
    
    return portfolioData.holdings.reduce((acc, holding) => {
      const value = holding.currentValue || holding.totalInvested;
      
      acc[holding.currency] = (acc[holding.currency] || 0) + value;
      return acc;
    }, {});
  };

  const getTopPerformers = () => {
    if (!portfolioData?.holdings) return [];
    
    return portfolioData.holdings
      .map(holding => {
        const currentValue = holding.currentValue || holding.totalInvested;
        const totalCost = holding.totalInvested || (holding.shares * holding.averagePurchasePrice);
        const gainLossPercent = totalCost > 0 ? ((currentValue - totalCost) / totalCost) * 100 : 0;
        
        return {
          ...holding,
          gainLossPercent,
          currentValue
        };
      })
      .sort((a, b) => b.gainLossPercent - a.gainLossPercent)
      .slice(0, 3);
  };

  const getTotalHoldings = () => {
    return portfolioData?.holdings?.length || 0;
  };

  const totals = calculateTotals();
  const topPerformers = getTopPerformers();
  const totalHoldings = getTotalHoldings();

  // Convert totals to display currency
  useEffect(() => {
    const convertTotals = async () => {
      if (!portfolioData?.holdings || portfolioData.holdings.length === 0) {
        setConvertedTotal(0);
        setConvertedTotals({ USD: 0, CAD: 0, INR: 0 });
        return;
      }

      // Convert each currency total to display currency
      const converted = {};
      for (const [currency, amount] of Object.entries(totals)) {
        if (amount > 0) {
          converted[currency] = convertAmount(amount, currency, displayCurrency);
        } else {
          converted[currency] = 0;
        }
      }
      setConvertedTotals(converted);

      // Calculate total in display currency
      const total = Object.values(converted).reduce((sum, value) => sum + value, 0);
      setConvertedTotal(total);
    };

    convertTotals();
  }, [totals, displayCurrency, convertAmount, portfolioData]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-cp-card rounded-cp-md border border-cp-border p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-neutral-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <CurrencySwitch />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
          <div className="flex items-center gap-4">
            <IconWell palette={p} tone="accent" size={40} radius={9}>
              <AppIcon name="wallet" color={p.accent} size={18} />
            </IconWell>
            <div>
              <p className="text-[13px] font-medium text-cp-muted mb-1">Total Value</p>
              <p className="text-2xl font-medium text-cp-text tabular-nums tracking-tight">
                {formatCurrency(convertedTotal, displayCurrency)}
              </p>
              <p className="text-xs text-cp-muted mt-1">{displayCurrency}</p>
            </div>
          </div>
        </div>

        <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
          <div className="flex items-center gap-4">
            <IconWell palette={p} tone="muted" size={40} radius={9}>
              <AppIcon name="group" color={p.textSecondary} size={18} />
            </IconWell>
            <div>
              <p className="text-[13px] font-medium text-cp-muted mb-1">Total Holdings</p>
              <p className="text-2xl font-medium text-cp-text tabular-nums">{totalHoldings}</p>
            </div>
          </div>
        </div>

        <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
          <div className="flex items-center gap-4">
            <IconWell palette={p} tone="accent" size={40} radius={9}>
              <AppIcon name="chart" color={p.accent} size={18} />
            </IconWell>
            <div>
              <p className="text-[13px] font-medium text-cp-muted mb-1">Performance</p>
              <p className="text-2xl font-medium text-cp-text tabular-nums">
                {portfolioData?.performance?.dailyChange ? 
                  formatPercentage(portfolioData.performance.dailyChange.USD || 0) : 
                  'N/A'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
          <div className="flex items-center gap-4">
            <IconWell palette={p} tone="muted" size={40} radius={9}>
              <AppIcon name="pulse" color={p.textSecondary} size={18} />
            </IconWell>
            <div>
              <p className="text-[13px] font-medium text-cp-muted mb-1">Goal Progress</p>
              <p className="text-2xl font-medium text-cp-text tabular-nums">N/A</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['USD', 'CAD', 'INR'].map((currency) => (
          <div key={currency} className="bg-cp-card rounded-cp-md border border-cp-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-medium text-cp-muted">{currency} Holdings</p>
                <p className="text-2xl font-medium text-cp-text tabular-nums tracking-tight">
                  {formatCurrency(convertedTotals[currency] || 0, displayCurrency)}
                </p>
                <p className="text-xs text-cp-muted mt-1">
                  {formatCurrency(totals[currency] || 0, currency, { showCode: true })}
                </p>
              </div>
              <IconWell palette={p} tone="muted" size={36} radius={9}>
                <AppIcon name="wallet" color={p.textSecondary} size={16} />
              </IconWell>
            </div>
            {portfolioData?.performance?.dailyChange?.[currency] && (
              <div className="mt-2 text-sm text-cp-muted">
                Daily: {formatPercentage(portfolioData.performance.dailyChange[currency])}
              </div>
            )}
          </div>
        ))}
      </div>

      {topPerformers.length > 0 && (
        <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
          <h3 className="text-lg font-medium text-cp-text tracking-tight mb-4">Top Performers</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topPerformers.map((holding, index) => (
              <div key={index} className="border border-cp-border rounded-cp p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-cp-text">{holding.symbol}</span>
                  <span className="text-xs text-cp-muted">#{index + 1}</span>
                </div>
                <div className="text-lg font-medium text-cp-text tabular-nums">
                  {formatPercentage(holding.gainLossPercent)}
                </div>
                <div className="text-sm text-cp-muted tabular-nums">
                  {formatCurrency(holding.currentValue, holding.currency, { showCode: true })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {portfolioData?.lastUpdated && (
        <div className="text-center text-sm text-cp-muted">
          Last updated: {new Date(portfolioData.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default PortfolioSummary;
