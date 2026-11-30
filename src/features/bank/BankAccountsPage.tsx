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
    <PageShell title="Bank Accounts" description="Cash balances and spending, picked up from your bank's alert emails">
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

        {!gmailConnected && !gmailLoading && (
          <section
            aria-labelledby="bank-how-title"
            className="rounded-cp-md border border-cp-border bg-cp-card p-5"
            data-testid="bank-how-it-works"
          >
            <h2 id="bank-how-title" className="text-[15px] font-medium text-cp-text">
              How bank tracking works
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-cp-muted">
              <li>
                Connect Gmail with read-only access. We only look at transaction alert emails from
                your bank (for example card purchase or debit alerts) and never send or delete mail.
              </li>
              <li>
                AI reads each alert and records the date, amount, merchant and the last 4 digits of
                the account. Full account numbers are never stored.
              </li>
              <li>
                Your bank accounts, cash balances and recent transactions then appear on this page.
                Press Sync to pick up new alerts.
              </li>
            </ol>
            <p className="mt-3 text-sm leading-relaxed text-cp-muted">
              This only works if your bank emails you an alert for each transaction. You can
              disconnect Gmail at any time. Google shows an &quot;unverified app&quot; warning while
              CapitalPulse is in beta.
            </p>
          </section>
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
