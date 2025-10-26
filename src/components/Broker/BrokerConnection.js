import React, { useState, useEffect } from 'react';
import { ExternalLink, RefreshCw, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { brokerService } from '../../services/broker';
import { getBrokerConfig } from '../../config/brokers';

/**
 * Multi-broker connection component
 * @param {string} brokerId - The broker identifier (e.g., 'kite', 'questrade', 'wealthsimple')
 * @param {object} brokerStatus - Optional: Pre-loaded broker status data (to avoid multiple API calls)
 * @param {function} onHoldingsSynced - Callback when holdings are synced
 * @param {function} onConnectionChange - Callback when connection status changes
 */
const BrokerConnection = ({ brokerId = 'kite', brokerStatus = null, onHoldingsSynced, onConnectionChange }) => {
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // disconnected, connecting, connected, error
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [userInfo, setUserInfo] = useState(null); // Store userName and email
  const [hasNotifiedConnection, setHasNotifiedConnection] = useState(false); // Prevent duplicate notifications
  const hasInitialized = React.useRef(false); // Track if we've loaded status at least once
  
  // Get broker configuration
  const brokerConfig = getBrokerConfig(brokerId);

  useEffect(() => {
    // ALWAYS use provided brokerStatus - never fetch independently
    if (brokerConfig && brokerStatus) {
      updateStatusFromData(brokerStatus, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brokerStatus]);
  
  // Early return after all hooks are called
  if (!brokerConfig) {
    console.error(`Invalid broker ID: ${brokerId}`);
    return null;
  }

  const updateStatusFromData = (status, shouldNotify = false) => {
    // Parse the broker status response correctly for this specific broker
    const brokerData = status?.brokers?.[brokerId];
    const isConnected = brokerData?.connected || false;
    const lastSyncTime = brokerData?.lastSyncAt || null;
    
    console.log(`${brokerConfig.name} status:`, { isConnected, lastSyncTime, brokerData });
    
    const previousStatus = connectionStatus;
    setConnectionStatus(isConnected ? 'connected' : 'disconnected');
    setLastSync(lastSyncTime);
    
    // Store user info if connected
    if (isConnected && brokerData) {
      setUserInfo({
        userName: brokerData.userName,
        email: brokerData.email,
        connectedAt: brokerData.connectedAt
      });
    } else {
      setUserInfo(null);
    }
    
    setError(null);
    
    // Only notify parent if connection status actually changed and we're asked to notify
    const statusChanged = (previousStatus === 'disconnected' && isConnected) || 
                          (previousStatus === 'connected' && !isConnected);
    
    if (shouldNotify && statusChanged && onConnectionChange && !hasNotifiedConnection) {
      setHasNotifiedConnection(true);
      onConnectionChange(isConnected, brokerId);
      // Reset notification flag after a delay to allow future changes
      setTimeout(() => setHasNotifiedConnection(false), 1000);
    }
  };

  const checkConnectionStatus = async () => {
    try {
      setIsLoading(true);
      const status = await brokerService.getBrokerStatus();
      updateStatusFromData(status, true); // Notify on independent fetch
    } catch (error) {
      console.error(`Failed to check ${brokerConfig.name} status:`, error);
      setConnectionStatus('disconnected');
      setUserInfo(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setConnectionStatus('connecting');
      
      // Call the appropriate broker auth method
      let authData;
      switch (brokerId) {
        case 'kite':
          authData = await brokerService.initiateKiteAuth();
          break;
        case 'questrade':
          authData = await brokerService.initiateQuestradeAuth?.();
          break;
        case 'wealthsimple':
          authData = await brokerService.initiateWealthsimpleAuth?.();
          break;
        default:
          throw new Error(`Broker ${brokerId} not yet implemented`);
      }
      
      if (authData?.authUrl) {
        // Redirect to broker OAuth page
        window.location.href = authData.authUrl;
      } else {
        throw new Error('No authentication URL received');
      }
    } catch (error) {
      console.error(`Failed to initiate ${brokerConfig.name} auth:`, error);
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
      
      // Call the appropriate broker sync method
      let syncData;
      switch (brokerId) {
        case 'kite':
          syncData = await brokerService.syncKiteHoldings();
          break;
        case 'questrade':
          syncData = await brokerService.syncQuestradeHoldings?.();
          break;
        case 'wealthsimple':
          syncData = await brokerService.syncWealthsimpleHoldings?.();
          break;
        default:
          throw new Error(`Sync not implemented for ${brokerId}`);
      }
      
      if (syncData?.success) {
        setLastSync(new Date().toISOString());
        onHoldingsSynced?.(syncData.holdings, brokerId);
        setError(null);
      } else {
        throw new Error(syncData?.message || 'Failed to sync holdings');
      }
    } catch (error) {
      console.error(`Failed to sync ${brokerConfig.name} holdings:`, error);
      setError(error.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Call the appropriate broker disconnect method
      switch (brokerId) {
        case 'kite':
          await brokerService.disconnectKite();
          break;
        case 'questrade':
          await brokerService.disconnectQuestrade?.();
          break;
        case 'wealthsimple':
          await brokerService.disconnectWealthsimple?.();
          break;
        default:
          throw new Error(`Disconnect not implemented for ${brokerId}`);
      }
      
      setConnectionStatus('disconnected');
      setLastSync(null);
      setUserInfo(null);
      onConnectionChange?.(false, brokerId);
      setError(null);
    } catch (error) {
      console.error(`Failed to disconnect ${brokerConfig.name}:`, error);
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
          <div className={`w-10 h-10 bg-gradient-to-r ${brokerConfig.colors.primary} rounded-lg flex items-center justify-center`}>
            <span className="text-white font-bold text-sm">{brokerConfig.logo}</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{brokerConfig.name}</h3>
            <p className="text-sm text-gray-500">{brokerConfig.provider}</p>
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

      {connectionStatus === 'connected' && (
        <div className="mb-4 space-y-2">
          {userInfo && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-start">
                <CheckCircle className="w-4 h-4 text-blue-500 mr-2 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900">{userInfo.userName}</p>
                  <p className="text-xs text-blue-700">{userInfo.email}</p>
                  {userInfo.connectedAt && (
                    <p className="text-xs text-blue-600 mt-1">
                      Connected: {new Date(userInfo.connectedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {lastSync && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                <p className="text-sm text-green-700">
                  Last synced: {new Date(lastSync).toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        {connectionStatus === 'disconnected' && (
          <button
            onClick={handleConnect}
            disabled={isLoading || brokerConfig.status === 'coming_soon'}
            className={`w-full bg-gradient-to-r ${brokerConfig.colors.primary} hover:${brokerConfig.colors.primaryHover} disabled:from-gray-400 disabled:to-gray-500 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ExternalLink className="w-4 h-4" />
            )}
            <span>
              {brokerConfig.status === 'coming_soon' 
                ? `${brokerConfig.displayName} - Coming Soon` 
                : `Connect ${brokerConfig.displayName} Account`}
            </span>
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
              onClick={handleConnect}
              disabled={isLoading}
              className={`w-full bg-gradient-to-r ${brokerConfig.colors.primary} hover:${brokerConfig.colors.primaryHover} disabled:from-gray-400 disabled:to-gray-500 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2`}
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
          Connect your {brokerConfig.displayName} account to automatically sync your holdings and get real-time portfolio data.
        </p>
        {brokerConfig.status === 'coming_soon' && (
          <p className="text-xs text-orange-600 text-center mt-2 font-medium">
            🚧 Support for {brokerConfig.displayName} is coming soon!
          </p>
        )}
      </div>
    </div>
  );
};

export default BrokerConnection;
