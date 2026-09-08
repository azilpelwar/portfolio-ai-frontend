import React, { useState } from 'react';
import { formatCurrency as formatCurrencyUtil } from '../../utils/formatters';
import { AppIcon } from '../../design/Icons';
import { lightPalette } from '../../design/tokens';

const HoldingsTable = ({ holdings, onEdit, onDelete, isLoading }) => {
  const [sortConfig, setSortConfig] = useState({
    key: 'symbol',
    direction: 'asc'
  });
  const p = lightPalette;

  const formatCurrency = (amount, currency, options = {}) => {
    return formatCurrencyUtil(amount, currency, options);
  };

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return 'N/A';
    const num = parseFloat(value);
    if (isNaN(num)) return 'N/A';
    
    const color = num >= 0 ? 'text-cp-gain' : 'text-cp-loss';
    const iconName = num >= 0 ? 'arrowUp' : 'arrowDown';
    
    return (
      <span className={`flex items-center gap-1 tabular-nums ${color}`}>
        <AppIcon name={iconName} size={14} color={num >= 0 ? p.gain : p.loss} />
        {Math.abs(num).toFixed(2)}%
      </span>
    );
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedHoldings = () => {
    if (!holdings || holdings.length === 0) return [];
    
    return [...holdings].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];
      
      // Handle numeric values
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      // Handle string values
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
        if (sortConfig.direction === 'asc') {
          return aValue.localeCompare(bValue);
        } else {
          return bValue.localeCompare(aValue);
        }
      }
      
      return 0;
    });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <AppIcon name="sort" size={16} color={p.textSecondary} />;
    }
    return sortConfig.direction === 'asc' ? (
      <AppIcon name="arrowUp" size={16} color={p.accent} />
    ) : (
      <AppIcon name="arrowDown" size={16} color={p.accent} />
    );
  };

  const sortedHoldings = getSortedHoldings();

  if (isLoading) {
    return (
      <div className="bg-cp-card rounded-cp-md border border-cp-border overflow-hidden">
        <div className="px-6 py-4 border-b border-cp-border">
          <h3 className="text-lg font-medium text-cp-text tracking-tight">Portfolio Holdings</h3>
        </div>
        <div className="flex items-center justify-center py-12">
          <AppIcon name="spinner" size={24} color={p.accent} className="animate-spin" />
          <span className="ml-2 text-cp-muted">Loading holdings...</span>
        </div>
      </div>
    );
  }

  if (!holdings || holdings.length === 0) {
    return (
      <div className="bg-cp-card rounded-cp-md border border-cp-border overflow-hidden">
        <div className="px-6 py-4 border-b border-cp-border">
          <h3 className="text-lg font-medium text-cp-text tracking-tight">Portfolio Holdings</h3>
        </div>
        <div className="text-center py-12">
          <div className="text-cp-muted mb-2">No holdings found</div>
          <div className="text-sm text-cp-muted">Add your first investment to get started</div>
        </div>
      </div>
    );
  }

  // Get first letter of symbol for avatar
  const getSymbolAvatar = (symbol) => {
    return symbol ? symbol.charAt(0).toUpperCase() : '?';
  };

  return (
    <div className="overflow-hidden rounded-cp-md border border-cp-border bg-cp-card animate-fade-in">
      <div className="px-6 py-4 border-b border-cp-border">
        <h3 className="text-lg font-medium text-cp-text tracking-tight">Portfolio Holdings</h3>
        <p className="text-sm text-cp-muted mt-1">
          {holdings.length} holding{holdings.length !== 1 ? 's' : ''} · Click column headers to sort
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-cp-border">
          <thead className="bg-cp-canvas">
            <tr>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-cp-muted uppercase tracking-wider cursor-pointer hover:bg-neutral-100 transition-colors"
                onClick={() => handleSort('symbol')}
              >
                <div className="flex items-center gap-2">
                  Symbol
                  {getSortIcon('symbol')}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-cp-muted uppercase tracking-wider">
                Company
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-cp-muted cursor-pointer hover:bg-neutral-100 uppercase tracking-wider transition-colors"
                onClick={() => handleSort('shares')}
              >
                <div className="flex items-center gap-2">
                  Shares
                  {getSortIcon('shares')}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-cp-muted cursor-pointer hover:bg-neutral-100 uppercase tracking-wider transition-colors"
                onClick={() => handleSort('averagePurchasePrice')}
              >
                <div className="flex items-center gap-2">
                  Avg Price
                  {getSortIcon('averagePurchasePrice')}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-cp-muted uppercase tracking-wider">
                Current Value
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-cp-muted uppercase tracking-wider">
                Gain/Loss
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-cp-muted uppercase tracking-wider">
                Currency
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-cp-muted uppercase tracking-wider">
                Broker
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-cp-muted uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-cp-card divide-y divide-cp-border">
            {sortedHoldings.map((holding, index) => {
              const currentValue = holding.currentValue || (holding.shares * holding.averagePurchasePrice);
              const totalCost = holding.totalInvested || (holding.shares * holding.averagePurchasePrice);
              const gainLoss = currentValue - totalCost;
              const gainLossPercent = totalCost > 0 ? (gainLoss / totalCost) * 100 : 0;
              
              return (
                <tr
                  key={index}
                  className="hover:bg-cp-canvas transition-colors duration-200"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-[9px] bg-cp-canvas border border-cp-border flex items-center justify-center">
                        <span className="text-sm font-medium text-cp-muted">{getSymbolAvatar(holding.symbol)}</span>
                      </div>
                      <span className="text-sm font-medium text-cp-text">
                        {holding.symbol}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-cp-text max-w-32 truncate" title={holding.companyName || holding.symbol}>
                      {holding.companyName || holding.symbol}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-cp-text font-medium tabular-nums">{holding.shares.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-cp-text font-medium tabular-nums">
                      {formatCurrency(holding.averagePurchasePrice, holding.currency, { showCode: true })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-cp-text tabular-nums">
                      {formatCurrency(currentValue, holding.currency, { showCode: true })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div
                        className={`font-medium tabular-nums ${
                          gainLoss >= 0 ? 'text-cp-gain' : 'text-cp-loss'
                        }`}
                      >
                        {formatCurrency(gainLoss, holding.currency, { showCode: true })}
                      </div>
                      <div className="text-xs">
                        {formatPercentage(gainLossPercent)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-cp-canvas text-cp-muted border border-cp-border">
                      {holding.currency}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-cp-canvas text-cp-muted border border-cp-border">
                      {holding.broker || 'Manual'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEdit(holding)}
                        className="text-cp-muted hover:text-cp-accent p-2 rounded-cp transition-colors"
                        title="Edit holding"
                      >
                        <AppIcon name="edit" size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(holding.symbol)}
                        className="text-cp-muted hover:text-cp-loss p-2 rounded-cp transition-colors"
                        title="Delete holding"
                      >
                        <AppIcon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HoldingsTable;
