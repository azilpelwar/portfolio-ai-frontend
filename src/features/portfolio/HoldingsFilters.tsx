import type { ChangeEvent } from 'react';
import { AppIcon } from '@/design/Icons';
import { lightPalette } from '@/design/tokens';
import type { CurrencyCode } from '@/types/currency';
import type {
  AssetTypeFilter,
  HoldingsFilterState,
  HoldingsSortKey,
} from '@/types/portfolio';

interface HoldingsFiltersProps {
  filters: HoldingsFilterState;
  onFilterChange: (f: HoldingsFilterState) => void;
  totalHoldings?: number;
  isLoading?: boolean;
}

const HoldingsFilters = ({
  filters,
  onFilterChange,
  totalHoldings = 0,
  isLoading = false,
}: HoldingsFiltersProps) => {
  const p = lightPalette;
  const assetTypes: AssetTypeFilter[] = ['All', 'Stocks', 'ETFs', 'Bonds', 'Crypto'];
  const currencies: Array<'All' | CurrencyCode> = ['All', 'USD', 'CAD', 'INR'];
  const sortOptions: Array<{ value: HoldingsSortKey; label: string }> = [
    { value: 'value-desc', label: 'Value (High to Low)' },
    { value: 'value-asc', label: 'Value (Low to High)' },
    { value: 'symbol-asc', label: 'Symbol (A-Z)' },
    { value: 'symbol-desc', label: 'Symbol (Z-A)' },
    { value: 'gain-desc', label: 'Gain/Loss (High to Low)' }
  ];

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-4">
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <AppIcon name="search" size={16} color={p.textSecondary} />
          </span>
          <input
            type="text"
            placeholder="Search holdings..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-3 py-2 bg-cp-canvas border border-cp-border rounded-cp text-cp-text placeholder:text-cp-muted focus:outline-none focus:border-cp-accent text-sm"
          />
        </div>

        <div className="flex items-center px-4 py-2 bg-cp-canvas border border-cp-border rounded-cp">
          {isLoading ? (
            <span
              className="inline-block h-4 w-16 animate-pulse rounded bg-cp-border"
              aria-hidden="true"
            />
          ) : (
            <span className="text-sm text-cp-muted tabular-nums">
              {totalHoldings} holding{totalHoldings !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-cp-muted mb-2">
            <span className="inline-flex items-center gap-1">
              <AppIcon name="filter" size={12} color={p.textSecondary} />
              Asset Type
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            {assetTypes.map(type => (
              <button
                key={type}
                onClick={() => onFilterChange({ ...filters, assetType: type })}
                className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${
                  (filters.assetType || 'All') === type
                    ? 'bg-cp-accent text-white border-cp-accent'
                    : 'bg-cp-canvas text-cp-muted border-cp-border hover:border-cp-border-strong'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-cp-muted mb-2">
            Currency
          </label>
          <select
            value={filters.currency || 'All'}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              onFilterChange({
                ...filters,
                currency: e.target.value as HoldingsFilterState['currency'],
              })
            }
            className="w-full px-3 py-2 bg-cp-canvas border border-cp-border rounded-cp focus:outline-none focus:border-cp-accent text-sm text-cp-text"
          >
            {currencies.map(currency => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-cp-muted mb-2">
            Sort By
          </label>
          <select
            value={filters.sortBy || 'value-desc'}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              onFilterChange({
                ...filters,
                sortBy: e.target.value as HoldingsSortKey,
              })
            }
            className="w-full px-3 py-2 bg-cp-canvas border border-cp-border rounded-cp focus:outline-none focus:border-cp-accent text-sm text-cp-text"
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
