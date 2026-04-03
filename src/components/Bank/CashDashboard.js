import React from 'react';
import { Wallet } from 'lucide-react';

const CashDashboard = ({ accounts, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-24 bg-gray-200 rounded"></div>
          <div className="h-24 bg-gray-200 rounded"></div>
          <div className="h-24 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  // Calculate totals by currency
  const totals = accounts.reduce((acc, account) => {
    const currency = account.currency || 'INR';
    if (!acc[currency]) {
      acc[currency] = { total: 0, accounts: 0 };
    }
    acc[currency].total += parseFloat(account.current_balance || 0);
    acc[currency].accounts += 1;
    return acc;
  }, {});

  const getCurrencySymbol = (currency) => {
    const symbols = { INR: '₹', USD: '$', CAD: 'C$' };
    return symbols[currency] || currency;
  };

  const formatAmount = (amount, currency) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Cash Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(totals).map(([currency, data]) => (
          <div
            key={currency}
            className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-600">{currency}</span>
              <Wallet className="w-5 h-5 text-blue-600" />
            </div>
            
            <div className="mb-2">
              <span className="text-3xl font-bold text-gray-900">
                {getCurrencySymbol(currency)}{formatAmount(data.total, currency)}
              </span>
            </div>
            
            <p className="text-xs text-gray-600">
              {data.accounts} {data.accounts === 1 ? 'account' : 'accounts'}
            </p>
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-12">
          <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No bank accounts connected yet</p>
          <p className="text-sm text-gray-500 mt-2">Connect Gmail to sync your transactions</p>
        </div>
      )}
    </div>
  );
};

export default CashDashboard;

