import { apiRequest } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import type { BrokerStatusResponse } from '@/types/broker';

export async function getBrokerStatus(): Promise<BrokerStatusResponse | undefined> {
  try {
    return await apiRequest<BrokerStatusResponse>('/broker/status', {
      fallbackMessage: 'Failed to get broker status',
      parseErrorBody: false,
    });
  } catch (error: unknown) {
    console.error('Failed to get broker status:', error);
    if (isApiError(error) && error.status !== undefined) {
      throw error;
    }
    throw new Error('Failed to get broker status. Please try again.');
  }
}
