import { createContext, useContext } from 'react';
import type { PortfolioData } from '@/types/portfolio';

export interface PortfolioContextValue {
  portfolioData: PortfolioData | null;
  isLoading: boolean;
  error: string | null;
  loadPortfolio: (forceRefresh?: boolean) => Promise<PortfolioData | null>;
  refreshPortfolio: () => Promise<PortfolioData | null>;
}

export const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const usePortfolio = (): PortfolioContextValue => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};
