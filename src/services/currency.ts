import { apiRequest } from '@/lib/api/client';
import type { ExchangeRates } from '@/types/currency';

export const currencyService = {
  async getExchangeRates(baseCurrency = 'USD'): Promise<ExchangeRates | undefined> {
    const data = await apiRequest<{ success?: boolean; data?: ExchangeRates }>(
      '/currency-convert',
      {
        method: 'POST',
        body: { action: 'getRates', baseCurrency },
        fallbackMessage: 'Failed to get exchange rates',
        parseErrorBody: false,
      },
    );
    if (data === undefined) return undefined;
    return data.success ? data.data : {};
  },
};
