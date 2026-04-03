import React, { useState } from 'react';
import { RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import { bankService } from '../../services/bank';

const SyncButton = ({ onSyncComplete, disabled }) => {
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState(null);

  const handleSync = async () => {
    try {
      setSyncing(true);
      setResult(null);
      
      const data = await bankService.syncTransactions(30);
      
      setResult({
        success: true,
        message: `Synced ${data.transactionsCreated || 0} transactions from ${data.emailsProcessed || 0} emails`
      });

      if (onSyncComplete) {
        onSyncComplete(data);
      }

      // Clear success message after 5 seconds
      setTimeout(() => setResult(null), 5000);

    } catch (error) {
      setResult({
        success: false,
        message: error.message || 'Failed to sync transactions'
      });

      // Clear error message after 5 seconds
      setTimeout(() => setResult(null), 5000);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        onClick={handleSync}
        disabled={disabled || syncing}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
        <span>{syncing ? 'Syncing...' : 'Sync Transactions'}</span>
      </button>

      {result && (
        <div className={`flex items-start space-x-2 p-3 rounded-lg ${
          result.success 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          {result.success ? (
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <p className={`text-sm ${result.success ? 'text-green-800' : 'text-red-800'}`}>
            {result.message}
          </p>
        </div>
      )}
    </div>
  );
};

export default SyncButton;

