import { useState, useEffect, useRef } from 'react';
import { brokerService } from '@/services/broker';
import { getAllBrokers } from '@/config/brokers';
import BrokerConnection from '@/features/brokers/BrokerConnection';
import SyncSettings from '@/features/brokers/SyncSettings';
import { PageShell } from '@/design/PageShell';
import { AppIcon } from '@/design/Icons';
import { env } from '@/config/env';
import { getErrorMessage } from '@/lib/api/errors';
import type {
  BrokerStatusResponse,
  OnConnectionChange,
  OnHoldingsSynced,
} from '@/types/broker';

// LAUNCH-HIDDEN: Sync Settings card is a stub — Save is a fake 500ms delay (TODO: Save to backend API),
// auto-sync/interval/notify toggles do nothing. Flip to true once the backend stores them.
const SHOW_SYNC_SETTINGS = false;

type SyncNotificationType = 'success' | 'warning' | 'info';

interface SyncNotification {
  type: SyncNotificationType;
  message: string;
}

const BrokersPage = () => {
  const [brokerStatus, setBrokerStatus] = useState<BrokerStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncNotification, setSyncNotification] = useState<SyncNotification | null>(null);

  const hasLoadedBrokerStatus = useRef(false);
  const isLoadingRef = useRef(false);

  const loadBrokerStatus = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      return;
    }

    // Prevent duplicate initial load
    if (hasLoadedBrokerStatus.current && brokerStatus !== null) {
      return;
    }

    isLoadingRef.current = true;
    try {
      setIsLoading(true);
      const status = await brokerService.getBrokerStatus();
      setBrokerStatus(status ?? { brokers: {} });
      hasLoadedBrokerStatus.current = true;
    } catch (error: unknown) {
      console.error('❌ Failed to load broker status:', error);
      setError(getErrorMessage(error, 'Failed to load broker connections'));
      setBrokerStatus({ brokers: {} });
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  };

  useEffect(() => {
    if (!hasLoadedBrokerStatus.current) {
      hasLoadedBrokerStatus.current = true;
      loadBrokerStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBrokerHoldingsSynced: OnHoldingsSynced = (_holdings, _brokerId, syncResult) => {
    void _holdings;
    void _brokerId;
    // Show user-friendly feedback based on sync results
    if (syncResult) {
      if (syncResult.holdingsSynced > 0) {
        // Success with holdings
        setSyncNotification({
          type: 'success',
          message: `Synced ${syncResult.holdingsSynced} holding(s) successfully!`
        });
      } else if (syncResult.message && syncResult.message.includes('No holdings found')) {
        // No holdings found (common in Sandbox)
        setSyncNotification({
          type: 'warning',
          message: 'No holdings found. Use custom_user/pass_good credentials for test accounts with holdings.'
        });
      } else {
        // Some other result
        setSyncNotification({
          type: 'info',
          message: syncResult.message || 'Sync completed. Check your portfolio for updates.'
        });
      }

      // Clear notification after 5 seconds
      setTimeout(() => setSyncNotification(null), 5000);
    }

    hasLoadedBrokerStatus.current = false;
    setTimeout(() => {
      loadBrokerStatus();
    }, 300);
  };

  const handleBrokerConnectionChange: OnConnectionChange = (isConnected, brokerId) => {
    void brokerId;
    if (isConnected) {
      hasLoadedBrokerStatus.current = false;
      setTimeout(() => {
        loadBrokerStatus();
      }, 500);
    }
  };

  // Get all brokers from config (kite | plaid after D2)
  const allBrokers = getAllBrokers();

  const notificationStyles: Record<SyncNotificationType, string> = {
    success: 'bg-cp-canvas border-cp-border text-cp-gain',
    warning: 'bg-cp-canvas border-cp-border text-cp-muted',
    info: 'bg-cp-canvas border-cp-border text-cp-text',
  };

  return (
    <PageShell
      title="Broker Connections"
      description="Import holdings automatically from your brokerage accounts"
      actions={
        <div className="flex items-center gap-3">
          {env.plaidEnv === 'sandbox' && (
            <span
              title="Plaid is in test mode: connections use Plaid's demo institutions, not real accounts."
              className="px-2.5 py-1 bg-cp-canvas text-cp-muted text-[11px] font-medium tracking-wide rounded-md border border-cp-border"
            >
              SANDBOX MODE
            </span>
          )}
          <button
            onClick={() => {
              hasLoadedBrokerStatus.current = false;
              loadBrokerStatus();
            }}
            disabled={isLoading}
            className="px-4 py-2 border border-cp-border text-cp-text rounded-cp hover:bg-cp-canvas disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center gap-2 font-medium text-[15px]"
          >
            <AppIcon name="sync" size={16} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      }
    >
      {syncNotification && (
        <div
          className={`mb-6 rounded-cp-md border p-4 flex items-start gap-3 ${
            notificationStyles[syncNotification.type] || notificationStyles.info
          }`}
        >
          <AppIcon name="comment" size={18} className="flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium">{syncNotification.message}</p>
          </div>
          <button
            onClick={() => setSyncNotification(null)}
            className="text-current opacity-60 hover:opacity-100 transition-opacity text-xl leading-none"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-cp-canvas border border-cp-border rounded-cp-md">
          <p className="text-cp-loss font-medium text-sm">{error}</p>
        </div>
      )}

      <section
        aria-labelledby="brokers-how-title"
        className="mb-8 rounded-cp-md border border-cp-border bg-cp-card p-5"
        data-testid="brokers-how-it-works"
      >
        <h2 id="brokers-how-title" className="text-[15px] font-medium text-cp-text">
          How broker connections work
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 text-sm leading-relaxed text-cp-muted md:grid-cols-3">
          <li>
            <span className="font-medium text-cp-text">Read-only.</span> You sign in on your
            broker's own page. We never see your password and cannot place trades or move money.
          </li>
          <li>
            <span className="font-medium text-cp-text">Two options.</span> Kite for Zerodha (India),
            and Plaid for US and Canadian brokerages.
          </li>
          <li>
            <span className="font-medium text-cp-text">After connecting,</span> your holdings appear
            on Holdings and Overview. Press Sync any time to refresh them.
          </li>
        </ul>
        {env.plaidEnv === 'sandbox' && (
          <p className="mt-3 text-sm leading-relaxed text-cp-muted" data-testid="plaid-sandbox-note">
            Plaid is in test mode for now, so it connects to Plaid's demo banks, not your real
            account. To try it, pick any institution and sign in with{' '}
            <code className="text-cp-text">custom_user</code> /{' '}
            <code className="text-cp-text">pass_good</code>. To track your real holdings today, add
            them on the Holdings page.
          </p>
        )}
      </section>

      <div className="mb-8">
        <h2 className="text-xl font-medium text-cp-text mb-4 tracking-tight">
          Broker Connections
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {allBrokers.map(broker => (
            <BrokerConnection
              key={broker.id}
              brokerId={broker.id}
              brokerStatus={brokerStatus}
              statusPending={isLoading}
              onHoldingsSynced={handleBrokerHoldingsSynced}
              onConnectionChange={handleBrokerConnectionChange}
            />
          ))}
        </div>
      </div>

      {SHOW_SYNC_SETTINGS && (
        <div>
          <SyncSettings />
        </div>
      )}
    </PageShell>
  );
};

export default BrokersPage;
