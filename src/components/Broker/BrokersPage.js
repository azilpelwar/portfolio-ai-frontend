import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, Info } from 'lucide-react';
import { brokerService } from '../../services/broker';
import { getAllBrokers } from '../../config/brokers';
import BrokerConnection from './BrokerConnection';
import SyncSettings from './SyncSettings';
import { SkeletonCard } from '../Common/LoadingSkeleton';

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
          message: `✅ Synced ${syncResult.holdingsSynced} holding(s) successfully!`
        });
      } else if (syncResult.message && syncResult.message.includes('No holdings found')) {
        // No holdings found (common in Sandbox)
        setSyncNotification({
          type: 'warning',
          message: '⚠️ No holdings found. Use custom_user/pass_good credentials for test accounts with holdings.'
        });
      } else {
        // Some other result
        setSyncNotification({
          type: 'info',
          message: syncResult.message || '✓ Sync completed. Check your portfolio for updates.'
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

  return (
    <div className="min-h-screen bg-neutral-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-neutral-900">Broker Connections</h1>
                {process.env.REACT_APP_PLAID_ENV === 'sandbox' && (
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full border border-yellow-300">
                    🧪 SANDBOX MODE
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-neutral-600 font-medium">
                Connect and manage your trading accounts
              </p>
            </div>
            <button
              onClick={() => {
                hasLoadedBrokerStatus.current = false;
                loadBrokerStatus();
              }}
              disabled={isLoading}
              className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 hover:border-neutral-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 shadow-sm font-medium"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Sync Notification */}
      {syncNotification && (
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div 
            className={`rounded-lg border p-4 flex items-start gap-3 ${
              syncNotification.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : syncNotification.type === 'warning'
                ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            <Info size={20} className="flex-shrink-0 mt-0.5" />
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
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">{error}</p>
          </div>
        )}

        {/* All Brokers */}
        {isLoading ? (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-neutral-900 mb-4">Broker Connections</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </div>
        ) : (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-neutral-900 mb-4">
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

        {/* Sync Settings */}
        {!isLoading && (
          <div>
            <SyncSettings />
          </div>
        )}
      </div>
    </div>
  );
};

export default BrokersPage;

