import { useMemo } from 'react';
import { BarList, formatChartMoney } from '@/design/charts';
import { lightPalette } from '@/design/tokens';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import type { Allocation, TopHolding } from '@/types/analytics';
import type { CurrencyCode } from '@/types/currency';
import { convertAllocationForDisplay } from '@/utils/currencyTotals';

interface TopHoldingsChartProps {
  holdings?: TopHolding[];
  allocation?: Allocation | null;
  currency?: CurrencyCode;
}

const TopHoldingsChart = ({ holdings, allocation, currency }: TopHoldingsChartProps) => {
  const { displayCurrency, convertAmount } = useDisplayCurrency(currency);

  const convertedHoldings = useMemo(() => {
    const source = allocation || { topHoldings: holdings };
    const converted = convertAllocationForDisplay(source, displayCurrency, convertAmount);
    return converted?.topHoldings || [];
  }, [holdings, allocation, displayCurrency, convertAmount]);

  if (!convertedHoldings.length) return null;

  const rows = convertedHoldings.map((h) => ({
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
        formatValue={(value) => formatChartMoney(value, displayCurrency)}
        formatSecondary={(row) => row.secondary}
      />
    </div>
  );
};

export default TopHoldingsChart;
