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

// Track token refresh state to prevent concurrent refreshes
let isRefreshingToken = false;
let tokenRefreshPromise = null;

// In-memory token cache to avoid unnecessary Clerk API calls
let cachedToken = null;
let cachedTokenExpiration = null;
let cachedTokenIssuedAt = null; // Track when token was issued (iat) to calculate lifetime

/**
 * Decode JWT token to extract expiration time and issued time
 * @param {string} token - JWT token
 * @returns {{exp: number|null, iat: number|null}} - Expiration and issued timestamps in milliseconds
 */
const getTokenTiming = (token) => {
  try {
    if (!token || typeof token !== 'string') return { exp: null, iat: null };
    
    // JWT tokens have 3 parts: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) return { exp: null, iat: null };
    
    // Decode the payload (second part) - handle base64url encoding
    let payloadStr = parts[1];
    // Replace URL-safe base64 characters
    payloadStr = payloadStr.replace(/-/g, '+').replace(/_/g, '/');
    // Add padding if needed
    while (payloadStr.length % 4) {
      payloadStr += '=';
    }
    
    const payload = JSON.parse(atob(payloadStr));
    
    // Return expiration and issued times in milliseconds
    // 'exp' and 'iat' are in seconds, convert to milliseconds
    return {
      exp: payload.exp ? payload.exp * 1000 : null,
      iat: payload.iat ? payload.iat * 1000 : null
    };
  } catch (error) {
    console.warn('Failed to decode token timing:', error);
    return { exp: null, iat: null };
  }
};

/**
 * Decode JWT token to extract expiration time (backward compatibility)
 * @param {string} token - JWT token
 * @returns {number|null} - Expiration timestamp in milliseconds, or null if can't decode
 */
const getTokenExpiration = (token) => {
  const { exp } = getTokenTiming(token);
  return exp;
};

/**
 * Check if token is close to expiring (within refresh threshold)
 * @param {string} token - JWT token
 * @param {number} refreshThresholdMs - Refresh if token expires within this time (default: 5 minutes)
 * @returns {boolean} - True if token should be refreshed
 */
const shouldRefreshToken = (token, refreshThresholdMs = 5 * 60 * 1000) => {
  const expiration = getTokenExpiration(token);
  if (!expiration) return false; // Can't determine, use cached token
  
  const now = Date.now();
  const timeUntilExpiration = expiration - now;
  
  // Refresh if token expires within the threshold (default: 5 minutes)
  return timeUntilExpiration < refreshThresholdMs;
};

