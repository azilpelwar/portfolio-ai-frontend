import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { portfolioService } from '@/services/portfolio';
import { getErrorMessage } from '@/lib/api/errors';
import type { PortfolioData } from '@/types/portfolio';
import { summarizeHoldings } from '@/utils/currencyTotals';

export interface PortfolioContextValue {
  portfolioData: PortfolioData | null;
  isLoading: boolean;
  error: string | null;
  loadPortfolio: (forceRefresh?: boolean) => Promise<PortfolioData | null>;
  refreshPortfolio: () => Promise<PortfolioData | null>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const usePortfolio = (): PortfolioContextValue => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};

interface PortfolioProviderProps {
  children: ReactNode;
}

export const PortfolioProvider = ({ children }: PortfolioProviderProps) => {
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isLoadingRef = useRef(false);
  const lastFetchTime = useRef<number | null>(null);
  const portfolioDataRef = useRef<PortfolioData | null>(null);
  const CACHE_DURATION = 30000; // 30 seconds cache

  // Keep ref in sync with state
  useEffect(() => {
    portfolioDataRef.current = portfolioData;
  }, [portfolioData]);

  const loadPortfolio = useCallback(async (forceRefresh = false): Promise<PortfolioData | null> => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      return portfolioDataRef.current;
    }

    // Use cached data if available and not forcing refresh
    const now = Date.now();
    const currentData = portfolioDataRef.current;
    if (!forceRefresh && currentData && lastFetchTime.current && (now - lastFetchTime.current < CACHE_DURATION)) {
      return currentData;
    }

    isLoadingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await portfolioService.getPortfolio();
      // handleApiError may return undefined; prior JS threw on response.success access → catch
      if (response === undefined) {
        throw new Error('Failed to load portfolio data');
      }

      const holdings = response.success ? response.data : [];
      const totalValue = summarizeHoldings(holdings);

      const data: PortfolioData = {
        holdings: holdings,
        totalValue: totalValue,
        performance: { 
          dailyChange: { USD: 0, CAD: 0, INR: 0 }, 
          weeklyChange: { USD: 0, CAD: 0, INR: 0 } 
        },
        lastUpdated: response.timestamp || new Date().toISOString()
      };
      
      setPortfolioData(data);
      lastFetchTime.current = now;
      setError(null);
      return data;
    } catch (error: unknown) {
      console.error('❌ Failed to load portfolio:', error);
      const errorMessage = getErrorMessage(error, 'Failed to load portfolio data');
      setError(errorMessage);
      
      // Set default empty portfolio structure
      const emptyData: PortfolioData = {
        totalValue: { USD: 0, CAD: 0, INR: 0 },
        holdings: [],
        performance: { dailyChange: { USD: 0, CAD: 0, INR: 0 }, weeklyChange: { USD: 0, CAD: 0, INR: 0 } },
        lastUpdated: new Date().toISOString()
      };
      setPortfolioData(emptyData);
      return emptyData;
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  }, []);

  const refreshPortfolio = useCallback(() => {
    return loadPortfolio(true);
  }, [loadPortfolio]);

  const value: PortfolioContextValue = {
    portfolioData,
    isLoading,
    error,
    loadPortfolio,
    refreshPortfolio,
  };

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
};
