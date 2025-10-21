import { getApiUrl, getAuthHeaders, handleApiError } from '../config/api';

export const portfolioService = {
  // Get all holdings for user
  async getPortfolio() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/portfolio'), {
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to fetch portfolio: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      return await handleApiError(error, makeRequest);
    }
  },

  // Add new holding
  async addHolding(holdingData) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/portfolio'), {
        method: 'POST',
        headers,
        body: JSON.stringify(holdingData)
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to add holding: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      return await handleApiError(error, makeRequest);
    }
  },

  // Update holding
  async updateHolding(symbol, updateData) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl(`/portfolio/${symbol}`), {
        method: 'PUT',
        headers,
        body: JSON.stringify(updateData)
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to update holding: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      return await handleApiError(error, makeRequest);
    }
  },

  // Delete holding
  async deleteHolding(symbol) {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl(`/portfolio/${symbol}`), {
        method: 'DELETE',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to delete holding: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      return await handleApiError(error, makeRequest);
    }
  }
};