// Get Clerk session token with proactive refresh based on expiration time
// Uses in-memory cache to avoid Clerk API calls on every navigation/component mount
// Clerk recommendation: Use cached tokens, but refresh proactively before expiration
export const getAuthToken = async (skipCache = false) => {
  if (typeof window !== 'undefined' && window.Clerk) {
    try {
      // If forcing skip cache (e.g., after error), skip our cache
      if (skipCache) {
        const freshToken = await window.Clerk.session?.getToken({ skipCache: true });
        if (!freshToken) {
          throw new Error('No authentication token available');
        }
        // Update cache with fresh token
        cachedToken = freshToken;
        const { exp, iat } = getTokenTiming(freshToken);
        cachedTokenExpiration = exp;
        cachedTokenIssuedAt = iat;
        return freshToken;
      }
      
      // Check our in-memory cache first to avoid Clerk API calls
      const now = Date.now();
      if (cachedToken && cachedTokenExpiration) {
        const timeUntilExpiration = cachedTokenExpiration - now;
        
        // Calculate token lifetime (from when it was issued to expiration)
        // Use cached iat if available, otherwise estimate conservatively
        let tokenLifetime;
        if (cachedTokenIssuedAt && cachedTokenExpiration) {
          // Exact lifetime: expiration - issued
          tokenLifetime = cachedTokenExpiration - cachedTokenIssuedAt;
        } else {
          // Estimate: assume token was just issued, so lifetime = time until expiration
          // This is conservative (smaller than actual lifetime for older tokens)
          tokenLifetime = Math.max(timeUntilExpiration, 60 * 1000); // At least 60 seconds
        }
        
        // Use percentage-based thresholds that work for any token lifetime
        // Refresh proactively when < 50% of lifetime remains (gives buffer before expiry)
        // Don't use token if < 25% of lifetime remains (too close to expiry)
        const refreshThresholdPercent = 0.50; // Refresh when < 50% of lifetime left
        const minValidPercent = 0.25; // Don't use token if < 25% of lifetime left
        const refreshThresholdMs = tokenLifetime * refreshThresholdPercent;
        const minValidTime = tokenLifetime * minValidPercent;
        
        // If token has > 50% of lifetime remaining, return cached token (NO Clerk API call)
        if (timeUntilExpiration > refreshThresholdMs) {
          // IMPORTANT: Return cached token WITHOUT calling Clerk - this avoids all network calls
          return cachedToken;
        }
        
        // If token has 25-50% of lifetime remaining, proactively refresh
        // Check BOTH flag and promise to prevent race conditions
        const shouldStartRefresh = timeUntilExpiration > minValidTime && 
                                   timeUntilExpiration <= refreshThresholdMs && 
                                   !isRefreshingToken && 
                                   !tokenRefreshPromise;
        
        if (shouldStartRefresh) {
          // Set flag and promise atomically to prevent race conditions
          isRefreshingToken = true;
          tokenRefreshPromise = (async () => {
            try {
              const freshToken = await window.Clerk.session?.getToken({ skipCache: true });
              if (freshToken) {
                cachedToken = freshToken;
                const { exp, iat } = getTokenTiming(freshToken);
                cachedTokenExpiration = exp;
                cachedTokenIssuedAt = iat;
                return freshToken;
              }
              return null;
            } catch (refreshError) {
              console.warn('⚠️ Proactive refresh failed:', refreshError);
              throw refreshError;
            } finally {
              isRefreshingToken = false;
              tokenRefreshPromise = null;
            }
          })();
          
          try {
            const freshToken = await tokenRefreshPromise;
            if (freshToken) {
              return freshToken;
            }
          } catch (refreshError) {
            // Refresh failed, but token still has time left - use cached token
            if (timeUntilExpiration > minValidTime) {
              return cachedToken;
            }
          }
        }
        
        // If another call is already refreshing, wait for it to complete
        if (isRefreshingToken || tokenRefreshPromise) {
          // Another call is already refreshing - wait for refresh to complete
          // This ensures we get a fresh token instead of potentially expired cached token
          if (!tokenRefreshPromise) {
            isRefreshingToken = false;
            // Fall through to get new token
          } else {
            let refreshSucceeded = false;
            try {
              const refreshedToken = await tokenRefreshPromise;
              refreshSucceeded = !!refreshedToken;
            } catch (refreshError) {
              console.warn('Token refresh failed while waiting:', refreshError);
            }
            
            // If refresh succeeded and we have cached token, return it immediately
            // Otherwise, check if cached token is still valid (at least 5 minutes left)
            if (cachedToken) {
              if (refreshSucceeded) {
                return cachedToken;
              }
              const currentTimeUntilExpiration = cachedTokenExpiration ? cachedTokenExpiration - Date.now() : 0;
              if (currentTimeUntilExpiration > 5 * 60 * 1000) {
                return cachedToken;
              }
            }
            // Fall through to get new token if refresh failed or token is expired
          }
        } else if (timeUntilExpiration > 0) {
          // Token still valid (less than 5 min but refresh already happened or not needed)
          // Just return cached token to avoid unnecessary calls
          return cachedToken;
        } else {
          // Token expired (less than 25% of lifetime or negative), clear cache
          cachedToken = null;
          cachedTokenExpiration = null;
          cachedTokenIssuedAt = null;
        }
      }
      
      // Cache is empty or expired, get token from Clerk
      // Check if another call is already fetching the token
      if (tokenRefreshPromise) {
        // Wait for existing fetch to complete
        try {
          const token = await tokenRefreshPromise;
          if (token) {
            return token;
          }
        } catch (error) {
          // If the promise rejected, clear it and try again
          tokenRefreshPromise = null;
          isRefreshingToken = false;
          throw error;
        }
        // If it returned null, clear it and continue to create a new one
        tokenRefreshPromise = null;
      }
      
      // Create promise synchronously before any await to prevent race conditions
      // This ensures that concurrent calls will see the promise and wait for it
      isRefreshingToken = true;
      const currentPromise = (async () => {
        try {
          // Note: Even with skipCache: false, Clerk may make a network call on first use or for validation
          // This is why we use our own cache to avoid unnecessary calls
          const token = await window.Clerk.session?.getToken({ skipCache: false });
          if (!token) {
            throw new Error('No authentication token available');
          }
          
          // Update cache immediately to avoid future Clerk calls
          cachedToken = token;
          const { exp, iat } = getTokenTiming(token);
          cachedTokenExpiration = exp;
          cachedTokenIssuedAt = iat;
          
          // Check if we should proactively refresh (even though we just got it)
          if (shouldRefreshToken(token)) {
            try {
              const freshToken = await window.Clerk.session?.getToken({ skipCache: true });
              if (freshToken) {
                cachedToken = freshToken;
                const { exp: freshExp, iat: freshIat } = getTokenTiming(freshToken);
                cachedTokenExpiration = freshExp;
                cachedTokenIssuedAt = freshIat;
                return freshToken;
              }
            } catch (refreshError) {
              console.warn('⚠️ Proactive refresh failed:', refreshError);
              // Return the token we got
            }
          }
          
          return token;
        } catch (error) {
          // Clear promise on error so retry can work
          if (tokenRefreshPromise === currentPromise) {
            tokenRefreshPromise = null;
            isRefreshingToken = false;
          }
          throw error;
        }
      })();
      
      // Assign the promise so concurrent callers can see it
      // This must happen synchronously before any await to prevent race conditions
      tokenRefreshPromise = currentPromise;
      
      // Wait for the token fetch to complete
      try {
        const token = await currentPromise;
        if (!token) {
          throw new Error('No authentication token available');
        }
        
        // Clear the promise after a short delay to allow concurrent callers to get the token
        // Only clear if this is still the current promise (not replaced by another refresh)
        setTimeout(() => {
          if (tokenRefreshPromise === currentPromise) {
            tokenRefreshPromise = null;
            isRefreshingToken = false;
          }
        }, 100);
        
        return token;
      } catch (error) {
        // Clear promise on error
        if (tokenRefreshPromise === currentPromise) {
          tokenRefreshPromise = null;
          isRefreshingToken = false;
        }
        throw error;
      }
    } catch (error) {
      console.error('❌ Failed to get auth token:', error);
      // Clear cache on error
      cachedToken = null;
      cachedTokenExpiration = null;
      cachedTokenIssuedAt = null;
      throw new Error('Authentication token unavailable. Please sign in again.');
    }
  }
  throw new Error('Clerk not initialized');
};

