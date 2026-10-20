import { createContext, useContext } from 'react';
import type { ConvertAmount, CurrencyCode, ExchangeRates, FxRateSource } from '@/types/currency';

export interface CurrencyContextValue {
  displayCurrency: CurrencyCode;
  setDisplayCurrency: (currency: CurrencyCode) => void;
  exchangeRates: ExchangeRates;
  /** YYYY-MM-DD from the latest getRates quote, or null before rates load. */
  ratesAsOf: string | null;
  ratesSource: FxRateSource | null;
  isLoadingRates: boolean;
  ratesError: string | null;
  convertAmount: ConvertAmount;
  loadExchangeRates: (baseCurrency?: string) => Promise<void>;
}

export const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export const useCurrency = (): CurrencyContextValue => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
