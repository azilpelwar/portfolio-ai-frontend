/**
 * Bank Service - API calls for email bank integration
 */

import { getAuthHeaders, getAuthToken } from '@/lib/api/auth';
import { apiRequest, getApiUrl } from '@/lib/api/client';
import { ApiError, getErrorMessage, isAbortError, isApiError, readJson } from '@/lib/api/errors';
import type { AuthHeaders } from '@/types/api';
import type {
  BankAccount,
  BankAccountsResponse,
  BankSyncResponse,
  BankTransaction,
  BankTransactionsResponse,
  GmailAuthUrlResponse,
  GmailStatus,
  TransactionFilters,
} from '@/types/bank';

function normalizeAccounts(accountsData: BankAccountsResponse): BankAccount[] {
  // Type-forced: previously `accountsData.accounts || accountsData || []` leaked a
  // non-array object when `accounts` was missing. Now empty array.
  return Array.isArray(accountsData) ? accountsData : accountsData.accounts ?? [];
}

function normalizeTransactions(transactionsData: BankTransactionsResponse): BankTransaction[] {
  return Array.isArray(transactionsData)
    ? transactionsData
    : transactionsData.transactions ?? [];
}

export const bankService = {
  async getGmailAuthUrl(): Promise<GmailAuthUrlResponse | undefined> {
    try {
      return await apiRequest<GmailAuthUrlResponse>('/gmail/auth-url', {
        fallbackMessage: 'Failed to get Gmail auth URL',
        parseErrorBody: false,
      });
    } catch (error: unknown) {
      console.error('Error getting Gmail auth URL:', error);
      throw error;
    }
  },

  async getGmailStatus(
    signal: AbortSignal | null = null,
    preFetchedHeaders: AuthHeaders | null = null,
  ): Promise<GmailStatus | undefined> {
    try {
      return await apiRequest<GmailStatus>('/gmail/status', {
        headers: preFetchedHeaders ?? undefined,
        signal: signal ?? undefined,
        fallbackMessage: 'Failed to get Gmail status',
        parseErrorBody: false,
      });
    } catch (error: unknown) {
      if (isAbortError(error)) {
        throw error;
      }
      console.error('Error getting Gmail status:', error);
      throw error;
    }
  },

  async disconnectGmail(): Promise<unknown> {
    try {
      return await apiRequest<unknown>('/gmail/disconnect', {
        method: 'POST',
        body: {},
        fallbackMessage: 'Failed to disconnect Gmail',
        parseErrorBody: false,
      });
    } catch (error: unknown) {
      console.error('Error disconnecting Gmail:', error);
      throw error;
    }
  },

  /**
   * Complete Gmail OAuth (moved from GmailOAuthCallback direct fetch).
   * Preserves prior behaviour: getAuthToken + GET query params; no auth retry loop.
   */
  async completeGmailOAuth(
    code: string,
    state: string,
  ): Promise<{ success?: boolean; email?: string; message?: string }> {
    const token = await getAuthToken();
    const response = await fetch(
      `${getApiUrl('/gmail/callback')}?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    if (!response.ok) {
      const errorData: unknown = await response.json().catch(() => ({}));
      const errObj =
        typeof errorData === 'object' && errorData !== null
          ? (errorData as { message?: unknown; error?: unknown })
          : {};
      const msg =
        (typeof errObj.message === 'string' && errObj.message) ||
        (typeof errObj.error === 'string' && errObj.error) ||
        'Failed to complete Gmail connection';
      throw new Error(msg);
    }

    return await readJson<{ success?: boolean; email?: string; message?: string }>(response);
  },

  async getBankAccounts(
    headers: AuthHeaders | null = null,
    signal?: AbortSignal,
  ): Promise<BankAccountsResponse | undefined> {
    try {
      return await apiRequest<BankAccountsResponse>('/bank/accounts', {
        headers: headers ?? undefined,
        signal,
        fallbackMessage: 'Failed to fetch bank accounts',
        parseErrorBody: false,
      });
    } catch (error: unknown) {
      if (isAbortError(error)) {
        throw error;
      }
      console.error('Error fetching bank accounts:', error);
      throw error;
    }
  },

  async getTransactions(
    filters: TransactionFilters = {},
    headers: AuthHeaders | null = null,
    signal?: AbortSignal,
  ): Promise<BankTransactionsResponse | undefined> {
    try {
      return await apiRequest<BankTransactionsResponse>('/bank/transactions', {
        headers: headers ?? undefined,
        signal,
        query: {
          accountId: filters.accountId,
          startDate: filters.startDate,
          endDate: filters.endDate,
          limit: filters.limit,
        },
        fallbackMessage: 'Failed to fetch transactions',
        parseErrorBody: false,
      });
    } catch (error: unknown) {
      if (isAbortError(error)) {
        throw error;
      }
      console.error('Error fetching transactions:', error);
      throw error;
    }
  },

  async getAccountsAndTransactions(
    transactionFilters: TransactionFilters = {},
    preFetchedHeaders: AuthHeaders | null = null,
    signal?: AbortSignal,
  ): Promise<{ accounts: BankAccount[]; transactions: BankTransaction[] }> {
    const headers = preFetchedHeaders || (await getAuthHeaders());
    if (signal?.aborted) {
      throw new DOMException('The operation was aborted.', 'AbortError');
    }

    const [accountsData, transactionsData] = await Promise.all([
      this.getBankAccounts(headers, signal),
      this.getTransactions(transactionFilters, headers, signal),
    ]);

    return {
      accounts: accountsData ? normalizeAccounts(accountsData) : [],
      transactions: transactionsData ? normalizeTransactions(transactionsData) : [],
    };
  },

  async syncTransactions(daysBack = 30): Promise<BankSyncResponse | undefined> {
    try {
      const requestBody = { daysBack };
      const bodyString = JSON.stringify(requestBody);

      if (!bodyString || bodyString === '{}') {
        throw new Error('Invalid request body: daysBack is required');
      }

      return await apiRequest<BankSyncResponse>('/bank/sync', {
        method: 'POST',
        body: requestBody,
        fallbackMessage: 'Failed to sync transactions',
        parseErrorBody: true,
      });
    } catch (error: unknown) {
      console.error('Error syncing transactions:', error);
      // Remap Gmail-specific messages (same as pre-R1)
      if (isApiError(error) && error.body && typeof error.body === 'object') {
        const errorBody = error.body as {
          message?: string;
          error?: string;
          requiresReconnect?: boolean;
        };
        let errorMessage = error.message;
        if (
          errorBody.error === 'Gmail not connected' ||
          errorMessage?.includes('No active Gmail connection')
        ) {
          errorMessage =
            'Gmail is not connected. Please connect your Gmail account to sync transactions.';
        } else if (
          errorMessage?.includes('reconnect your Gmail account') ||
          errorBody.requiresReconnect
        ) {
          errorMessage = 'Gmail connection expired. Please reconnect your Gmail account.';
        }
        throw new ApiError(errorMessage || getErrorMessage(error, 'Failed to sync transactions'), {
          status: error.status,
          body: errorBody,
        });
      }
      throw error;
    }
  },
};
