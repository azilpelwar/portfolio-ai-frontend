import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import FamilyMemberCard from '@/features/family/FamilyMemberCard';
import type { FamilyMember } from '@/types/family';
import type { CurrencyContextValue } from '@/contexts/currencyContext';

const navigate = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
}));

const convertAmount = vi.fn(
  (amount: number, from: string, to: string) => (from === to ? amount : amount * 2),
);

vi.mock('@/contexts/currencyContext', () => ({
  useCurrency: (): Pick<CurrencyContextValue, 'displayCurrency' | 'convertAmount'> => ({
    displayCurrency: 'USD',
    convertAmount,
  }),
}));

const member: FamilyMember = {
  id: '1',
  name: 'Alex',
  relation: 'self',
  email: 'alex@example.com',
  totalValue: { USD: 100, CAD: 50, INR: 0 },
  portfolios: 2,
  holdings: 4,
};

describe('FamilyMemberCard', () => {
  it('renders the display-currency total from converted member values', () => {
    convertAmount.mockClear();
    render(<FamilyMemberCard member={member} />);

    // USD 100 kept, CAD 50 → 100 via mock (×2)
    expect(screen.getByText('$200.00')).toBeInTheDocument();
    expect(screen.getByText('Alex')).toBeInTheDocument();
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(convertAmount).toHaveBeenCalled();
  });

  it('renders $0.00 when totalValue is missing', () => {
    const bare = { ...member, totalValue: undefined as unknown as FamilyMember['totalValue'] };
    render(<FamilyMemberCard member={bare} />);
    expect(screen.getByText('$0.00')).toBeInTheDocument();
  });
});
