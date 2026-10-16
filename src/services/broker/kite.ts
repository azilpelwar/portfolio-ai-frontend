import { apiRequest } from '@/lib/api/client';
import { ApiError, isApiError } from '@/lib/api/errors';
import type {
  HoldingsSyncResponse,
  KiteAuthResponse,
  SuccessResponse,
} from '@/types/broker';

export async function initiateKiteAuth(): Promise<KiteAuthResponse | undefined> {
  try {
    return await apiRequest<KiteAuthResponse>('/broker/kite/auth', {
      method: 'POST',
      fallbackMessage: 'Failed to initiate Kite auth',
      parseErrorBody: false,
    });
  } catch (error: unknown) {
    console.error('Failed to initiate Kite auth:', error);
    if (isApiError(error) && error.status !== undefined) {
      throw error;
    }
    throw new Error('Failed to initiate Kite authentication. Please try again.');
  }
}

export async function handleKiteCallback(
  requestToken: string,
): Promise<SuccessResponse | undefined> {
  try {
    return await apiRequest<SuccessResponse>('/auth/kite/callback', {
      method: 'POST',
      body: { request_token: requestToken },
      fallbackMessage: 'Failed to handle Kite callback',
      parseErrorBody: false,
    });
  } catch (error: unknown) {
    console.error('Failed to handle Kite callback:', error);
    if (isApiError(error) && error.status !== undefined) {
      throw error;
    }
    throw new Error('Failed to complete Kite authentication. Please try again.');
  }
}

export async function syncKiteHoldings(): Promise<HoldingsSyncResponse | undefined> {
  try {
    return await apiRequest<HoldingsSyncResponse>('/broker/kite/holdings', {
      fallbackMessage: 'Failed to sync Kite holdings',
      parseErrorBody: true,
    });
  } catch (error: unknown) {
    console.error('Failed to sync Kite holdings:', error);
    if (isApiError(error) && error.status !== undefined) {
      // If error has details with requiresReconnection, preserve it (skip further wrapping)
      if (error.details) {
        throw new ApiError(error.message || 'Failed to sync holdings from Kite', {
          status: error.status,
          details: error.details,
        });
      }
      throw error;
    }
    throw new Error('Failed to sync holdings from Kite. Please try again.');
  }
}

export async function disconnectKite(): Promise<SuccessResponse | undefined> {
  try {
    return await apiRequest<SuccessResponse>('/broker/kite/disconnect', {
      method: 'DELETE',
      fallbackMessage: 'Failed to disconnect Kite',
      parseErrorBody: false,
    });
  } catch (error: unknown) {
    console.error('Failed to disconnect Kite:', error);
    if (isApiError(error) && error.status !== undefined) {
      throw error;
    }
    throw new Error('Failed to disconnect Kite account. Please try again.');
  }
}
