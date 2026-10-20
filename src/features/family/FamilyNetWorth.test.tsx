import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import FamilyNetWorth from '@/features/family/FamilyNetWorth';
import type { FamilyData } from '@/types/family';
import type { CurrencyContextValue } from '@/contexts/currencyContext';

vi.mock('@/design/charts', () => ({
  TimeSeriesChart: () => <div data-testid="time-series" />,
}));

const convertAmount = vi.fn(
  (amount: number, from: string, to: string) => (from === to ? amount : amount),
);

vi.mock('@/contexts/currencyContext', () => ({
  useCurrency: (): Pick<CurrencyContextValue, 'displayCurrency' | 'convertAmount'> => ({
    displayCurrency: 'USD',
    convertAmount,
  }),
}));

const familyData: FamilyData = {
  totalNetWorth: { USD: 1000, CAD: 0, INR: 0 },
  monthlyChange: 2.5,
  yearlyChange: 10,
  members: [],
  allocation: { byCurrency: [], bySector: [], byRisk: [] },
};

describe('FamilyNetWorth', () => {
  it('renders the converted family net worth and change percentages', () => {
    render(<FamilyNetWorth familyData={familyData} />);

    expect(screen.getByText('Family Net Worth')).toBeInTheDocument();
    expect(screen.getByText('$1,000.00')).toBeInTheDocument();
    expect(screen.getByText('+2.5%')).toBeInTheDocument();
    expect(screen.getByText('+10.0%')).toBeInTheDocument();
    expect(screen.getByTestId('time-series')).toBeInTheDocument();
  });

  it('treats a null familyData total as zero', () => {
    render(<FamilyNetWorth familyData={null} />);
    expect(screen.getByText('$0.00')).toBeInTheDocument();
  });
});
