/**
 * Bank Service - API calls for email bank integration
 */

import { getApiUrl, getAuthHeaders, handleApiError } from '../config/api';

export const bankService = {
  // ==================== GMAIL CONNECTION ====================
  
  /**
   * Get Gmail OAuth authorization URL
   */
  async getGmailAuthUrl() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/gmail/auth-url'), {
        method: 'GET',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to get Gmail auth URL: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Error getting Gmail auth URL:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw error;
    }
  },

  /**
   * Get Gmail connection status
   * @param {AbortSignal} signal - Optional AbortSignal to cancel request
   * @param {Headers} preFetchedHeaders - Optional pre-fetched headers to avoid duplicate token calls
   */
  async getGmailStatus(signal = null, preFetchedHeaders = null) {
    const makeRequest = async () => {
      const headers = preFetchedHeaders || await getAuthHeaders();
      const response = await fetch(getApiUrl('/gmail/status'), {
        method: 'GET',
        headers,
        signal // Pass AbortSignal to cancel request if needed
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to get Gmail status: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      // Don't log or handle AbortError (request was cancelled intentionally)
      if (error.name === 'AbortError') {
        throw error;
      }
      console.error('Error getting Gmail status:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw error;
    }
  },

  /**
   * Disconnect Gmail
   */
  async disconnectGmail() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/gmail/disconnect'), {
        method: 'POST',
        headers,
        body: JSON.stringify({})
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to disconnect Gmail: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Error disconnecting Gmail:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw error;
    }
  },

  // ==================== BANK ACCOUNTS ====================

  /**
   * Get all bank accounts
   * @param {Headers} headers - Optional pre-fetched headers to avoid duplicate token calls
   */
  async getBankAccounts(headers = null) {
    const makeRequest = async (requestHeaders) => {
      const response = await fetch(getApiUrl('/bank/accounts'), {
        method: 'GET',
        headers: requestHeaders
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to fetch bank accounts: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      // Use provided headers or fetch new ones
      const requestHeaders = headers || await getAuthHeaders();
      return await makeRequest(requestHeaders);
    } catch (error) {
      console.error('Error fetching bank accounts:', error);
      if (error.status) {
        // Retry with fresh headers
        const retryFn = async () => {
          const freshHeaders = await getAuthHeaders();
          return await makeRequest(freshHeaders);
        };
        return await handleApiError(error, retryFn);
      }
      throw error;
    }
  },

  // ==================== TRANSACTIONS ====================

  /**
   * Get bank transactions
   * @param {Object} filters - Optional filters
   * @param {string} filters.accountId - Filter by account
   * @param {string} filters.startDate - Start date (YYYY-MM-DD)
   * @param {string} filters.endDate - End date (YYYY-MM-DD)
   * @param {number} filters.limit - Max results
   * @param {Headers} headers - Optional pre-fetched headers to avoid duplicate token calls
   */
  async getTransactions(filters = {}, headers = null) {
    const makeRequest = async (requestHeaders) => {
      const params = new URLSearchParams();
      if (filters.accountId) params.append('accountId', filters.accountId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.limit) params.append('limit', filters.limit);

      const queryString = params.toString();
      const url = queryString 
        ? `${getApiUrl('/bank/transactions')}?${queryString}`
        : getApiUrl('/bank/transactions');

      const response = await fetch(url, {
        method: 'GET',
        headers: requestHeaders
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to fetch transactions: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      // Use provided headers or fetch new ones
      const requestHeaders = headers || await getAuthHeaders();
      return await makeRequest(requestHeaders);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      if (error.status) {
        // Retry with fresh headers
        const retryFn = async () => {
          const freshHeaders = await getAuthHeaders();
          return await makeRequest(freshHeaders);
        };
        return await handleApiError(error, retryFn);
      }
      throw error;
    }
  },

  /**
   * Get both accounts and transactions in parallel. Same token is used for both
   * (one token per user session, reused for all API calls).
   * @param {Object} transactionFilters - Optional filters for transactions
   * @param {Headers} preFetchedHeaders - Optional pre-fetched headers to avoid duplicate token calls
   */
  async getAccountsAndTransactions(transactionFilters = {}, preFetchedHeaders = null) {
    const headers = preFetchedHeaders || await getAuthHeaders();

    const [accountsData, transactionsData] = await Promise.all([
      this.getBankAccounts(headers),
      this.getTransactions(transactionFilters, headers)
    ]);

    return {
      accounts: accountsData.accounts || accountsData || [],
      transactions: transactionsData.transactions || transactionsData || []
    };
  },

  /**
   * Sync transactions from Gmail
   * @param {number} daysBack - Number of days to sync (default 30)
   */
  async syncTransactions(daysBack = 30) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const requestBody = { daysBack };
      const bodyString = JSON.stringify(requestBody);
      
      // Validate request body
      if (!bodyString || bodyString === '{}') {
        throw new Error('Invalid request body: daysBack is required');
      }
      
      const response = await fetch(getApiUrl('/bank/sync'), {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: bodyString
      });
      
      if (!response.ok) {
        let errorMessage = null;
        let errorBody = null;
        try {
          errorBody = await response.json();
          errorMessage = errorBody.message || errorBody.error || null;
          
          // Provide user-friendly error messages
          if (errorBody.error === 'Gmail not connected' || errorMessage?.includes('No active Gmail connection')) {
            errorMessage = 'Gmail is not connected. Please connect your Gmail account to sync transactions.';
          } else if (errorMessage?.includes('reconnect your Gmail account') || errorBody.requiresReconnect) {
            errorMessage = 'Gmail connection expired. Please reconnect your Gmail account.';
          }
        } catch (e) {
          console.error('❌ Failed to parse error response:', e);
          // If response body is not JSON, ignore
        }
        
        const error = new Error(errorMessage || `Failed to sync transactions: ${response.statusText}`);
        error.status = response.status;
        error.body = errorBody;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Error syncing transactions:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw error;
    }
  }
};

