import { useState, type ChangeEvent } from 'react';
import { AppIcon } from '@/design/Icons';
import type { BankAccount, BankTransaction } from '@/types/bank';
import { formatBankAmount, getCurrencySymbol } from '@/utils/currency';

type TransactionTypeFilter = 'all' | 'credit' | 'debit';

interface TransactionsListProps {
  transactions: BankTransaction[];
  accounts: BankAccount[];
  loading: boolean;
  gmailConnected?: boolean;
}

const TransactionsList = ({
  transactions,
  accounts,
  loading,
  gmailConnected = false,
}: TransactionsListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [selectedType, setSelectedType] = useState<TransactionTypeFilter>('all');

  if (loading) {
    return (
      <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-10 h-10 bg-cp-canvas rounded-cp"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-cp-canvas rounded w-1/3"></div>
                <div className="h-3 bg-cp-canvas rounded w-1/4"></div>
              </div>
              <div className="h-4 bg-cp-canvas rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Filter transactions
  const filteredTransactions = transactions.filter(txn => {
    const matchesSearch = !searchTerm || 
      txn.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      txn.bank_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAccount = selectedAccount === 'all' || txn.bank_account_id === selectedAccount;
    const matchesType = selectedType === 'all' || txn.transaction_type === selectedType;
    
    return matchesSearch && matchesAccount && matchesType;
  });

  const handleTypeChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'all' || value === 'credit' || value === 'debit') {
      setSelectedType(value);
    }
  };

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-medium text-cp-text mb-4 tracking-tight">Transactions</h2>
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <AppIcon name="search" color="var(--cp-text-muted)" size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-cp-card border border-cp-border rounded-cp text-cp-text placeholder:text-cp-muted focus:outline-none focus:ring-2 focus:ring-cp-accent/40 focus:border-cp-accent"
            />
          </div>

          {/* Account filter */}
          <select
            value={selectedAccount}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedAccount(e.target.value)}
            className="px-4 py-2 bg-cp-card border border-cp-border rounded-cp text-cp-text focus:outline-none focus:ring-2 focus:ring-cp-accent/40 focus:border-cp-accent"
          >
            <option value="all">All Accounts</option>
            {accounts.map(account => (
              <option key={account.id} value={account.id}>
                {account.bank_name}
              </option>
            ))}
          </select>

          {/* Type filter */}
          <select
            value={selectedType}
            onChange={handleTypeChange}
            className="px-4 py-2 bg-cp-card border border-cp-border rounded-cp text-cp-text focus:outline-none focus:ring-2 focus:ring-cp-accent/40 focus:border-cp-accent"
          >
            <option value="all">All Types</option>
            <option value="credit">Credits</option>
            <option value="debit">Debits</option>
          </select>
        </div>
      </div>

      {/* Transactions list */}
      {filteredTransactions.length === 0 ? (
        <div className="text-center py-12">
          <AppIcon name="receipt" size={40} className="text-cp-muted mx-auto mb-4" />
          {transactions.length === 0 && gmailConnected ? (
            <p className="text-cp-muted">No transactions yet — run Sync Transactions</p>
          ) : (
            <>
              <p className="text-cp-muted">No transactions found</p>
              <p className="text-sm text-cp-muted mt-2">
                {transactions.length === 0
                  ? 'Sync your Gmail to see transactions'
                  : 'Try adjusting your filters'}
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map(txn => (
            <div
              key={txn.id}
              className="flex items-center justify-between p-4 border border-cp-border rounded-cp hover:bg-cp-canvas transition-colors"
            >
              {/* Left side */}
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-cp flex items-center justify-center border border-cp-border ${
                  txn.transaction_type === 'credit' 
                    ? 'bg-cp-canvas' 
                    : 'bg-cp-canvas'
                }`}>
                  {txn.transaction_type === 'credit' ? (
                    <AppIcon name="piggy" size={18} className="text-cp-gain" />
                  ) : (
                    <AppIcon name="exchange" size={18} className="text-cp-loss" />
                  )}
                </div>

                {/* Details */}
                <div>
                  <p className="font-medium text-cp-text">
                    {txn.description || 'Transaction'}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-sm text-cp-muted">{txn.bank_name}</p>
                    <span className="text-cp-muted">•</span>
                    <p className="text-sm text-cp-muted">
                      {new Date(txn.transaction_date).toLocaleDateString()}
                    </p>
                    {txn.confidence_score && (
                      <>
                        <span className="text-cp-muted">•</span>
                        <span className={`text-[11px] px-2 py-0.5 rounded-md border font-medium ${
                          txn.confidence_score >= 0.9 
                            ? 'bg-cp-canvas text-cp-gain border-cp-border'
                            : 'bg-cp-canvas text-cp-muted border-cp-border'
                        }`}>
                          {Math.round(txn.confidence_score * 100)}% confidence
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right side - Amount */}
              <div className="text-right">
                <p className={`text-[15px] font-medium tabular-nums ${
                  txn.transaction_type === 'credit' 
                    ? 'text-cp-gain' 
                    : 'text-cp-loss'
                }`}>
                  {txn.transaction_type === 'credit' ? '+' : '-'}
                  {getCurrencySymbol(txn.currency)}{formatBankAmount(txn.amount)}
                </p>
                {txn.balance_after && (
                  <p className="text-sm text-cp-muted tabular-nums">
                    Balance: {getCurrencySymbol(txn.currency)}{formatBankAmount(txn.balance_after)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results count */}
      {filteredTransactions.length > 0 && (
        <div className="mt-4 text-center text-sm text-cp-muted">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
      )}
    </div>
  );
};

export default TransactionsList;
