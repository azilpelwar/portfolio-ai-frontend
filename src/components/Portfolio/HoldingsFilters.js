import React from 'react';
import { Search, Filter } from 'lucide-react';

const HoldingsFilters = ({ 
  filters, 
  onFilterChange,
  totalHoldings = 0 
}) => {
  const assetTypes = ['All', 'Stocks', 'ETFs', 'Bonds', 'Crypto'];
  const currencies = ['All', 'USD', 'CAD', 'INR'];
  const sortOptions = [
    { value: 'value-desc', label: 'Value (High to Low)' },
    { value: 'value-asc', label: 'Value (Low to High)' },
    { value: 'symbol-asc', label: 'Symbol (A-Z)' },
    { value: 'symbol-desc', label: 'Symbol (Z-A)' },
    { value: 'gain-desc', label: 'Gain/Loss (High to Low)' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4">
      {/* Search and Summary */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search holdings..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>

        {/* Total Count */}
        <div className="flex items-center px-4 py-2 bg-neutral-50 rounded-lg">
          <span className="text-sm text-neutral-600">
            {totalHoldings} holding{totalHoldings !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Asset Type Filter */}
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-2">
            <Filter className="w-3 h-3 inline mr-1" />
            Asset Type
          </label>
          <div className="flex flex-wrap gap-2">
            {assetTypes.map(type => (
              <button
                key={type}
                onClick={() => onFilterChange({ ...filters, assetType: type })}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                  (filters.assetType || 'All') === type
                    ? 'bg-primary-600 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Currency Filter */}
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-2">
            Currency
          </label>
          <select
            value={filters.currency || 'All'}
            onChange={(e) => onFilterChange({ ...filters, currency: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
          >
            {currencies.map(currency => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-2">
            Sort By
          </label>
          <select
            value={filters.sortBy || 'value-desc'}
            onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default HoldingsFilters;

