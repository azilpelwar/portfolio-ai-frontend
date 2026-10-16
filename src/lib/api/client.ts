/**
 * Shared HTTP client: URL helpers + apiRequest with single 401/403 retry.
 */
import { env } from '@/config/env';
import type { AuthHeaders } from '@/types/api';
import { getAuthHeaders, handleApiError } from '@/lib/api/auth';
import { ApiError, isAbortError, readJson } from '@/lib/api/errors';

export { readJson } from '@/lib/api/errors';

export const API_CONFIG = {
  BASE_URL: env.apiBaseUrl,
  AI_API_URL: env.aiApiUrl,
  ENDPOINTS: {
    PORTFOLIO: '/portfolio',
    ANALYZE: '/analyze',
  },
};

export const getApiUrl = (endpoint: string): string => {
  if (!API_CONFIG.BASE_URL) {
    throw new Error('REACT_APP_API_BASE_URL environment variable is not set');
  }
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

export const validateConfig = (): void => {
  const errors: string[] = [];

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

export interface ApiRequestOptions {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
  /** Pre-fetched headers; if omitted, getAuthHeaders() is called. */
  headers?: AuthHeaders;
  fallbackMessage: string;
  /** When true (default), parse JSON error body for message/details. */
  parseErrorBody?: boolean;
}

function buildUrl(
  path: string,
  query?: ApiRequestOptions['query'],
): string {
  const base = getApiUrl(path);
  if (!query) return base;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined) continue;
    params.append(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/**
 * Typed fetch wrapper. Retries **once** on 401/403 via handleApiError + fresh headers.
 * Side-effect vs pre-R1 analytics: unbounded recursive retry (BUG-07) is eliminated.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions,
): Promise<T | undefined> {
  const {
    method = 'GET',
    body,
    query,
    signal,
    fallbackMessage,
    parseErrorBody = true,
  } = options;

  const execute = async (headers: AuthHeaders): Promise<T> => {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

    if (!response.ok) {
      let message = `${fallbackMessage}: ${response.statusText}`;
      let details: ApiError['details'] = null;
      let errorBody: unknown;

      if (parseErrorBody) {
        try {
          const parsed = await readJson<{
            message?: string;
            error?: string;
            details?: ApiError['details'];
          }>(response);
          errorBody = parsed;
          message = parsed.message || parsed.error || message;
          details = parsed.details ?? null;
        } catch {
          // non-JSON body — keep statusText message
        }
      }

      throw new ApiError(message, {
        status: response.status,
        details,
        body: errorBody,
      });
    }

    return readJson<T>(response);
  };

  try {
    const headers = options.headers ?? (await getAuthHeaders());
    return await execute(headers);
  } catch (error: unknown) {
    if (isAbortError(error)) {
      throw error;
    }
    return await handleApiError(error, async () => {
      const freshHeaders = await getAuthHeaders();
      return execute(freshHeaders);
    });
  }
}
