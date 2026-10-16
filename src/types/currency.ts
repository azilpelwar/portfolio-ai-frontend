export type CurrencyCode = 'USD' | 'CAD' | 'INR';
/** Keyed by currency code. Backend may send codes outside CurrencyCode, so keys are strings. */
export type CurrencyAmounts = Record<string, number>;
/** Relative to USD: 1 USD = rates[code] */
export type ExchangeRates = Record<string, number>;
export type ConvertAmount = (amount: number, from: string, to: string) => number;
