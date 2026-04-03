import React, { useState } from 'react';
import { ArrowUpCircle, ArrowDownCircle, Filter, Search } from 'lucide-react';

const TransactionsList = ({ transactions, accounts, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-20"></div>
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

  const getCurrencySymbol = (currency) => {
    const symbols = { INR: '₹', USD: '$', CAD: 'C$' };
    return symbols[currency] || currency;
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Transactions</h2>
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Account filter */}
          <select
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
          <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No transactions found</p>
          <p className="text-sm text-gray-500 mt-2">
            {transactions.length === 0 
              ? 'Sync your Gmail to see transactions' 
              : 'Try adjusting your filters'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map(txn => (
            <div
              key={txn.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {/* Left side */}
              <div className="flex items-center space-x-4">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  txn.transaction_type === 'credit' 
                    ? 'bg-green-100' 
                    : 'bg-red-100'
                }`}>
                  {txn.transaction_type === 'credit' ? (
                    <ArrowDownCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <ArrowUpCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>

                {/* Details */}
                <div>
                  <p className="font-medium text-gray-900">
                    {txn.description || 'Transaction'}
                  </p>
                  <div className="flex items-center space-x-3 mt-1">
                    <p className="text-sm text-gray-600">{txn.bank_name}</p>
                    <span className="text-gray-400">•</span>
                    <p className="text-sm text-gray-600">
                      {new Date(txn.transaction_date).toLocaleDateString()}
                    </p>
                    {txn.confidence_score && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          txn.confidence_score >= 0.9 
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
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
                <p className={`text-lg font-semibold ${
                  txn.transaction_type === 'credit' 
                    ? 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  {txn.transaction_type === 'credit' ? '+' : '-'}
                  {getCurrencySymbol(txn.currency)}{formatAmount(txn.amount)}
                </p>
                {txn.balance_after && (
                  <p className="text-sm text-gray-500">
                    Balance: {getCurrencySymbol(txn.currency)}{formatAmount(txn.balance_after)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results count */}
      {filteredTransactions.length > 0 && (
        <div className="mt-4 text-center text-sm text-gray-600">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
      )}
    </div>
  );
};

export default TransactionsList;

