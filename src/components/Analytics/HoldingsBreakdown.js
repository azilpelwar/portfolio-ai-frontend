import React from 'react';
import { formatCurrency, formatPercent } from '../../utils/formatters';

const HoldingsBreakdown = ({ holdings }) => {
  if (!holdings || holdings.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h2 className="text-xl font-semibold text-neutral-900 mb-6">Holdings Breakdown</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200">
              <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">Symbol</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">Company</th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-neutral-700">Value</th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-neutral-700">Allocation</th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-neutral-700">P&L</th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-neutral-700">P&L %</th>
              <th className="text-center py-3 px-4 text-sm font-semibold text-neutral-700">Currency</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((holding, index) => (
              <tr key={index} className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors duration-200">
                <td className="py-3 px-4 text-sm font-medium text-neutral-900">{holding.symbol}</td>
                <td className="py-3 px-4 text-sm text-neutral-600">{holding.companyName || '-'}</td>
                <td className="py-3 px-4 text-sm text-right text-neutral-900 font-medium">
                  {formatCurrency(holding.value, holding.currency, { showCode: true })}
                </td>
                <td className="py-3 px-4 text-sm text-right text-neutral-600">
                  {formatPercent(holding.percentage)}
                </td>
                <td className={`py-3 px-4 text-sm text-right font-medium ${
                  holding.pnl >= 0 ? 'text-accent-600' : 'text-red-600'
                }`}>
                  {formatCurrency(holding.pnl, holding.currency, { showCode: true })}
                </td>
                <td className={`py-3 px-4 text-sm text-right font-medium ${
                  holding.pnlPercentage >= 0 ? 'text-accent-600' : 'text-red-600'
                }`}>
                  {formatPercent(holding.pnlPercentage)}
                </td>
                <td className="py-3 px-4 text-sm text-center">
                  <span className="px-2 py-1 rounded-md bg-neutral-100 text-neutral-700 font-medium">
                    {holding.currency}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HoldingsBreakdown;

