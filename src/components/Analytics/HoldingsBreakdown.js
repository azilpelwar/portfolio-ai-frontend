import React from 'react';
import { formatCurrency, formatPercent } from '../../utils/formatters';

const HoldingsBreakdown = ({ holdings }) => {
  if (!holdings || holdings.length === 0) return null;

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <h2 className="text-xl font-medium text-cp-text tracking-tight mb-6">Holdings Breakdown</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cp-border">
              <th className="text-left py-3 px-4 text-sm font-medium text-cp-muted">Symbol</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-cp-muted">Company</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-cp-muted">Value</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-cp-muted">Allocation</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-cp-muted">P&L</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-cp-muted">P&L %</th>
              <th className="text-center py-3 px-4 text-sm font-medium text-cp-muted">Currency</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((holding, index) => (
              <tr
                key={index}
                className="border-b border-cp-border hover:bg-cp-canvas transition-colors duration-200"
              >
                <td className="py-3 px-4 text-sm font-medium text-cp-text">{holding.symbol}</td>
                <td className="py-3 px-4 text-sm text-cp-muted">{holding.companyName || '-'}</td>
                <td className="py-3 px-4 text-sm text-right text-cp-text font-medium tabular-nums">
                  {formatCurrency(holding.value, holding.currency, { showCode: true })}
                </td>
                <td className="py-3 px-4 text-sm text-right text-cp-muted tabular-nums">
                  {formatPercent(holding.percentage)}
                </td>
                <td
                  className={`py-3 px-4 text-sm text-right font-medium tabular-nums ${
                    holding.pnl >= 0 ? 'text-cp-gain' : 'text-cp-loss'
                  }`}
                >
                  {formatCurrency(holding.pnl, holding.currency, { showCode: true })}
                </td>
                <td
                  className={`py-3 px-4 text-sm text-right font-medium tabular-nums ${
                    holding.pnlPercentage >= 0 ? 'text-cp-gain' : 'text-cp-loss'
                  }`}
                >
                  {formatPercent(holding.pnlPercentage)}
                </td>
                <td className="py-3 px-4 text-sm text-center">
                  <span className="px-2 py-1 rounded-md bg-cp-canvas border border-cp-border text-cp-muted font-medium text-xs">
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
