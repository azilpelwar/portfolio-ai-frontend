import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Target, Users } from 'lucide-react';

const PortfolioSummary = ({ portfolioData, isLoading }) => {
  const formatCurrency = (amount, currency) => {
    const formatters = {
      USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
      CAD: new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }),
      INR: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
    };
    
    return formatters[currency]?.format(amount) || `${amount} ${currency}`;
  };

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return 'N/A';
    const num = parseFloat(value);
    if (isNaN(num)) return 'N/A';
    
    const color = num >= 0 ? 'text-green-600' : 'text-red-600';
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

  const getTotalValue = () => {
    const totals = calculateTotals();
    return Object.values(totals).reduce((sum, value) => sum + value, 0);
  };

  const totals = calculateTotals();
  const topPerformers = getTopPerformers();
  const totalHoldings = getTotalHoldings();
  const totalValue = getTotalValue();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Portfolio Value */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalValue, 'USD')}
              </p>
            </div>
          </div>
        </div>

        {/* Total Holdings */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Holdings</p>
              <p className="text-2xl font-bold text-gray-900">{totalHoldings}</p>
            </div>
          </div>
        </div>

        {/* Performance */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Performance</p>
              <p className="text-2xl font-bold text-gray-900">
                {portfolioData?.performance?.dailyChange ? 
                  formatPercentage(portfolioData.performance.dailyChange.USD || 0) : 
                  'N/A'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Target */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Target className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Goal Progress</p>
              <p className="text-2xl font-bold text-gray-900">N/A</p>
            </div>
          </div>
        </div>
      </div>

      {/* Currency Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* USD Holdings */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">USD Holdings</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(totals.USD || 0, 'USD')}
              </p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          {portfolioData?.performance?.dailyChange?.USD && (
            <div className="mt-2 text-sm">
              Daily: {formatPercentage(portfolioData.performance.dailyChange.USD)}
            </div>
          )}
        </div>

        {/* CAD Holdings */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">CAD Holdings</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(totals.CAD || 0, 'CAD')}
              </p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          {portfolioData?.performance?.dailyChange?.CAD && (
            <div className="mt-2 text-sm">
              Daily: {formatPercentage(portfolioData.performance.dailyChange.CAD)}
            </div>
          )}
        </div>

        {/* INR Holdings */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">INR Holdings</p>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(totals.INR || 0, 'INR')}
              </p>
            </div>
            <div className="p-2 bg-purple-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          {portfolioData?.performance?.dailyChange?.INR && (
            <div className="mt-2 text-sm">
              Daily: {formatPercentage(portfolioData.performance.dailyChange.INR)}
            </div>
          )}
        </div>
      </div>

      {/* Top Performers */}
      {topPerformers.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performers</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topPerformers.map((holding, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{holding.symbol}</span>
                  <span className="text-xs text-gray-500">#{index + 1}</span>
                </div>
                <div className="text-lg font-bold text-gray-900">
                  {formatPercentage(holding.gainLossPercent)}
                </div>
                <div className="text-sm text-gray-600">
                  {formatCurrency(holding.currentValue, holding.currency)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Updated */}
      {portfolioData?.lastUpdated && (
        <div className="text-center text-sm text-gray-500">
          Last updated: {new Date(portfolioData.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default PortfolioSummary;