// Clear token cache (useful for logout or session changes)
export const clearTokenCache = () => {
  cachedToken = null;
  cachedTokenExpiration = null;
  cachedTokenIssuedAt = null;
};

// Get authorization headers with JWT token (uses cached token by default)
export const getAuthHeaders = async () => {
  try {
    const token = await getAuthToken(false); // Use cached token - reduce Clerk API calls
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  } catch (error) {
    // If Clerk isn't ready or token can't be obtained, throw a more descriptive error
    if (error.message && error.message.includes('Clerk not initialized')) {
      throw new Error('Authentication not ready. Please wait a moment and try again.');
    }
    throw error;
  }
};

// Handle API errors with auth retry logic
// This is a fallback mechanism - primary token refresh happens proactively in getAuthToken()
export const handleApiError = async (error, retryFn) => {
  // If 401 or 403, token might have expired despite proactive refresh (race condition)
  // Or token validation failed - try refreshing once as fallback
  // 403 can occur when token is expired or invalid in some auth systems
  if (error.status === 401 || error.status === 403) {
    // If already refreshing, wait for existing refresh to complete
    if (isRefreshingToken && tokenRefreshPromise) {
      try {
        await tokenRefreshPromise;
        // Retry the request once with fresh token
        if (retryFn) {
          return await retryFn();
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        window.location.href = '/login';
        throw new Error('Session expired. Please sign in again.');
      }
      return;
    }
    
    // Start a new refresh
    isRefreshingToken = true;
    tokenRefreshPromise = (async () => {
      try {
        // Force token refresh with cache skip
        if (window.Clerk?.session) {
          const freshToken = await window.Clerk.session.getToken({ skipCache: true });
          // Update cache with fresh token
          if (freshToken) {
            cachedToken = freshToken;
            const { exp, iat } = getTokenTiming(freshToken);
            cachedTokenExpiration = exp;
            cachedTokenIssuedAt = iat;
          }
          return freshToken;
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // Clear cache on refresh failure
        cachedToken = null;
        cachedTokenExpiration = null;
        cachedTokenIssuedAt = null;
        throw refreshError;
      } finally {
        isRefreshingToken = false;
        tokenRefreshPromise = null;
      }
    })();
    
    try {
      await tokenRefreshPromise;
      // Retry the request once with fresh token
      if (retryFn) {
        return await retryFn();
      }
    } catch (refreshError) {
      // Refresh failed, redirect to login
      window.location.href = '/login';
      throw new Error('Session expired. Please sign in again.');
    }
  }
  
  // If 403 after retry, it's likely a permission issue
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
