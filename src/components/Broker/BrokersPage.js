import React, { useState, useEffect, useRef } from 'react';
import { brokerService } from '../../services/broker';
import { getAllBrokers } from '../../config/brokers';
import BrokerConnection from './BrokerConnection';
import SyncSettings from './SyncSettings';
import { SkeletonCard } from '../Common/LoadingSkeleton';
import { PageShell } from '../../design/PageShell';
import { AppIcon } from '../../design/Icons';

const BrokersPage = () => {
  const [brokerStatus, setBrokerStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncNotification, setSyncNotification] = useState(null);

  const hasLoadedBrokerStatus = useRef(false);
  const isLoadingRef = useRef(false);

  const loadBrokerStatus = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      console.log('Broker status already loading, skipping...');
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
      setBrokerStatus(status);
      hasLoadedBrokerStatus.current = true;
    } catch (error) {
      console.error('❌ Failed to load broker status:', error);
      setError(error.message || 'Failed to load broker connections');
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

  const handleBrokerHoldingsSynced = (holdings, brokerId, syncResult) => {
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

  const handleBrokerConnectionChange = (isConnected, brokerId) => {
    if (isConnected) {
      hasLoadedBrokerStatus.current = false;
      setTimeout(() => {
        loadBrokerStatus();
      }, 500);
    }
  };

  // Get all brokers from config
  const allBrokers = getAllBrokers();

  const notificationStyles = {
    success: 'bg-cp-canvas border-cp-border text-cp-gain',
    warning: 'bg-cp-canvas border-cp-border text-cp-muted',
    info: 'bg-cp-canvas border-cp-border text-cp-text',
  };

  return (
    <PageShell
      title="Broker Connections"
      description="Connect and manage your trading accounts"
      actions={
        <div className="flex items-center gap-3">
          {process.env.REACT_APP_PLAID_ENV === 'sandbox' && (
            <span className="px-2.5 py-1 bg-cp-canvas text-cp-muted text-[11px] font-medium tracking-wide rounded-md border border-cp-border">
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

      {isLoading ? (
        <div className="mb-8">
          <h2 className="text-xl font-medium text-cp-text mb-4 tracking-tight">Broker Connections</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      ) : (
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
                onHoldingsSynced={handleBrokerHoldingsSynced}
                onConnectionChange={handleBrokerConnectionChange}
              />
            ))}
          </div>
        </div>
      )}

      {!isLoading && (
        <div>
          <SyncSettings />
        </div>
      )}
    </PageShell>
  );
};

export default BrokersPage;
