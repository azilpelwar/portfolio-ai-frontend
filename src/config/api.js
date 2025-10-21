// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_BASE_URL || '',
  AI_API_URL: process.env.REACT_APP_AI_API_URL || '',
  ENDPOINTS: {
    PORTFOLIO: '/portfolio',
    ANALYZE: '/analyze'
  }
};

// Helper function to get full API URL
export const getApiUrl = (endpoint) => {
  if (!API_CONFIG.BASE_URL) {
    throw new Error('REACT_APP_API_BASE_URL environment variable is not set');
  }
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Get Clerk session token
export const getAuthToken = async () => {
  if (typeof window !== 'undefined' && window.Clerk) {
    try {
      const token = await window.Clerk.session?.getToken();
      if (!token) {
        throw new Error('No authentication token available');
      }
      return token;
    } catch (error) {
      console.error('Failed to get auth token:', error);
      throw new Error('Authentication token unavailable. Please sign in again.');
    }
  }
  throw new Error('Clerk not initialized');
};

// Get authorization headers with JWT token
export const getAuthHeaders = async () => {
  const token = await getAuthToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

// Handle API errors with auth retry logic
export const handleApiError = async (error, retryFn) => {
  // If 401, token might be expired - try refreshing once
  if (error.status === 401) {
    console.log('Token expired, attempting to refresh...');
    try {
      // Force token refresh
      if (window.Clerk?.session) {
        await window.Clerk.session.getToken({ skipCache: true });
        // Retry the request once
        if (retryFn) {
          return await retryFn();
        }
      }
    } catch (refreshError) {
      console.error('Token refresh failed:', refreshError);
      // Redirect to login
      window.location.href = '/login';
      throw new Error('Session expired. Please sign in again.');
    }
  }
  
  // If 403, user not authorized
  if (error.status === 403) {
    throw new Error('You do not have permission to perform this action.');
  }
  
  throw error;
};

// Validate required environment variables
export const validateConfig = () => {
  const errors = [];
  
  if (!API_CONFIG.BASE_URL) {
    errors.push('REACT_APP_API_BASE_URL is required');
  }
  
  if (!API_CONFIG.AI_API_URL) {
    errors.push('REACT_APP_AI_API_URL is required');
  }
  
  if (errors.length > 0) {
    const errorMessage = `Configuration Error: ${errors.join(', ')}. Please set up your environment variables in .env.local file.`;
    console.error(errorMessage);
    throw new Error(errorMessage);
  }
};
