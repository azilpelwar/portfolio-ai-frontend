import { apiRequest } from '@/lib/api/client';
import type { ExchangeRateQuote, ExchangeRates, FxRateSource } from '@/types/currency';

interface GetRatesBody {
  success?: boolean;
  data?: ExchangeRates;
  asOf?: string | null;
  source?: string | null;
}

function readAsOf(value: string | null | undefined): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function readFxSource(value: string | null | undefined): FxRateSource | null {
  if (value === 'db' || value === 'live') return value;
  return null;
}

export const currencyService = {
  async getExchangeRates(baseCurrency = 'USD'): Promise<ExchangeRateQuote | undefined> {
    const data = await apiRequest<GetRatesBody>('/currency-convert', {
      method: 'POST',
      body: { action: 'getRates', baseCurrency },
      fallbackMessage: 'Failed to get exchange rates',
      parseErrorBody: false,
    });
    if (data === undefined) return undefined;
    if (!data.success) {
      return { rates: {}, asOf: null, source: null };
    }
    return {
      rates: data.data ?? {},
      asOf: readAsOf(data.asOf),
      source: readFxSource(data.source),
    };
  },
};
