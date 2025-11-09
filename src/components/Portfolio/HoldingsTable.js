import React, { useState } from 'react';
import { Edit, Trash2, ArrowUpDown, ArrowUp, ArrowDown, TrendingUp, TrendingDown } from 'lucide-react';

const HoldingsTable = ({ holdings, onEdit, onDelete, isLoading }) => {
  const [sortConfig, setSortConfig] = useState({
    key: 'symbol',
    direction: 'asc'
  });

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
    
    const color = num >= 0 ? 'text-accent-600' : 'text-red-600';
    const icon = num >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />;
    
    return (
      <span className={`flex items-center gap-1 ${color}`}>
        {icon}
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
      return <ArrowUpDown size={16} className="text-neutral-400" />;
    }
    return sortConfig.direction === 'asc' ? 
      <ArrowUp size={16} className="text-primary-600" /> : 
      <ArrowDown size={16} className="text-primary-600" />;
  };

  const sortedHoldings = getSortedHoldings();

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900">Portfolio Holdings</h3>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <span className="ml-2 text-neutral-600">Loading holdings...</span>
        </div>
      </div>
    );
  }

  if (!holdings || holdings.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900">Portfolio Holdings</h3>
        </div>
        <div className="text-center py-12">
          <div className="text-neutral-500 mb-2">No holdings found</div>
          <div className="text-sm text-neutral-400">Add your first investment to get started</div>
        </div>
      </div>
    );
  }

  // Get first letter of symbol for avatar
  const getSymbolAvatar = (symbol) => {
    return symbol ? symbol.charAt(0).toUpperCase() : '?';
  };

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 shadow-sm bg-white animate-fade-in">
      <div className="px-6 py-4 border-b-2 border-neutral-200 bg-gradient-to-r from-neutral-50 to-neutral-100">
        <h3 className="text-lg font-bold text-neutral-900">Portfolio Holdings</h3>
        <p className="text-sm text-neutral-600 mt-1 font-medium">
          {holdings.length} holding{holdings.length !== 1 ? 's' : ''} • 
          Click column headers to sort
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-100">
          <thead className="bg-gradient-to-r from-neutral-50 to-neutral-100">
            <tr>
              <th 
                className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors duration-200"
                onClick={() => handleSort('symbol')}
              >
                <div className="flex items-center gap-2">
                  Symbol
                  {getSortIcon('symbol')}
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200">
                Company
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors duration-200"
                onClick={() => handleSort('shares')}
              >
                <div className="flex items-center gap-2">
                  Shares
                  {getSortIcon('shares')}
                </div>
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors duration-200"
                onClick={() => handleSort('averagePurchasePrice')}
              >
                <div className="flex items-center gap-2">
                  Avg Price
                  {getSortIcon('averagePurchasePrice')}
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200">
                Current Value
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200">
                Gain/Loss
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200">
                Currency
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200">
                Broker
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider border-b-2 border-neutral-200">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-neutral-100">
            {sortedHoldings.map((holding, index) => {
              const currentValue = holding.currentValue || (holding.shares * holding.averagePurchasePrice);
              const totalCost = holding.totalInvested || (holding.shares * holding.averagePurchasePrice);
              const gainLoss = currentValue - totalCost;
              const gainLossPercent = totalCost > 0 ? (gainLoss / totalCost) * 100 : 0;
              
              return (
                <tr 
                  key={index} 
                  className="
                    hover:bg-gradient-to-r hover:from-primary-50 hover:to-transparent
                    transition-all duration-200
                    group
                  "
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow duration-200">
                        <span className="text-sm font-bold text-primary-700">{getSymbolAvatar(holding.symbol)}</span>
                      </div>
                      <span className="text-sm font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors duration-200">
                        {holding.symbol}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900 max-w-32 truncate font-medium" title={holding.companyName || holding.symbol}>
                      {holding.companyName || holding.symbol}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900 font-medium">{holding.shares.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900 font-medium">
                      {formatCurrency(holding.averagePurchasePrice, holding.currency)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-neutral-900">
                      {formatCurrency(currentValue, holding.currency)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="font-semibold">
                        {formatCurrency(gainLoss, holding.currency)}
                      </div>
                      <div className="text-xs">
                        {formatPercentage(gainLossPercent)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-800 border border-primary-200">
                      {holding.currency}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-800 border border-neutral-200">
                      {holding.broker || 'Manual'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onEdit(holding)}
                        className="text-primary-600 hover:text-primary-900 hover:bg-primary-50 p-2 rounded-lg transition-all duration-200 click-scale"
                        title="Edit holding"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(holding.symbol)}
                        className="text-red-600 hover:text-red-900 hover:bg-red-50 p-2 rounded-lg transition-all duration-200 click-scale"
                        title="Delete holding"
                      >
                        <Trash2 size={16} />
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
