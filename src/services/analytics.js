/**
 * Analytics API Service
 * Fetches aggregated portfolio data for charts
 */

import { getApiUrl, getAuthHeaders, handleApiError } from '../config/api';

async function fetchAnalytics(action, headers, signal) {
  const makeRequest = async () => {
    const response = await fetch(`${getApiUrl('/analytics')}?action=${action}`, {
      method: 'GET',
      headers,
      signal
    });
    
    if (!response.ok) {
      const error = new Error(`Failed to fetch ${action} data: ${response.statusText}`);
      error.status = response.status;
      throw error;
    }
    
    const data = await response.json();
    
    if (data.error) {
      const error = new Error(data.message || data.error);
      error.status = response.status;
      throw error;
    }
    
    return data;
  };

  try {
    return await makeRequest();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    if (error.status === 401 || error.status === 403) {
      const freshHeaders = await getAuthHeaders();
      return fetchAnalytics(action, freshHeaders, signal);
    }
    throw error;
  }
}

/**
 * Fetches allocation data.
 * NOTE: If fetching multiple analytics in parallel, use fetchAllAnalytics() instead
 * to avoid multiple separate token fetches.
 */
export async function fetchAllocationData(signal) {
  const headers = await getAuthHeaders();
  return fetchAnalytics('allocation', headers, signal);
}

/**
 * Fetches performance data.
 * NOTE: If fetching multiple analytics in parallel, use fetchAllAnalytics() instead
 * to avoid multiple separate token fetches.
 */
export async function fetchPerformanceData(signal) {
  const headers = await getAuthHeaders();
  return fetchAnalytics('performance', headers, signal);
}

/**
 * Fetches summary data.
 * NOTE: If fetching multiple analytics in parallel, use fetchAllAnalytics() instead
 * to avoid multiple separate token fetches.
 */
export async function fetchSummaryData(signal) {
  const headers = await getAuthHeaders();
  return fetchAnalytics('summary', headers, signal);
}

export async function fetchAllAnalytics(signal) {
  // Get token once for all requests to avoid race conditions
  const headers = await getAuthHeaders();
  
  const [allocation, performance, summary] = await Promise.all([
    fetchAnalytics('allocation', headers, signal),
    fetchAnalytics('performance', headers, signal),
    fetchAnalytics('summary', headers, signal)
  ]);
  
  return { allocation, performance, summary };
}

