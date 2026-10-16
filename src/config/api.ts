/** @deprecated Import from `lib/api/*` — shim kept during R1 migration. */
export {
  API_CONFIG,
  getApiUrl,
  validateConfig,
  apiRequest,
} from '@/lib/api/client';
export {
  getAuthToken,
  getAuthHeaders,
  clearTokenCache,
  handleApiError,
} from '@/lib/api/auth';
