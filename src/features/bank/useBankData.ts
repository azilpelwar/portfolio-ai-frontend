import { useState, useEffect, useRef } from 'react';
import { bankService } from '@/services/bank';
import { getAuthHeaders } from '@/lib/api/auth';
import { isApiError } from '@/lib/api/errors';
import type { AuthHeaders } from '@/types/api';
import type { BankAccount, BankTransaction, GmailStatus } from '@/types/bank';

async function loadAccountsAndTransactions(
  fetchInFlightRef: { current: boolean },
  setLoadingAccounts: (v: boolean) => void,
  setLoadingTransactions: (v: boolean) => void,
  setError: (v: string | null) => void,
  setAccounts: (v: BankAccount[]) => void,
  setTransactions: (v: BankTransaction[]) => void,
  isRetry: unknown = false,
  preFetchedHeaders: AuthHeaders | null = null,
): Promise<void> {
  if (fetchInFlightRef.current) return;
  fetchInFlightRef.current = true;
  try {
    setLoadingAccounts(true);
    setLoadingTransactions(true);
    setError(null);

    const { accounts: accountsData, transactions: transactionsData } =
      await bankService.getAccountsAndTransactions({ limit: 100 }, preFetchedHeaders);

    setAccounts(accountsData);
    setTransactions(transactionsData);
  } catch (err: unknown) {
    if (!isRetry && isApiError(err) && (err.status === 403 || err.status === 401)) {
      await new Promise((r) => setTimeout(r, 300));
      fetchInFlightRef.current = false;
      return loadAccountsAndTransactions(
        fetchInFlightRef,
        setLoadingAccounts,
        setLoadingTransactions,
        setError,
        setAccounts,
        setTransactions,
        true,
        null,
      );
    }
    setError('Failed to load bank data');
    console.error(err);
  } finally {
    fetchInFlightRef.current = false;
    setLoadingAccounts(false);
    setLoadingTransactions(false);
  }
}

async function bootstrapBankPage(
  fetchInFlightRef: { current: boolean },
  setLoadingAccounts: (v: boolean) => void,
  setLoadingTransactions: (v: boolean) => void,
  setError: (v: string | null) => void,
  setGmailConnected: (v: boolean) => void,
  setGmailStatus: (v: GmailStatus | null) => void,
  setAccounts: (v: BankAccount[]) => void,
  setTransactions: (v: BankTransaction[]) => void,
): Promise<void> {
  try {
    setLoadingAccounts(true);
    setLoadingTransactions(true);
    setError(null);

    const headers = await getAuthHeaders();

    const gmailStatusData = await bankService.getGmailStatus(null, headers);
    const isConnected = gmailStatusData?.connected === true && gmailStatusData?.isActive === true;
    setGmailConnected(isConnected);
    setGmailStatus(gmailStatusData ?? null);

    if (isConnected) {
      await loadAccountsAndTransactions(
        fetchInFlightRef,
        setLoadingAccounts,
        setLoadingTransactions,
        setError,
        setAccounts,
        setTransactions,
        false,
        headers,
      );
    } else {
      setLoadingAccounts(false);
      setLoadingTransactions(false);
    }
  } catch (err) {
    console.error('Failed to initialize page:', err);
    setError('Failed to load page data');
    setLoadingAccounts(false);
    setLoadingTransactions(false);
  }
}

export function useBankData() {
  const [gmailConnected, setGmailConnected] = useState(false);
  const [gmailStatus, setGmailStatus] = useState<GmailStatus | null>(null);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchInFlightRef = useRef(false);

  const fetchAllData = (
    isRetry: unknown = false,
    preFetchedHeaders: AuthHeaders | null = null,
  ) =>
    loadAccountsAndTransactions(
      fetchInFlightRef,
      setLoadingAccounts,
      setLoadingTransactions,
      setError,
      setAccounts,
      setTransactions,
      isRetry,
      preFetchedHeaders,
    );

  const initializePage = () =>
    bootstrapBankPage(
      fetchInFlightRef,
      setLoadingAccounts,
      setLoadingTransactions,
      setError,
      setGmailConnected,
      setGmailStatus,
      setAccounts,
      setTransactions,
    );

  useEffect(() => {
    // Yield once so pre-await setState is not synchronous in the effect body.
    void (async () => {
      await Promise.resolve();
      await bootstrapBankPage(
        fetchInFlightRef,
        setLoadingAccounts,
        setLoadingTransactions,
        setError,
        setGmailConnected,
        setGmailStatus,
        setAccounts,
        setTransactions,
      );
    })();
  }, []);

  const handleSyncComplete = () => {
    void initializePage();
  };

  return {
    gmailConnected,
    setGmailConnected,
    gmailStatus,
    accounts,
    transactions,
    loadingAccounts,
    loadingTransactions,
    error,
    fetchAllData,
    handleSyncComplete,
  };
}
