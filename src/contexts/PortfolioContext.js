import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { portfolioService } from '../services/portfolio';

const PortfolioContext = createContext();

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};

export const PortfolioProvider = ({ children }) => {
  const [portfolioData, setPortfolioData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const isLoadingRef = useRef(false);
  const lastFetchTime = useRef(null);
  const portfolioDataRef = useRef(null);
  const CACHE_DURATION = 30000; // 30 seconds cache

  // Keep ref in sync with state
  React.useEffect(() => {
    portfolioDataRef.current = portfolioData;
  }, [portfolioData]);

  const loadPortfolio = useCallback(async (forceRefresh = false) => {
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
      
      const holdings = response.success ? response.data : [];
      
      // Calculate totals by currency
      const totalValue = { USD: 0, CAD: 0, INR: 0 };
      holdings.forEach(holding => {
        const currency = holding.currency;
        const currentValue = holding.currentValue || holding.totalInvested;
        totalValue[currency] = (totalValue[currency] || 0) + currentValue;
      });
      
      const data = {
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
    } catch (error) {
      console.error('❌ Failed to load portfolio:', error);
      const errorMessage = error.message || 'Failed to load portfolio data';
      setError(errorMessage);
      
      // Set default empty portfolio structure
      const emptyData = {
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

  const value = {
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

