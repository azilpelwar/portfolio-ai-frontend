import { useState } from 'react';
import { bankService } from '@/services/bank';
import { AppIcon } from '@/design/Icons';
import { getErrorMessage } from '@/lib/api/errors';
import type { BankSyncResponse } from '@/types/bank';

interface SyncButtonProps {
  onSyncComplete?: (data: BankSyncResponse) => void;
  disabled?: boolean;
}

interface SyncResult {
  success: boolean;
  message: string;
}

const SyncButton = ({ onSyncComplete, disabled }: SyncButtonProps) => {
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<SyncResult | null>(null);

  const handleSync = async () => {
    try {
      setSyncing(true);
      setResult(null);
      
      const data = await bankService.syncTransactions(30);
      // Type-forced: service may return undefined via handleApiError
      if (!data) {
        throw new Error('Failed to sync transactions');
      }
      
      setResult({
        success: true,
        message: `Synced ${data.transactionsCreated || 0} transactions from ${data.emailsProcessed || 0} emails`
      });

      if (onSyncComplete) {
        onSyncComplete(data);
      }

      // Clear success message after 5 seconds
      setTimeout(() => setResult(null), 5000);

    } catch (error: unknown) {
      setResult({
        success: false,
        message: getErrorMessage(error, 'Failed to sync transactions')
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
        className="flex items-center gap-2 px-4 py-2 bg-cp-accent text-white rounded-cp hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity font-medium text-[15px]"
      >
        <AppIcon name="sync" size={16} className={syncing ? 'animate-spin' : ''} />
        <span>{syncing ? 'Syncing...' : 'Sync Transactions'}</span>
      </button>

      {result && (
        <div className={`flex items-start gap-2 p-3 rounded-cp border ${
          result.success 
            ? 'bg-cp-canvas border-cp-border' 
            : 'bg-cp-canvas border-cp-border'
        }`}>
          {result.success ? (
            <AppIcon name="check" size={18} className="text-cp-gain flex-shrink-0 mt-0.5" />
          ) : (
            <AppIcon name="comment" size={18} className="text-cp-loss flex-shrink-0 mt-0.5" />
          )}
          <p className={`text-sm ${result.success ? 'text-cp-gain' : 'text-cp-loss'}`}>
            {result.message}
          </p>
        </div>
      )}
    </div>
  );
};

export default SyncButton;
