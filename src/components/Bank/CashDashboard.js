import React from 'react';
import { AppIcon } from '../../design/Icons';

const CashDashboard = ({ accounts, loading }) => {
  if (loading) {
    return (
      <div className="bg-cp-card rounded-cp-md border border-cp-border p-6 animate-pulse">
        <div className="h-8 bg-cp-canvas rounded w-1/3 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-24 bg-cp-canvas rounded"></div>
          <div className="h-24 bg-cp-canvas rounded"></div>
          <div className="h-24 bg-cp-canvas rounded"></div>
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
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <h2 className="text-xl font-medium text-cp-text mb-6 tracking-tight">Cash Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(totals).map(([currency, data]) => (
          <div
            key={currency}
            className="bg-cp-canvas rounded-cp-md p-6 border border-cp-border"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium tracking-wide uppercase text-cp-muted">{currency}</span>
              <AppIcon name="wallet" size={18} className="text-cp-muted" />
            </div>
            
            <div className="mb-2">
              <span className="text-3xl font-medium text-cp-text tabular-nums tracking-tight">
                {getCurrencySymbol(currency)}{formatAmount(data.total, currency)}
              </span>
            </div>
            
            <p className="text-xs text-cp-muted">
              {data.accounts} {data.accounts === 1 ? 'account' : 'accounts'}
            </p>
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-12">
          <AppIcon name="wallet" size={40} className="text-cp-muted mx-auto mb-4" />
          <p className="text-cp-muted">No bank accounts connected yet</p>
          <p className="text-sm text-cp-muted mt-2">Connect Gmail to sync your transactions</p>
        </div>
      )}
    </div>
  );
};

export default CashDashboard;
