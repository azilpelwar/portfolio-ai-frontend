import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Target, Users } from 'lucide-react';
import { useCurrency } from '../../contexts/CurrencyContext';
import { formatCurrency } from '../../utils/formatters';
import CurrencySwitch from '../Common/CurrencySwitch';

const PortfolioSummary = ({ portfolioData, isLoading }) => {
  const { displayCurrency, convertAmount, convertPortfolioTotals } = useCurrency();
  const [convertedTotal, setConvertedTotal] = useState(0);
  const [convertedTotals, setConvertedTotals] = useState({ USD: 0, CAD: 0, INR: 0 });

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return 'N/A';
    const num = parseFloat(value);
    if (isNaN(num)) return 'N/A';
    
    const color = num >= 0 ? 'text-accent-600' : 'text-red-600';
    const icon = num >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />;
    
    return (
      <span className={`flex items-center gap-1 ${color}`}>
        {icon}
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
          <div key={index} className="bg-white rounded-lg shadow p-6">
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
      {/* Currency Switch */}
      <div className="flex justify-end">
        <CurrencySwitch />
      </div>

      {/* Main Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Portfolio Value */}
        <div className="
          bg-gradient-to-br from-white to-neutral-50
          rounded-xl
          border border-neutral-200
          p-6
          shadow-sm hover:shadow-xl
          transform hover:-translate-y-2
          transition-all duration-300
          group
          relative overflow-hidden
        ">
          {/* Animated background gradient */}
          <div className="
            absolute inset-0 
            bg-gradient-to-br from-primary-50/50 to-accent-50/50
            opacity-0 group-hover:opacity-100
            transition-opacity duration-500
          " />
          
          <div className="relative z-10 flex items-center">
            {/* Icon with animation */}
            <div className="
              w-12 h-12
              rounded-xl bg-gradient-to-br from-primary-100 to-accent-100
              flex items-center justify-center
              transform group-hover:scale-110 group-hover:rotate-6
              transition-all duration-300
              shadow-sm group-hover:shadow-md
              mr-4
            ">
              <DollarSign className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wide mb-2">Total Value</p>
              <p className="
                text-3xl font-bold text-neutral-900
                group-hover:text-primary-600
                transition-colors duration-300
              ">
                {formatCurrency(convertedTotal, displayCurrency)}
              </p>
              <p className="text-xs text-neutral-500 mt-1">{displayCurrency}</p>
            </div>
          </div>
        </div>

        {/* Total Holdings */}
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 hover-lift">
          <div className="flex items-center">
            <div className="p-2 bg-accent-100 rounded-lg">
              <Users className="h-6 w-6 text-accent-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-neutral-600">Total Holdings</p>
              <p className="text-2xl font-bold text-neutral-900">{totalHoldings}</p>
            </div>
          </div>
        </div>

        {/* Performance */}
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 hover-lift">
          <div className="flex items-center">
            <div className="p-2 bg-primary-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-neutral-600">Performance</p>
              <p className="text-2xl font-bold text-neutral-900">
                {portfolioData?.performance?.dailyChange ? 
                  formatPercentage(portfolioData.performance.dailyChange.USD || 0) : 
                  'N/A'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Target */}
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 hover-lift">
          <div className="flex items-center">
            <div className="p-2 bg-accent-100 rounded-lg">
              <Target className="h-6 w-6 text-accent-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-neutral-600">Goal Progress</p>
              <p className="text-2xl font-bold text-neutral-900">N/A</p>
            </div>
          </div>
        </div>
      </div>

      {/* Currency Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* USD Holdings */}
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">USD Holdings</p>
              <p className="text-2xl font-bold text-primary-600">
                {formatCurrency(convertedTotals.USD || 0, displayCurrency)}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                {formatCurrency(totals.USD || 0, 'USD', { showCode: true })}
              </p>
            </div>
            <div className="p-2 bg-primary-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-primary-600" />
            </div>
          </div>
          {portfolioData?.performance?.dailyChange?.USD && (
            <div className="mt-2 text-sm text-neutral-600">
              Daily: {formatPercentage(portfolioData.performance.dailyChange.USD)}
            </div>
          )}
        </div>

        {/* CAD Holdings */}
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">CAD Holdings</p>
              <p className="text-2xl font-bold text-accent-600">
                {formatCurrency(convertedTotals.CAD || 0, displayCurrency)}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                {formatCurrency(totals.CAD || 0, 'CAD', { showCode: true })}
              </p>
            </div>
            <div className="p-2 bg-accent-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-accent-600" />
            </div>
          </div>
          {portfolioData?.performance?.dailyChange?.CAD && (
            <div className="mt-2 text-sm text-neutral-600">
              Daily: {formatPercentage(portfolioData.performance.dailyChange.CAD)}
            </div>
          )}
        </div>

        {/* INR Holdings */}
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">INR Holdings</p>
              <p className="text-2xl font-bold text-primary-600">
                {formatCurrency(convertedTotals.INR || 0, displayCurrency)}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                {formatCurrency(totals.INR || 0, 'INR', { showCode: true })}
              </p>
            </div>
            <div className="p-2 bg-primary-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-primary-600" />
            </div>
          </div>
          {portfolioData?.performance?.dailyChange?.INR && (
            <div className="mt-2 text-sm text-neutral-600">
              Daily: {formatPercentage(portfolioData.performance.dailyChange.INR)}
            </div>
          )}
        </div>
      </div>

      {/* Top Performers */}
      {topPerformers.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Top Performers</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topPerformers.map((holding, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-4 hover-lift transition-all duration-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-neutral-900">{holding.symbol}</span>
                  <span className="text-xs text-neutral-500">#{index + 1}</span>
                </div>
                <div className="text-lg font-bold text-neutral-900">
                  {formatPercentage(holding.gainLossPercent)}
                </div>
                <div className="text-sm text-neutral-600">
                  {formatCurrency(holding.currentValue, holding.currency, { showCode: true })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Updated */}
      {portfolioData?.lastUpdated && (
        <div className="text-center text-sm text-neutral-500">
          Last updated: {new Date(portfolioData.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default PortfolioSummary;
