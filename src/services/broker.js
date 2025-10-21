import { getApiUrl, getAuthHeaders, handleApiError } from '../config/api';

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
        const error = new Error(`Failed to sync Kite holdings: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to sync Kite holdings:', error);
      if (error.status) {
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
  }
};
