import React from 'react';
import { DollarSign } from 'lucide-react';
import { useCurrency } from '../../contexts/CurrencyContext';

const SUPPORTED_CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' }
];

const CurrencySwitch = ({ className = '' }) => {
  const { displayCurrency, setDisplayCurrency, isLoadingRates } = useCurrency();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <DollarSign className="w-4 h-4 text-neutral-600" />
      <select
        value={displayCurrency}
        onChange={(e) => setDisplayCurrency(e.target.value)}
        disabled={isLoadingRates}
        className="
          pl-3 pr-8 py-1.5
          border border-neutral-300 rounded-lg
          bg-white text-neutral-900 text-sm font-medium
          hover:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-all duration-200
        "
      >
        {SUPPORTED_CURRENCIES.map((currency) => (
          <option key={currency.code} value={currency.code}>
            {currency.symbol} {currency.code}
          </option>
        ))}
      </select>
      {isLoadingRates && (
        <span className="text-xs text-neutral-500">Loading rates...</span>
      )}
    </div>
  );
};

export default CurrencySwitch;

