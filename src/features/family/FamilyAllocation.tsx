import { useState } from 'react';
import {
  AllocationLegend,
  DonutChart,
  FAMILY_ALLOCATION_COLORS,
} from '@/design/charts';
import type { FamilyData } from '@/types/family';

type AllocationView = 'currency' | 'sector' | 'risk';

interface FamilyAllocationProps {
  familyData: FamilyData | null;
}

interface ChartDatum {
  name: string;
  value: number;
  color: string;
}

const FamilyAllocation = ({ familyData }: FamilyAllocationProps) => {
  const [activeView, setActiveView] = useState<AllocationView>('currency');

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

  const colorAt = (idx: number): string =>
    colors[idx % colors.length] ?? colors[0] ?? '';

  const chartData = ((): ChartDatum[] => {
    switch (activeView) {
      case 'currency':
        return allocation.byCurrency.map((item, idx) => ({
          name: item.currency,
          value: item.percentage,
          color: colorAt(idx),
        }));
      case 'sector':
        return allocation.bySector.map((item, idx) => ({
          name: item.sector,
          value: item.percentage,
          color: colorAt(idx),
        }));
      case 'risk':
        return allocation.byRisk.map((item, idx) => ({
          name: item.level,
          value: item.percentage,
          color: colorAt(idx),
        }));
      default: {
        const _exhaustive: never = activeView;
        void _exhaustive;
        return [];
      }
    }
  })();

  const tabClass = (view: AllocationView) =>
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
