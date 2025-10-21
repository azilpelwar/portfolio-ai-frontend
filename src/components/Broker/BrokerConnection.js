import React, { useState, useEffect } from 'react';
import { ExternalLink, RefreshCw, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { brokerService } from '../../services/broker';

const BrokerConnection = ({ onHoldingsSynced, onConnectionChange }) => {
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // disconnected, connecting, connected, error
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      setIsLoading(true);
      const status = await brokerService.getBrokerStatus();
      setConnectionStatus(status.connected ? 'connected' : 'disconnected');
      setLastSync(status.lastSync);
      setError(null);
    } catch (error) {
      console.error('Failed to check broker status:', error);
      setConnectionStatus('disconnected');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectKite = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setConnectionStatus('connecting');
      
      const authData = await brokerService.initiateKiteAuth();
      
      if (authData.authUrl) {
        // Redirect to Kite OAuth page
        window.location.href = authData.authUrl;
      } else {
        throw new Error('No authentication URL received');
      }
    } catch (error) {
      console.error('Failed to initiate Kite auth:', error);
      setError(error.message);
      setConnectionStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncHoldings = async () => {
    try {
      setIsSyncing(true);
      setError(null);
      
      const syncData = await brokerService.syncKiteHoldings();
      
      if (syncData.success) {
        setLastSync(new Date().toISOString());
        onHoldingsSynced?.(syncData.holdings);
        setError(null);
      } else {
        throw new Error(syncData.message || 'Failed to sync holdings');
      }
    } catch (error) {
      console.error('Failed to sync holdings:', error);
      setError(error.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      await brokerService.disconnectKite();
      setConnectionStatus('disconnected');
      setLastSync(null);
      onConnectionChange?.(false);
      setError(null);
    } catch (error) {
      console.error('Failed to disconnect Kite:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'connecting':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <X className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected to Kite';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Connection Error';
      default:
        return 'Not Connected';
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'connecting':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">K</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Kite Connect</h3>
            <p className="text-sm text-gray-500">Zerodha Trading Platform</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor()}`}>
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <span>{getStatusText()}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center">
            <AlertCircle className="w-4 h-4 text-red-500 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {connectionStatus === 'connected' && lastSync && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
            <p className="text-sm text-green-700">
              Last synced: {new Date(lastSync).toLocaleString()}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {connectionStatus === 'disconnected' && (
          <button
            onClick={handleConnectKite}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-orange-500 to-blue-600 hover:from-orange-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ExternalLink className="w-4 h-4" />
            )}
            <span>Connect Kite Account</span>
          </button>
        )}

        {connectionStatus === 'connected' && (
          <div className="space-y-2">
            <button
              onClick={handleSyncHoldings}
              disabled={isSyncing}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {isSyncing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>{isSyncing ? 'Syncing...' : 'Sync Holdings'}</span>
            </button>
            
            <button
              onClick={handleDisconnect}
              disabled={isLoading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <X className="w-4 h-4" />
              )}
              <span>Disconnect</span>
            </button>
          </div>
        )}

        {connectionStatus === 'error' && (
          <div className="space-y-2">
            <button
              onClick={handleConnectKite}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-orange-500 to-blue-600 hover:from-orange-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ExternalLink className="w-4 h-4" />
              )}
              <span>Retry Connection</span>
            </button>
            
            <button
              onClick={checkConnectionStatus}
              disabled={isLoading}
              className="w-full bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>Check Status</span>
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          Connect your Kite account to automatically sync your holdings and get real-time portfolio data.
        </p>
      </div>
    </div>
  );
};

export default BrokerConnection;
