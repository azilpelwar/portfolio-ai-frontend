import React from 'react';
import { BarList, formatChartMoney } from '../../design/charts';
import { lightPalette } from '../../design/tokens';

const TopHoldingsChart = ({ holdings }) => {
  if (!holdings || holdings.length === 0) return null;

  const rows = holdings.map((h) => ({
    label: h.symbol,
    subtitle: h.companyName || h.currency || undefined,
    value: h.value,
    secondary:
      h.percentage != null ? `${Number(h.percentage).toFixed(1)}% of portfolio` : null,
  }));

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <div className="mb-6">
        <h2 className="text-xl font-medium text-cp-text tracking-tight">Top Holdings by Value</h2>
        <p className="text-[14px] text-cp-muted mt-1">Largest positions in the book</p>
      </div>

      <BarList
        data={rows}
        color={lightPalette.accent}
        formatValue={(value) => formatChartMoney(value, 'USD')}
        formatSecondary={(row) => row.secondary}
      />
    </div>
  );
};

export default TopHoldingsChart;
