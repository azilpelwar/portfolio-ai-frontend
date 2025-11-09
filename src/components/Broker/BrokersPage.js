import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import { brokerService } from '../../services/broker';
import { getAllBrokers } from '../../config/brokers';
import BrokerConnection from './BrokerConnection';
import SyncSettings from './SyncSettings';
import { SkeletonCard } from '../Common/LoadingSkeleton';

const BrokersPage = () => {
  const [brokerStatus, setBrokerStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const handleBrokerHoldingsSynced = (holdings, brokerId) => {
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
              <h1 className="text-3xl font-bold text-neutral-900">Broker Connections</h1>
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

