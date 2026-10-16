import { getAuthHeaders } from '@/lib/api/auth';
import { API_CONFIG } from '@/lib/api/client';
import { readJson } from '@/lib/api/errors';
import type { AnalyzeRequest, AnalyzeResponse } from '@/types/chat';

/**
 * Resolve AI analyze POST URL.
 * REACT_APP_AI_API_URL is the Gateway **base**; code appends /analyze (BUG-09).
 * Strips a trailing /analyze if present so legacy full-path env values still work.
 */
export function getAnalyzeUrl(): string {
  const raw = (API_CONFIG.AI_API_URL || '').replace(/\/+$/, '');
  if (!raw) {
    throw new Error('REACT_APP_AI_API_URL environment variable is not set');
  }
  const base = raw.replace(/\/analyze$/i, '');
  return `${base}${API_CONFIG.ENDPOINTS.ANALYZE}`;
}

/**
 * Call the AI analyze endpoint. URL comes from env only (BUG-03).
 */
export async function analyzePortfolio(
  request: AnalyzeRequest,
): Promise<AnalyzeResponse> {
  const apiUrl = getAnalyzeUrl();
  const headers = await getAuthHeaders();
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      userQuery: request.userQuery,
      portfolioData: request.portfolioData || {},
    }),
  });

  const data = await readJson<AnalyzeResponse>(response);

  if (response.ok) {
    return data;
  }

  throw new Error(data.error || 'Failed to get AI response');
}
