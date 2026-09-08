import React, { useState } from 'react';
import {
  AllocationLegend,
  DonutChart,
  FAMILY_ALLOCATION_COLORS,
} from '../../design/charts';

const FamilyAllocation = ({ familyData }) => {
  const [activeView, setActiveView] = useState('currency');

  if (!familyData?.allocation) {
    return (
      <div className="bg-cp-card border border-cp-border rounded-cp-md p-6">
        <h2 className="text-xl font-medium text-cp-text tracking-tight mb-4">Family Allocation</h2>
        <p className="text-cp-muted text-center py-8">No allocation data available</p>
      </div>
    );
  }

  const { allocation } = familyData;
  const colors = FAMILY_ALLOCATION_COLORS[activeView] || FAMILY_ALLOCATION_COLORS.currency;

  const chartData = (() => {
    switch (activeView) {
      case 'currency':
        return allocation.byCurrency.map((item, idx) => ({
          name: item.currency,
          value: item.percentage,
          color: colors[idx % colors.length],
        }));
      case 'sector':
        return allocation.bySector.map((item, idx) => ({
          name: item.sector,
          value: item.percentage,
          color: colors[idx % colors.length],
        }));
      case 'risk':
        return allocation.byRisk.map((item, idx) => ({
          name: item.level,
          value: item.percentage,
          color: colors[idx % colors.length],
        }));
      default: {
        const _exhaustive = activeView;
        void _exhaustive;
        return [];
      }
    }
  })();

  const tabClass = (view) =>
    `px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
      activeView === view
        ? 'border-cp-accent text-cp-accent'
        : 'border-transparent text-cp-muted hover:text-cp-text'
    }`;

  return (
    <div className="bg-cp-card border border-cp-border rounded-cp-md p-6">
      <h2 className="text-xl font-medium text-cp-text tracking-tight mb-4">Family Allocation</h2>

      <div className="flex gap-2 mb-6 border-b border-cp-border">
        <button type="button" onClick={() => setActiveView('currency')} className={tabClass('currency')}>
          Currency
        </button>
        <button type="button" onClick={() => setActiveView('sector')} className={tabClass('sector')}>
          Sector
        </button>
        <button type="button" onClick={() => setActiveView('risk')} className={tabClass('risk')}>
          Risk Level
        </button>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
        <DonutChart
          data={chartData}
          nameKey="name"
          valueKey="value"
          colors={colors}
          size={180}
          formatValue={(value) => `${Number(value).toFixed(1)}%`}
        />
        <div className="w-full lg:flex-1">
          <AllocationLegend
            data={chartData}
            nameKey="name"
            valueKey="value"
            colors={colors}
            formatValue={(value) => `${Number(value).toFixed(1)}%`}
            formatPercent={() => null}
          />
        </div>
      </div>
    </div>
  );
};

export default FamilyAllocation;
