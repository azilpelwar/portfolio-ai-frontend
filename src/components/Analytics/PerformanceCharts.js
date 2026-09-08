import React from 'react';
import { BarList, formatChartMoney } from '../../design/charts';
import { lightPalette } from '../../design/tokens';

const PerformanceCharts = ({ performance }) => {
  if (!performance) return null;

  const { winners = [], losers = [] } = performance;
  if (!winners.length && !losers.length) return null;

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <div className="mb-6">
        <h2 className="text-xl font-medium text-cp-text tracking-tight">Performance Analysis</h2>
        <p className="text-[14px] text-cp-muted mt-1">Largest unrealized winners and losers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <PerformanceColumn
          title="Top Winners"
          titleClass="text-cp-gain"
          data={winners}
          color={lightPalette.gain}
        />
        <PerformanceColumn
          title="Top Losers"
          titleClass="text-cp-loss"
          data={losers}
          color={lightPalette.loss}
        />
      </div>
    </div>
  );
};

function PerformanceColumn({ title, titleClass, data, color }) {
  const rows = (data || []).map((row) => ({
    label: row.symbol,
    subtitle: row.companyName || undefined,
    value: row.pnl,
    secondary:
      row.pnlPercentage != null
        ? `${row.pnlPercentage >= 0 ? '+' : ''}${Number(row.pnlPercentage).toFixed(1)}%`
        : null,
  }));

  return (
    <div>
      <h3 className={`text-[13px] font-medium uppercase tracking-[0.06em] mb-4 ${titleClass}`}>
        {title}
      </h3>
      <BarList
        data={rows}
        color={color}
        formatValue={(value) => formatChartMoney(value, 'USD')}
        formatSecondary={(row) => row.secondary}
        emptyLabel="Nothing to show yet"
      />
    </div>
  );
}

export default PerformanceCharts;
