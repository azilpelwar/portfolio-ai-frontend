/**
 * Analytics API Service
 * Fetches aggregated portfolio data for charts
 */

import { getApiUrl, getAuthHeaders, handleApiError } from '../config/api';

/**
 * Fetch allocation data (currency, broker, account type, top holdings)
 */
export async function fetchAllocationData() {
  const makeRequest = async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${getApiUrl('/analytics')}?action=allocation`, {
      method: 'GET',
      headers
    });
    
    if (!response.ok) {
      const error = new Error(`Failed to fetch allocation data: ${response.statusText}`);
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

/**
 * Fetch performance data (P&L, winners, losers)
 */
export async function fetchPerformanceData() {
  const makeRequest = async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${getApiUrl('/analytics')}?action=performance`, {
      method: 'GET',
      headers
    });
    
    if (!response.ok) {
      const error = new Error(`Failed to fetch performance data: ${response.statusText}`);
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

/**
 * Fetch summary statistics
 */
export async function fetchSummaryData() {
  const makeRequest = async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${getApiUrl('/analytics')}?action=summary`, {
      method: 'GET',
      headers
    });
    
    if (!response.ok) {
      const error = new Error(`Failed to fetch summary data: ${response.statusText}`);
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

/**
 * Fetch all analytics data at once
 */
export async function fetchAllAnalytics() {
  try {
    const [allocation, performance, summary] = await Promise.all([
      fetchAllocationData(),
      fetchPerformanceData(),
      fetchSummaryData()
    ]);
    
    return { allocation, performance, summary };
  } catch (error) {
    console.error('Error fetching analytics:', error);
    throw error;
  }
}

