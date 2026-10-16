import type { Holding, HoldingsFilterState, HoldingsSortKey } from '@/types/portfolio';

/**
 * Filter and sort holdings — single sort source is filters.sortBy (BUG-01).
 * Search matches symbol, companyName, or legacy name (BUG-06).
 */
export function filterAndSortHoldings(
  holdings: Holding[] | null | undefined,
  filters: HoldingsFilterState,
): Holding[] {
  if (!holdings) return [];

  let filtered = [...holdings];

  // Search filter — companyName preferred; name kept as legacy fallback (BUG-06)
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter((h) => {
      const company = (h.companyName ?? h.name)?.toLowerCase() ?? '';
      return (
        h.symbol?.toLowerCase().includes(searchLower) ||
        company.includes(searchLower)
      );
    });
  }

  // Asset type filter
  if (filters.assetType && filters.assetType !== 'All') {
    filtered = filtered.filter(
      (h) =>
        h.assetType?.toLowerCase() === filters.assetType.toLowerCase() ||
        (filters.assetType === 'Stocks' && !h.assetType), // Default to stocks if no type
    );
  }

  // Currency filter
  if (filters.currency && filters.currency !== 'All') {
    filtered = filtered.filter((h) => h.currency === filters.currency);
  }

  // Sort
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'value-desc':
        filtered.sort((a, b) => (b.currentValue || 0) - (a.currentValue || 0));
        break;
      case 'value-asc':
        filtered.sort((a, b) => (a.currentValue || 0) - (b.currentValue || 0));
        break;
      case 'symbol-asc':
        filtered.sort((a, b) => (a.symbol || '').localeCompare(b.symbol || ''));
        break;
      case 'symbol-desc':
        filtered.sort((a, b) => (b.symbol || '').localeCompare(a.symbol || ''));
        break;
      case 'gain-desc':
        filtered.sort((a, b) => {
          const gainA = (a.currentValue || 0) - (a.totalInvested || 0);
          const gainB = (b.currentValue || 0) - (b.totalInvested || 0);
          return gainB - gainA;
        });
        break;
      case 'gain-asc':
        filtered.sort((a, b) => {
          const gainA = (a.currentValue || 0) - (a.totalInvested || 0);
          const gainB = (b.currentValue || 0) - (b.totalInvested || 0);
          return gainA - gainB;
        });
        break;
      case 'shares-asc':
        filtered.sort((a, b) => (a.shares || 0) - (b.shares || 0));
        break;
      case 'shares-desc':
        filtered.sort((a, b) => (b.shares || 0) - (a.shares || 0));
        break;
      case 'avg-price-asc':
        filtered.sort(
          (a, b) => (a.averagePurchasePrice || 0) - (b.averagePurchasePrice || 0),
        );
        break;
      case 'avg-price-desc':
        filtered.sort(
          (a, b) => (b.averagePurchasePrice || 0) - (a.averagePurchasePrice || 0),
        );
        break;
      default: {
        const _exhaustive: never = filters.sortBy;
        void _exhaustive;
        break;
      }
    }
  }

  return filtered;
}

/** Column id used by HoldingsTable headers → sort key pairs. */
export type HoldingsSortColumn =
  | 'symbol'
  | 'shares'
  | 'avg-price'
  | 'value'
  | 'gain';

const COLUMN_ASC: Record<HoldingsSortColumn, HoldingsSortKey> = {
  symbol: 'symbol-asc',
  shares: 'shares-asc',
  'avg-price': 'avg-price-asc',
  value: 'value-asc',
  gain: 'gain-asc',
};

const COLUMN_DESC: Record<HoldingsSortColumn, HoldingsSortKey> = {
  symbol: 'symbol-desc',
  shares: 'shares-desc',
  'avg-price': 'avg-price-desc',
  value: 'value-desc',
  gain: 'gain-desc',
};

/** Toggle asc/desc for a column; first click uses column's primary direction. */
export function nextSortBy(
  current: HoldingsSortKey,
  column: HoldingsSortColumn,
): HoldingsSortKey {
  const asc = COLUMN_ASC[column];
  const desc = COLUMN_DESC[column];
  if (current === asc) return desc;
  if (current === desc) return asc;
  // Default first click: value/gain prefer desc; others asc
  if (column === 'value' || column === 'gain') return desc;
  return asc;
}

export function sortColumnFromKey(
  sortBy: HoldingsSortKey,
): HoldingsSortColumn | null {
  switch (sortBy) {
    case 'symbol-asc':
    case 'symbol-desc':
      return 'symbol';
    case 'shares-asc':
    case 'shares-desc':
      return 'shares';
    case 'avg-price-asc':
    case 'avg-price-desc':
      return 'avg-price';
    case 'value-asc':
    case 'value-desc':
      return 'value';
    case 'gain-asc':
    case 'gain-desc':
      return 'gain';
    default: {
      const _exhaustive: never = sortBy;
      void _exhaustive;
      return null;
    }
  }
}

export function sortDirectionFromKey(
  sortBy: HoldingsSortKey,
): 'asc' | 'desc' {
  return sortBy.endsWith('-desc') ? 'desc' : 'asc';
}
