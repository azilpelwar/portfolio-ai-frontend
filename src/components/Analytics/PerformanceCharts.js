import React, { useMemo } from 'react';
import { BarList, formatChartMoney } from '../../design/charts';
import { lightPalette } from '../../design/tokens';
import { useCurrency } from '../../contexts/CurrencyContext';
import { convertPerformanceForDisplay } from '../../utils/currencyTotals';

const PerformanceCharts = ({ performance, currency }) => {
  const { displayCurrency: contextCurrency, convertAmount, exchangeRates } = useCurrency();
  const displayCurrency = currency || contextCurrency;

  const converted = useMemo(
    () => convertPerformanceForDisplay(performance, displayCurrency, convertAmount),
    [performance, displayCurrency, convertAmount, exchangeRates]
  );

  if (!converted) return null;

  const { winners = [], losers = [] } = converted;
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
          displayCurrency={displayCurrency}
        />
        <PerformanceColumn
          title="Top Losers"
          titleClass="text-cp-loss"
          data={losers}
          color={lightPalette.loss}
          displayCurrency={displayCurrency}
        />
      </div>
    </div>
  );
};

function PerformanceColumn({ title, titleClass, data, color, displayCurrency }) {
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
        formatValue={(value) => formatChartMoney(value, displayCurrency)}
        formatSecondary={(row) => row.secondary}
        emptyLabel="Nothing to show yet"
      />
    </div>
  );
}

export default PerformanceCharts;
