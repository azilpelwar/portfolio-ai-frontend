import { useState, useEffect, useRef } from 'react';
import { bankService } from '@/services/bank';
import { getAuthHeaders } from '@/lib/api/auth';
import { isAbortError, isApiError } from '@/lib/api/errors';
import type { AuthHeaders } from '@/types/api';
import type { BankAccount, BankTransaction, GmailStatus } from '@/types/bank';

async function fetchAccountsBundle(
  headers: AuthHeaders | null,
  signal: AbortSignal,
  isRetry = false,
): Promise<{ accounts: BankAccount[]; transactions: BankTransaction[] }> {
  try {
    return await bankService.getAccountsAndTransactions({ limit: 100 }, headers, signal);
  } catch (err: unknown) {
    if (
      !isRetry &&
      !signal.aborted &&
      isApiError(err) &&
      (err.status === 403 || err.status === 401)
    ) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (signal.aborted) {
        throw new DOMException('The operation was aborted.', 'AbortError');
      }
      return fetchAccountsBundle(null, signal, true);
    }
    throw err;
  }
}

async function bootstrapBankPage(
  signal: AbortSignal,
  setLoadingAccounts: (v: boolean) => void,
  setLoadingTransactions: (v: boolean) => void,
  setGmailLoading: (v: boolean) => void,
  setError: (v: string | null) => void,
  setGmailConnected: (v: boolean) => void,
  setGmailStatus: (v: GmailStatus | null) => void,
  setAccounts: (v: BankAccount[]) => void,
  setTransactions: (v: BankTransaction[]) => void,
): Promise<void> {
  setLoadingAccounts(true);
  setLoadingTransactions(true);
  setError(null);
  try {
    const headers = await getAuthHeaders();
    if (signal.aborted) return;

    const gmailTask = (async () => {
      try {
        const gmailStatusData = await bankService.getGmailStatus(signal, headers);
        if (signal.aborted) return;
        const isConnected =
          gmailStatusData?.connected === true && gmailStatusData?.isActive === true;
        setGmailConnected(isConnected);
        setGmailStatus(gmailStatusData ?? null);
      } catch (err: unknown) {
        if (signal.aborted || isAbortError(err)) return;
        console.error('Failed to initialize page:', err);
        setError('Failed to load page data');
      } finally {
        if (!signal.aborted) setGmailLoading(false);
      }
    })();

    const accountsTask = (async () => {
      try {
        const bundle = await fetchAccountsBundle(headers, signal);
        if (signal.aborted) return;
        setAccounts(bundle.accounts);
        setTransactions(bundle.transactions);
      } catch (err: unknown) {
        if (signal.aborted || isAbortError(err)) return;
        setError('Failed to load bank data');
        console.error(err);
      } finally {
        if (!signal.aborted) {
          setLoadingAccounts(false);
          setLoadingTransactions(false);
        }
      }
    })();

    await Promise.all([gmailTask, accountsTask]);
  } catch (err: unknown) {
    if (signal.aborted || isAbortError(err)) return;
    console.error('Failed to initialize page:', err);
    setError('Failed to load page data');
    if (!signal.aborted) {
      setGmailLoading(false);
      setLoadingAccounts(false);
      setLoadingTransactions(false);
    }
  }
}

export function useBankData() {
  const [gmailConnected, setGmailConnected] = useState(false);
  const [gmailStatus, setGmailStatus] = useState<GmailStatus | null>(null);
  const [gmailLoading, setGmailLoading] = useState(true);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const beginLoad = () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    return controller.signal;
  };

  const loadPage = (signal: AbortSignal) =>
    bootstrapBankPage(
      signal,
      setLoadingAccounts,
      setLoadingTransactions,
      setGmailLoading,
      setError,
      setGmailConnected,
      setGmailStatus,
      setAccounts,
      setTransactions,
    );

  const fetchAllData = () => loadPage(beginLoad());

  useEffect(() => {
    const signal = beginLoad();
    // Yield once so pre-await setState is not synchronous in the effect body.
    void (async () => {
      await Promise.resolve();
      if (signal.aborted) return;
      await loadPage(signal);
    })();
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleSyncComplete = () => {
    void fetchAllData();
  };

  return {
    gmailConnected,
    setGmailConnected,
    gmailStatus,
    gmailLoading,
    accounts,
    transactions,
    loadingAccounts,
    loadingTransactions,
    error,
    fetchAllData,
    handleSyncComplete,
  };
}
