import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { currencyService } from '../services/currency';

const CurrencyContext = createContext();

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

export const CurrencyProvider = ({ children }) => {
  const [displayCurrency, setDisplayCurrency] = useState(() => {
    // Get from localStorage or default to USD
    return localStorage.getItem('displayCurrency') || 'USD';
  });
  const [exchangeRates, setExchangeRates] = useState({});
  const [isLoadingRates, setIsLoadingRates] = useState(false);
  const [ratesError, setRatesError] = useState(null);

  // Load exchange rates
  const loadExchangeRates = useCallback(async (baseCurrency = 'USD') => {
    // Check if Clerk is initialized before making API calls
    if (typeof window === 'undefined' || !window.Clerk) {
      console.debug('Clerk not initialized yet, skipping exchange rate load');
      return;
    }

    // Check if user is authenticated
    try {
      const session = window.Clerk.session;
      if (!session) {
        console.debug('No active session, skipping exchange rate load');
        return;
      }
    } catch (error) {
      console.debug('Error checking Clerk session:', error);
      return;
    }

    setIsLoadingRates(true);
    setRatesError(null);
    try {
      const rates = await currencyService.getExchangeRates(baseCurrency);
      setExchangeRates(rates);
    } catch (error) {
      // Only log as error if it's not a Clerk initialization issue
      if (error.message && !error.message.includes('Clerk not initialized')) {
        console.error('Failed to load exchange rates:', error);
        setRatesError(error.message);
      } else {
        console.debug('Failed to load exchange rates (Clerk not ready):', error.message);
      }
    } finally {
      setIsLoadingRates(false);
    }
  }, []);

  // Convert amount from one currency to another
  // Exchange rates are relative to USD (base)
  // rates[currency] means: 1 USD = rates[currency] currency
  // So to convert from USD to currency: amount * rate
  // To convert from currency to USD: amount / rate
  const convertAmount = useCallback((amount, fromCurrency, toCurrency) => {
    if (!amount || amount === 0) return 0;
    if (fromCurrency === toCurrency) return amount;

    // If we have exchange rates, use them
    // Rates are always relative to USD (1 USD = X currency)
    if (exchangeRates && Object.keys(exchangeRates).length > 0) {
      // If converting from USD to target: amount * rate[target]
      // Example: 100 USD * 1.355 (CAD rate) = 135.5 CAD
      if (fromCurrency === 'USD') {
        const rate = exchangeRates[toCurrency];
        if (rate && rate > 0) {
          return amount * rate;
        }
      }
      
      // If converting from source to USD: amount / rate[source]
      // Example: 100 CAD / 1.355 (CAD rate) = 73.8 USD
      if (toCurrency === 'USD') {
        const rate = exchangeRates[fromCurrency];
        if (rate && rate > 0) {
          return amount / rate;
        }
      }
      
      // If converting between two non-USD currencies:
      // Convert to USD first, then to target
      // Example: 100 CAD to INR
      // Step 1: 100 CAD / 1.355 = 73.8 USD
      // Step 2: 73.8 USD * 83.25 (INR rate) = 6143.9 INR
      const fromRate = exchangeRates[fromCurrency];
      const toRate = exchangeRates[toCurrency];
      if (fromRate && fromRate > 0 && toRate && toRate > 0) {
        // Convert to USD: amount / fromRate
        const amountInUSD = amount / fromRate;
        // Convert to target: amountInUSD * toRate
        return amountInUSD * toRate;
      }
    }

    // Fallback: return original amount if conversion not available
    // This happens when rates aren't loaded yet or currency not supported
    if (fromCurrency !== 'USD' || toCurrency !== 'USD') {
      // Only log warning if rates object exists but doesn't have the needed rate
      if (exchangeRates && Object.keys(exchangeRates).length > 0) {
        console.debug(`Currency conversion not available: ${fromCurrency} to ${toCurrency}. Available rates:`, Object.keys(exchangeRates));
      }
    }
    return amount;
  }, [exchangeRates]);

  // Convert portfolio totals to display currency
  const convertPortfolioTotals = useCallback(async (totals, targetCurrency) => {
    if (!totals || typeof totals !== 'object') return 0;

    // Prepare amounts array for conversion
    const amounts = Object.entries(totals)
      .filter(([currency, amount]) => amount > 0)
      .map(([currency, amount]) => ({
        currency,
        amount,
        description: `${currency} holdings`
      }));

    if (amounts.length === 0) return 0;

    try {
      const result = await currencyService.convertPortfolio(amounts, targetCurrency);
      return result?.totalInBase || 0;
    } catch (error) {
      console.error('Failed to convert portfolio totals:', error);
      // Fallback: try manual conversion
      let total = 0;
      for (const [currency, amount] of Object.entries(totals)) {
        if (amount > 0) {
          total += convertAmount(amount, currency, targetCurrency);
        }
      }
      return total;
    }
  }, [convertAmount]);

  // Update display currency and save to localStorage
  const updateDisplayCurrency = useCallback((currency) => {
    setDisplayCurrency(currency);
    localStorage.setItem('displayCurrency', currency);
    // Reload exchange rates for the new currency
    loadExchangeRates(currency);
  }, [loadExchangeRates]);

  // Load exchange rates on mount and when display currency changes
  // Always load rates relative to USD for consistency
  // Wait for Clerk to be initialized before loading rates
  useEffect(() => {
    let timeoutId = null;
    
    // Wait for Clerk to be available
    const checkAndLoadRates = () => {
      if (typeof window !== 'undefined' && window.Clerk) {
        // Small delay to ensure Clerk is fully initialized
        timeoutId = setTimeout(() => {
          loadExchangeRates('USD');
        }, 500);
      } else {
        // Retry after a short delay if Clerk isn't ready yet
        timeoutId = setTimeout(() => {
          checkAndLoadRates();
        }, 1000);
      }
    };

    checkAndLoadRates();
    
    // Cleanup function
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [loadExchangeRates]);

  const value = {
    displayCurrency,
    setDisplayCurrency: updateDisplayCurrency,
    exchangeRates,
    isLoadingRates,
    ratesError,
    convertAmount,
    convertPortfolioTotals,
    loadExchangeRates
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

