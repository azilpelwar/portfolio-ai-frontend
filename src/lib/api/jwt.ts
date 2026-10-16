/**
 * Pure JWT timing helpers (no module state).
 */

export function getTokenTiming(token: string): { exp: number | null; iat: number | null } {
  try {
    if (!token || typeof token !== 'string') return { exp: null, iat: null };

    // JWT tokens have 3 parts: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) return { exp: null, iat: null };

    // Decode the payload (second part) - handle base64url encoding
    let payloadStr = parts[1];
    if (payloadStr === undefined) return { exp: null, iat: null };
    // Replace URL-safe base64 characters
    payloadStr = payloadStr.replace(/-/g, '+').replace(/_/g, '/');
    // Add padding if needed
    while (payloadStr.length % 4) {
      payloadStr += '=';
    }

    const payload: unknown = JSON.parse(atob(payloadStr));
    if (typeof payload !== 'object' || payload === null) {
      return { exp: null, iat: null };
    }
    const record = payload as Record<string, unknown>;
    const exp = typeof record.exp === 'number' ? record.exp * 1000 : null;
    const iat = typeof record.iat === 'number' ? record.iat * 1000 : null;

    return { exp, iat };
  } catch (error) {
    console.warn('Failed to decode token timing:', error);
    return { exp: null, iat: null };
  }
}

/** Decode JWT token to extract expiration time (backward compatibility). */
export function getTokenExpiration(token: string): number | null {
  const { exp } = getTokenTiming(token);
  return exp;
}

/**
 * Check if token is close to expiring (within refresh threshold).
 * @param refreshThresholdMs - Refresh if token expires within this time (default: 5 minutes)
 */
export function shouldRefreshToken(
  token: string,
  refreshThresholdMs = 5 * 60 * 1000,
): boolean {
  const expiration = getTokenExpiration(token);
  if (!expiration) return false; // Can't determine, use cached token

  const now = Date.now();
  const timeUntilExpiration = expiration - now;

  return timeUntilExpiration < refreshThresholdMs;
}
