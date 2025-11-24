import { getApiUrl, getAuthHeaders, handleApiError, clearTokenCache, getAuthToken } from '../config/api';

export const brokerService = {
  // Initiate Kite OAuth flow
  async initiateKiteAuth() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/broker/kite/auth'), {
        method: 'POST',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to initiate Kite auth: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to initiate Kite auth:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to initiate Kite authentication. Please try again.');
    }
  },

  // Handle OAuth callback
  async handleKiteCallback(requestToken) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const requestBody = {
        request_token: requestToken
      };

      const response = await fetch(getApiUrl('/auth/kite/callback'), {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to handle Kite callback: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to handle Kite callback:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to complete Kite authentication. Please try again.');
    }
  },

  // Sync holdings from Kite
  async syncKiteHoldings() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/broker/kite/holdings'), {
        method: 'GET',
        headers
      });
      
      if (!response.ok) {
        // Try to parse error response body for details and message
        let errorDetails = null;
        let errorMessage = null;
        try {
          const errorBody = await response.json();
          errorDetails = errorBody.details || null;
          errorMessage = errorBody.message || errorBody.error || null;
        } catch (e) {
          // If response body is not JSON, ignore
        }
        
        const error = new Error(errorMessage || `Failed to sync Kite holdings: ${response.statusText}`);
        error.status = response.status;
        error.details = errorDetails;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to sync Kite holdings:', error);
      if (error.status) {
        // If error has details with requiresReconnection, preserve it
        if (error.details) {
          const apiError = new Error(error.message || 'Failed to sync holdings from Kite');
          apiError.status = error.status;
          apiError.details = error.details;
          throw apiError;
        }
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to sync holdings from Kite. Please try again.');
    }
  },

  // Disconnect Kite broker
  async disconnectKite() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/broker/kite/disconnect'), {
        method: 'DELETE',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to disconnect Kite: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to disconnect Kite:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to disconnect Kite account. Please try again.');
    }
  },

  // Get broker connection status
  async getBrokerStatus() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/broker/status'), {
        method: 'GET',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to get broker status: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to get broker status:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to get broker status. Please try again.');
    }
  },

  // Future broker support - Questrade
  async handleQuestradeCallback(requestToken) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const requestBody = {
        request_token: requestToken
      };

      const response = await fetch(getApiUrl('/auth/questrade/callback'), {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to handle Questrade callback: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to handle Questrade callback:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to complete Questrade authentication. Please try again.');
    }
  },

  // Future broker support - Wealthsimple
  async handleWealthsimpleCallback(requestToken) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const requestBody = {
        request_token: requestToken
      };

      const response = await fetch(getApiUrl('/auth/wealthsimple/callback'), {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to handle Wealthsimple callback: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to handle Wealthsimple callback:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to complete Wealthsimple authentication. Please try again.');
    }
  },

  // ============= PLAID INTEGRATION =============
  
  // Create Plaid Link Token
  async createPlaidLinkToken() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/plaid'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'create_link_token'
        })
      });
      
      if (!response.ok) {
        // Try to parse error response body for specific error message
        let errorMessage = null;
        let errorDetails = null;
        try {
          const errorBody = await response.json();
          errorMessage = errorBody.message || errorBody.error || null;
          errorDetails = errorBody.details || null;
        } catch (e) {
          // If response body is not JSON, ignore
        }
        
        const error = new Error(errorMessage || `Failed to create Plaid link token: ${response.statusText}`);
        error.status = response.status;
        error.details = errorDetails;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to create Plaid link token:', error);
      
      // Check for network-level errors (failed to fetch, CORS, etc.)
      if (error.message && (
        error.message.includes('Failed to fetch') ||
        error.message.includes('NetworkError') ||
        error.message.includes('Network request failed') ||
        error.name === 'TypeError' && error.message.includes('fetch')
      )) {
        // Network error - likely CORS, connection refused, or server unreachable
        const apiUrl = getApiUrl('/plaid');
        throw new Error(
          `Network error: Unable to reach the API server. ` +
          `Please check:\n` +
          `1. API URL is correct: ${apiUrl}\n` +
          `2. Server is running and accessible\n` +
          `3. CORS is properly configured on the backend\n` +
          `4. No firewall/proxy blocking the request\n\n` +
          `Original error: ${error.message}`
        );
      }
      
      if (error.status) {
        // If error has details, preserve it
        if (error.details) {
          const apiError = new Error(error.message || 'Failed to initialize Plaid connection');
          apiError.status = error.status;
          apiError.details = error.details;
          throw apiError;
        }
        // For auth errors (401/403), let handleApiError handle retry logic
        if (error.status === 401 || error.status === 403) {
          try {
            return await handleApiError(error, makeRequest);
          } catch (authError) {
            // handleApiError will throw if refresh fails, preserve that error
            throw authError;
          }
        }
        // For other HTTP errors, throw with the actual error message from API
        throw new Error(error.message || 'Failed to initialize Plaid connection. Please try again.');
      }
      // Other errors (including network errors that weren't caught above)
      throw new Error(error.message || 'Failed to initialize Plaid connection. Please check your connection and try again.');
    }
  },

  // Exchange Plaid Public Token
  async exchangePlaidPublicToken(publicToken) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/plaid'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'exchange_token',
          public_token: publicToken
        })
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to exchange Plaid token: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to exchange Plaid token:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to connect Plaid account. Please try again.');
    }
  },

  // Get Plaid Connected Institutions
  async getPlaidInstitutions() {
    const makeRequest = async (forceTokenRefresh = false) => {
      try {
        // Force token refresh if requested (for retry after CORS/auth error)
        const headers = forceTokenRefresh 
          ? {
              'Authorization': `Bearer ${await getAuthToken(true)}`,
              'Content-Type': 'application/json'
            }
          : await getAuthHeaders();
        
        const response = await fetch(getApiUrl('/plaid'), {
          method: 'POST',
          headers,
          body: JSON.stringify({
            action: 'get_institutions'
          })
        });
        
        if (!response.ok) {
          const error = new Error(`Failed to get Plaid institutions: ${response.statusText}`);
          error.status = response.status;
          throw error;
        }
        
        return await response.json();
      } catch (fetchError) {
        // Handle CORS errors (which occur when authorizer denies and no CORS headers are present)
        // CORS errors don't have a status code, so we need to detect them differently
        if (fetchError.name === 'TypeError' && fetchError.message.includes('fetch')) {
          // This is likely a CORS error from authorizer denial (403 without CORS headers)
          // Try refreshing token and retrying once
          if (!forceTokenRefresh) {
            console.warn('Possible CORS/auth error, refreshing token and retrying...');
            // Clear token cache and force refresh
            clearTokenCache();
            // Retry with fresh token
            return await makeRequest(true);
          }
          // If retry also fails, throw a more helpful error
          const authError = new Error('Authentication failed. Please sign in again.');
          authError.status = 403;
          throw authError;
        }
        throw fetchError;
      }
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to get Plaid institutions:', error);
      if (error.status) {
        return await handleApiError(error, () => makeRequest(false));
      }
      throw new Error('Failed to load connected institutions. Please try again.');
    }
  },

  // Sync Plaid Holdings for Specific Institution
  async syncPlaidHoldings(itemId) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/plaid'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'sync_holdings',
          item_id: itemId
        })
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to sync Plaid holdings: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to sync Plaid holdings:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to sync holdings. Please try again.');
    }
  },

  // Sync All Plaid Holdings
  async syncAllPlaidHoldings() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/plaid'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'sync_all'
        })
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to sync all Plaid holdings: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to sync all Plaid holdings:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to sync all holdings. Please try again.');
    }
  },

  // Disconnect Plaid Institution
  async disconnectPlaidInstitution(itemId) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/plaid'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'disconnect',
          item_id: itemId
        })
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to disconnect Plaid institution: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to disconnect Plaid institution:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to disconnect institution. Please try again.');
    }
  }
};
