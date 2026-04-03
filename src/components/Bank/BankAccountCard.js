import React from 'react';
import { Building2, Calendar } from 'lucide-react';

const BankAccountCard = ({ account, onClick }) => {
  const getCurrencySymbol = (currency) => {
    const symbols = { INR: '₹', USD: '$', CAD: 'C$' };
    return symbols[currency] || currency;
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount || 0);
  };

  const getAccountTypeLabel = (type) => {
    const labels = {
      checking: 'Checking',
      savings: 'Savings',
      credit_card: 'Credit Card'
    };
    return labels[type] || type;
  };

  const getSourceBadge = (source) => {
    const badges = {
      email: { label: 'Email', color: 'bg-blue-100 text-blue-800' },
      plaid: { label: 'Plaid', color: 'bg-green-100 text-green-800' },
      manual: { label: 'Manual', color: 'bg-gray-100 text-gray-800' }
    };
    return badges[source] || badges.manual;
  };

  const sourceBadge = getSourceBadge(account.source);

  return (
    <div
      onClick={() => onClick && onClick(account)}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Building2 className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{account.bank_name}</h3>
            <p className="text-sm text-gray-600">{getAccountTypeLabel(account.account_type)}</p>
          </div>
        </div>
        
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${sourceBadge.color}`}>
          {sourceBadge.label}
        </span>
      </div>

      {/* Balance */}
      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-1">Current Balance</p>
        <p className="text-2xl font-bold text-gray-900">
          {getCurrencySymbol(account.currency)}{formatAmount(account.current_balance)}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        {account.account_number_last4 && (
          <span>••••{account.account_number_last4}</span>
        )}
        
        {account.last_synced && (
          <div className="flex items-center space-x-1">
            <Calendar className="w-3 h-3" />
            <span>
              Synced {new Date(account.last_synced).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BankAccountCard;

