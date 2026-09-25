import React, { useMemo } from 'react';
import {
  AllocationLegend,
  ALLOCATION_COLORS,
  DonutChart,
  formatChartMoney,
} from '../../design/charts';
import { useCurrency } from '../../contexts/CurrencyContext';
import { convertAllocationForDisplay } from '../../utils/currencyTotals';

const AllocationCharts = ({ allocation, currency }) => {
  const { displayCurrency: contextCurrency, convertAmount, exchangeRates } = useCurrency();
  const displayCurrency = currency || contextCurrency;

  const converted = useMemo(
    () => convertAllocationForDisplay(allocation, displayCurrency, convertAmount),
    [allocation, displayCurrency, convertAmount, exchangeRates]
  );

  if (!converted) return null;

  const { byCurrency, byBroker, byAccountType } = converted;

  const panels = [
    { title: 'By Currency', data: byCurrency, nameKey: 'currency' },
    { title: 'By Broker', data: byBroker, nameKey: 'broker' },
    { title: 'By Account Type', data: byAccountType, nameKey: 'type' },
  ].filter((panel) => panel.data?.length);

  if (!panels.length) return null;

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <div className="mb-6">
        <h2 className="text-xl font-medium text-cp-text tracking-tight">Allocation Breakdown</h2>
        <p className="text-[14px] text-cp-muted mt-1">
          Where your capital sits — hover a slice for detail
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {panels.map((panel) => (
          <AllocationPanel
            key={panel.title}
            title={panel.title}
            data={panel.data}
            nameKey={panel.nameKey}
            displayCurrency={displayCurrency}
          />
        ))}
      </div>
    </div>
  );
};

function AllocationPanel({ title, data, nameKey, displayCurrency }) {
  return (
    <div>
      <h3 className="text-[13px] font-medium text-cp-muted uppercase tracking-[0.06em] mb-4">
        {title}
      </h3>
      <div className="flex flex-col items-center gap-5">
        <DonutChart
          data={data}
          nameKey={nameKey}
          valueKey="value"
          colors={ALLOCATION_COLORS}
          formatValue={(value) => formatChartMoney(value, displayCurrency)}
        />
        <AllocationLegend
          data={data}
          nameKey={nameKey}
          valueKey="value"
          colors={ALLOCATION_COLORS}
          formatValue={(value) => formatChartMoney(value, displayCurrency)}
        />
      </div>
    </div>
  );
}

export default AllocationCharts;
