import { getApiUrl, getAuthHeaders, handleApiError } from '../config/api';

export const currencyService = {
  /**
   * Convert a single amount between currencies
   */
  async convert(fromCurrency, toCurrency, amount) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/currency-convert'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'convert',
          fromCurrency,
          toCurrency,
          amount
        })
      });

      if (!response.ok) {
        const error = new Error(`Failed to convert currency: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }

      const data = await response.json();
      return data.success ? data.data : null;
    };

    try {
      return await makeRequest();
    } catch (error) {
      return await handleApiError(error, makeRequest);
    }
  },

  /**
   * Get current exchange rates for a base currency
   */
  async getExchangeRates(baseCurrency = 'USD') {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/currency-convert'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'getRates',
          baseCurrency
        })
      });

      if (!response.ok) {
        const error = new Error(`Failed to get exchange rates: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }

      const data = await response.json();
      return data.success ? data.data : {};
    };

    try {
      return await makeRequest();
    } catch (error) {
      return await handleApiError(error, makeRequest);
    }
  },

  /**
   * Convert portfolio amounts to a base currency
   */
  async convertPortfolio(amounts, baseCurrency = 'USD') {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/currency-convert'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'convertPortfolio',
          amounts,
          baseCurrency
        })
      });

      if (!response.ok) {
        const error = new Error(`Failed to convert portfolio: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }

      const data = await response.json();
      return data.success ? data.data : null;
    };

    try {
      return await makeRequest();
    } catch (error) {
      return await handleApiError(error, makeRequest);
    }
  }
};

