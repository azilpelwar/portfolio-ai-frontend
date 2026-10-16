import type { ExchangeRates } from '@/types/currency';

/**
 * Convert amount using USD-relative exchange rates.
 * Behaviour matches CurrencyContext.convertAmount (characterization lock).
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: ExchangeRates,
): number {
  if (!amount || amount === 0) return 0;
  if (fromCurrency === toCurrency) return amount;

  // If we have exchange rates, use them
  // Rates are always relative to USD (1 USD = X currency)
  if (rates && Object.keys(rates).length > 0) {
    // If converting from USD to target: amount * rate[target]
    if (fromCurrency === 'USD') {
      const rate = rates[toCurrency];
      if (rate && rate > 0) {
        return amount * rate;
      }
    }

    // If converting from source to USD: amount / rate[source]
    if (toCurrency === 'USD') {
      const rate = rates[fromCurrency];
      if (rate && rate > 0) {
        return amount / rate;
      }
    }

    // If converting between two non-USD currencies:
    // Convert to USD first, then to target
    const fromRate = rates[fromCurrency];
    const toRate = rates[toCurrency];
    if (fromRate && fromRate > 0 && toRate && toRate > 0) {
      const amountInUSD = amount / fromRate;
      return amountInUSD * toRate;
    }
  }

  // Fallback: return original amount if conversion not available
  if (fromCurrency !== 'USD' || toCurrency !== 'USD') {
    if (rates && Object.keys(rates).length > 0) {
      console.debug(
        `Currency conversion not available: ${fromCurrency} to ${toCurrency}. Available rates:`,
        Object.keys(rates),
      );
    }
  }
  return amount;
}
