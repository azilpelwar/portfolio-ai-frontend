import React from 'react';
import { AppIcon } from '../../design/Icons';
import { useCurrency } from '../../contexts/CurrencyContext';

const SUPPORTED_CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
];

const CurrencySwitch = ({ className = '' }) => {
  const { displayCurrency, setDisplayCurrency, isLoadingRates } = useCurrency();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <AppIcon name="exchange" color="var(--cp-text-muted)" size={16} />
      <select
        value={displayCurrency}
        onChange={(e) => setDisplayCurrency(e.target.value)}
        disabled={isLoadingRates}
        className="
          pl-3 pr-8 py-1.5
          border border-cp-border rounded-cp
          bg-cp-card text-cp-text text-sm font-medium
          hover:border-neutral-400 focus:outline-none focus:border-cp-accent
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-colors duration-200
        "
      >
        {SUPPORTED_CURRENCIES.map((currency) => (
          <option key={currency.code} value={currency.code}>
            {currency.symbol} {currency.code}
          </option>
        ))}
      </select>
      {isLoadingRates && <span className="text-xs text-cp-muted">Loading rates...</span>}
    </div>
  );
};

export default CurrencySwitch;
