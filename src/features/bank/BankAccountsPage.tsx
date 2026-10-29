import GmailConnectionCard from '@/features/bank/GmailConnectionCard';
import CashDashboard from '@/features/bank/CashDashboard';
import BankAccountCard from '@/features/bank/BankAccountCard';
import TransactionsList from '@/features/bank/TransactionsList';
import SyncButton from '@/features/bank/SyncButton';
import { PageShell } from '@/design/PageShell';
import { Alert } from '@/components/ui/Alert';
import { useBankData } from '@/features/bank/useBankData';

const BankAccountsPage = () => {
  const {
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
  } = useBankData();

  return (
    <PageShell title="Bank Accounts" description="Track your cash balances and transactions">
      <div className="space-y-6">
        <GmailConnectionCard
          statusManaged
          statusPending={gmailLoading}
          onConnectionChange={setGmailConnected}
          initialStatus={gmailStatus}
        />

        {error && (
          <Alert
            muted
            withIcon
            action={
              <button
                onClick={fetchAllData}
                className="text-sm text-cp-accent hover:opacity-80 font-medium mt-1"
              >
                Try again
              </button>
            }
          >
            {error}
          </Alert>
        )}

        {gmailConnected && (
          <>
            <div className="flex justify-end">
              <SyncButton onSyncComplete={handleSyncComplete} disabled={!gmailConnected} />
            </div>

            <CashDashboard
              accounts={accounts}
              loading={loadingAccounts}
              gmailConnected={gmailConnected}
              onSyncComplete={handleSyncComplete}
            />

            {!loadingAccounts && accounts.length > 0 && (
              <div>
                <h2 className="text-xl font-medium text-cp-text mb-4 tracking-tight">
                  Your Accounts
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {accounts.map((account) => (
                    <BankAccountCard key={account.id} account={account} />
                  ))}
                </div>
              </div>
            )}

            <TransactionsList
              transactions={transactions}
              accounts={accounts}
              loading={loadingTransactions}
              gmailConnected={gmailConnected}
            />
          </>
        )}
      </div>
    </PageShell>
  );
};

export default BankAccountsPage;
