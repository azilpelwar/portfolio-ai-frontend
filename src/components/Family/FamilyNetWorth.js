import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const FamilyNetWorth = ({ familyData }) => {
  const totalNetWorth = familyData?.totalNetWorth || { USD: 0 };
  const monthlyChange = familyData?.monthlyChange || 0;
  const yearlyChange = familyData?.yearlyChange || 0;

  // Calculate total in USD equivalent (simplified conversion)
  const getTotalUSD = () => {
    const usd = totalNetWorth.USD || 0;
    const cad = (totalNetWorth.CAD || 0) * 0.75;
    const inr = (totalNetWorth.INR || 0) * 0.012;
    return usd + cad + inr;
  };

  const totalUSD = getTotalUSD();
  const isMonthlyPositive = monthlyChange >= 0;
  const isYearlyPositive = yearlyChange >= 0;

  return (
    <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg shadow-lg p-8 text-white">
      <h2 className="text-lg font-medium mb-2 opacity-90">Family Net Worth</h2>
      <div className="text-5xl font-bold mb-4">
        ${totalUSD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
      <p className="text-sm opacity-90 mb-6">USD equivalent across all accounts</p>

      <div className="grid grid-cols-2 gap-4">
        {/* Monthly Change */}
        <div className="bg-white bg-opacity-10 rounded-lg p-4">
          <p className="text-xs opacity-75 mb-1">This Month</p>
          <div className="flex items-center gap-2">
            {isMonthlyPositive ? (
              <TrendingUp className="w-5 h-5" />
            ) : (
              <TrendingDown className="w-5 h-5" />
            )}
            <span className="text-2xl font-bold">
              {isMonthlyPositive ? '+' : ''}{monthlyChange.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Yearly Change */}
        <div className="bg-white bg-opacity-10 rounded-lg p-4">
          <p className="text-xs opacity-75 mb-1">This Year</p>
          <div className="flex items-center gap-2">
            {isYearlyPositive ? (
              <TrendingUp className="w-5 h-5" />
            ) : (
              <TrendingDown className="w-5 h-5" />
            )}
            <span className="text-2xl font-bold">
              {isYearlyPositive ? '+' : ''}{yearlyChange.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FamilyNetWorth;

