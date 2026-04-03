import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import GmailConnectionCard from './GmailConnectionCard';
import CashDashboard from './CashDashboard';
import BankAccountCard from './BankAccountCard';
import TransactionsList from './TransactionsList';
import SyncButton from './SyncButton';
import { bankService } from '../../services/bank';
import { getAuthHeaders } from '../../config/api';

const BankAccountsPage = () => {
  const [gmailConnected, setGmailConnected] = useState(false);
  const [gmailStatus, setGmailStatus] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [error, setError] = useState(null);
  const fetchInFlightRef = useRef(false);

  useEffect(() => {
    initializePage();
  }, []);

  const initializePage = async () => {
    try {
      setLoadingAccounts(true);
      setLoadingTransactions(true);
      setError(null);
      
      // Fetch token ONCE for all API calls
      const headers = await getAuthHeaders();
      
      // Check Gmail status with pre-fetched token
      const gmailStatusData = await bankService.getGmailStatus(null, headers);
      const isConnected = gmailStatusData?.connected === true && gmailStatusData?.isActive === true;
      setGmailConnected(isConnected);
      setGmailStatus(gmailStatusData); // Store status to pass to GmailConnectionCard
      
      // If connected, fetch accounts + transactions with SAME token
      if (isConnected) {
        await fetchAllData(false, headers);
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
  };

  const fetchAllData = async (isRetry = false, preFetchedHeaders = null) => {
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
    } catch (err) {
      if (!isRetry && (err.status === 403 || err.status === 401)) {
        await new Promise((r) => setTimeout(r, 300));
        fetchInFlightRef.current = false;
        // Retry WITHOUT pre-fetched headers to force fresh token
        return fetchAllData(true, null);
      }
      setError('Failed to load bank data');
      console.error(err);
    } finally {
      fetchInFlightRef.current = false;
      setLoadingAccounts(false);
      setLoadingTransactions(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      setLoadingAccounts(true);
      setError(null);
      const data = await bankService.getBankAccounts();
      setAccounts(data.accounts || data || []);
    } catch (err) {
      setError('Failed to load bank accounts');
      console.error(err);
    } finally {
      setLoadingAccounts(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoadingTransactions(true);
      setError(null);
      const data = await bankService.getTransactions({ limit: 100 });
      setTransactions(data.transactions || data || []);
    } catch (err) {
      setError('Failed to load transactions');
      console.error(err);
    } finally {
      setLoadingTransactions(false);
    }
  };

  const handleSyncComplete = () => {
    // Re-fetch everything with a fresh token
    initializePage();
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bank Accounts</h1>
          <p className="text-gray-600">Track your cash balances and transactions</p>
        </div>

        {/* Gmail connection */}
        <GmailConnectionCard 
          onConnectionChange={setGmailConnected}
          initialStatus={gmailStatus}
        />

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-800">{error}</p>
              <button
                onClick={fetchAllData}
                className="text-sm text-red-600 hover:text-red-800 font-medium mt-1"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {gmailConnected && (
          <>
            {/* Sync button */}
            <div className="flex justify-end">
              <SyncButton 
                onSyncComplete={handleSyncComplete}
                disabled={!gmailConnected}
              />
            </div>

            {/* Cash dashboard */}
            <CashDashboard accounts={accounts} loading={loadingAccounts} />

            {/* Bank accounts grid */}
            {!loadingAccounts && accounts.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Accounts</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {accounts.map(account => (
                    <BankAccountCard 
                      key={account.id} 
                      account={account}
                      onClick={(acc) => console.log('Account clicked:', acc)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Transactions list */}
            <TransactionsList 
              transactions={transactions}
              accounts={accounts}
              loading={loadingTransactions}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default BankAccountsPage;

