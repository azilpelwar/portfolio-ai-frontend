import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PortfolioPage from '@/features/portfolio/PortfolioPage';
import { PortfolioContext, type PortfolioContextValue } from '@/contexts/usePortfolio';

vi.mock('@/components/ui/CurrencySwitch', () => ({ default: () => null }));
vi.mock('@/features/portfolio/HoldingForm', () => ({
  default: ({ isOpen }: { isOpen: boolean }) => (isOpen ? <div data-testid="holding-form" /> : null),
}));

function renderPage(path = '/portfolio') {
  const value: PortfolioContextValue = {
    portfolioData: { holdings: [], totalValue: { USD: 0, CAD: 0, INR: 0 } } as unknown as PortfolioContextValue['portfolioData'],
    isLoading: false,
    error: null,
    loadPortfolio: vi.fn(async () => null),
    refreshPortfolio: vi.fn(async () => null),
  };
  return render(
    <MemoryRouter initialEntries={[path]}>
      <PortfolioContext.Provider value={value}>
        <PortfolioPage />
      </PortfolioContext.Provider>
    </MemoryRouter>,
  );
}

describe('PortfolioPage with no holdings', () => {
  it('explains holdings and hides filters and the fake portfolio picker', () => {
    renderPage();
    expect(screen.getByTestId('holdings-empty')).toHaveTextContent('No holdings yet');
    expect(screen.queryByPlaceholderText(/search holdings/i)).not.toBeInTheDocument();
    expect(screen.queryByText('My Growth Portfolio')).not.toBeInTheDocument();
  });

  it('opens the add form from the empty state', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Add your first holding' }));
    expect(screen.getByTestId('holding-form')).toBeInTheDocument();
  });

  it('opens the add form straight away with ?add=1', () => {
    renderPage('/portfolio?add=1');
    expect(screen.getByTestId('holding-form')).toBeInTheDocument();
  });
});
