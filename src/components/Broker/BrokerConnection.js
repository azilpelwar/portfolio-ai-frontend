import React, { useState, useEffect } from 'react';
import { ExternalLink, RefreshCw, X, CheckCircle, AlertCircle, Loader2, Plus } from 'lucide-react';
import { brokerService } from '../../services/broker';
import { getBrokerConfig } from '../../config/brokers';
import PlaidLink from './PlaidLink';
import PlaidInstitutions from './PlaidInstitutions';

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
  const [requiresReconnection, setRequiresReconnection] = useState(false); // Track if reconnection is required
  const hasInitialized = React.useRef(false); // Track if we've loaded status at least once
  const isConnectingRef = React.useRef(false); // Track if we're actively connecting to prevent status override during reconnect
  const connectionStatusRef = React.useRef('disconnected'); // Track current connection status in a ref
  
  // Plaid-specific state
  const [showPlaidLink, setShowPlaidLink] = useState(false);
  const [plaidRefreshTrigger, setPlaidRefreshTrigger] = useState(0);
  
  // Get broker configuration
  const brokerConfig = getBrokerConfig(brokerId);

  // Plaid-specific handlers (defined early to avoid hoisting issues)
  const handlePlaidSuccess = (response, metadata) => {
    setShowPlaidLink(false);
    setError(null);
    // Trigger refresh of institutions list
    setPlaidRefreshTrigger(prev => prev + 1);
    // Notify parent
    onConnectionChange?.(true, 'plaid');
  };

  const handlePlaidExit = (err, metadata) => {
    setShowPlaidLink(false);
    if (err) {
      setError('Plaid connection was cancelled or failed');
    }
  };

  const handlePlaidHoldingsSynced = (holdings, institutionName, syncResult) => {
    onHoldingsSynced?.(holdings, `Plaid - ${institutionName}`, syncResult);
  };

  // Define updateStatusFromData before useEffect that uses it
  const updateStatusFromData = (status, shouldNotify = false) => {
    // Don't override status if we're actively connecting during a reconnect scenario
    // This prevents race condition: when reconnect button is clicked (status is 'connected' but token expired),
    // we set status to 'connecting', but if brokerStatus prop updates (from parent refresh), 
    // it would try to set status back to 'connected' because the API still shows connected
    // Only block if we're currently in 'connecting' state AND the flag is set (reconnect scenario)
    // For regular retry (status is 'error'), we don't set the flag, so updates work normally
    if (isConnectingRef.current && connectionStatusRef.current === 'connecting') {
      return;
    }
    
    // Parse the broker status response correctly for this specific broker
    const brokerData = status?.brokers?.[brokerId];
    const isConnected = brokerData?.connected || false;
    const lastSyncTime = brokerData?.lastSyncAt || null;
    
    const previousStatus = connectionStatus;
    const newStatus = isConnected ? 'connected' : 'disconnected';
    connectionStatusRef.current = newStatus; // Update ref immediately
    setConnectionStatus(newStatus);
    setLastSync(lastSyncTime);
    
    // Store user info if connected
    if (isConnected && brokerData) {
      setUserInfo({
        userName: brokerData.userName,
        email: brokerData.email,
        connectedAt: brokerData.connectedAt
      });
      // Reset reconnection flag when successfully connected
      setRequiresReconnection(false);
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

  // Special rendering for Plaid - it uses a modal flow and manages multiple institutions
  if (brokerId === 'plaid') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 hover:shadow-lg transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-r ${brokerConfig.colors.primary} rounded-lg flex items-center justify-center shadow-sm`}>
              <span className="text-white font-bold text-sm">{brokerConfig.logo}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">{brokerConfig.name}</h3>
              <p className="text-sm text-neutral-600 font-medium">{brokerConfig.provider}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-4 h-4 text-red-500 mr-2" />
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Connect Button */}
        {!showPlaidLink && (
          <button
            onClick={() => setShowPlaidLink(true)}
            className={`w-full bg-gradient-to-r ${brokerConfig.colors.primary} hover:${brokerConfig.colors.primaryHover} text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md mb-4`}
          >
            <Plus className="w-4 h-4" />
            <span>Connect US/Canadian Broker</span>
          </button>
        )}

        {/* Plaid Link Modal */}
        {showPlaidLink && (
          <div className="mb-4 p-4 border border-primary-200 rounded-lg bg-primary-50">
            <PlaidLink onSuccess={handlePlaidSuccess} onExit={handlePlaidExit} />
          </div>
        )}

        {/* Connected Institutions */}
        <PlaidInstitutions
          refreshTrigger={plaidRefreshTrigger}
          onHoldingsSynced={handlePlaidHoldingsSynced}
        />

        <div className="mt-4 pt-4 border-t border-neutral-200">
          <p className="text-xs text-neutral-600 text-center font-medium">
            Connect your US/Canadian investment accounts including TD Ameritrade, Charles Schwab, Wealthsimple, Questrade, and many more.
          </p>
        </div>
      </div>
    );
  }

  const checkConnectionStatus = async () => {
    try {
      setIsLoading(true);
      const status = await brokerService.getBrokerStatus();
      updateStatusFromData(status, true); // Notify on independent fetch
    } catch (error) {
      console.error(`Failed to check ${brokerConfig.name} status:`, error);
      connectionStatusRef.current = 'disconnected';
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
      
      // ALWAYS set flag when starting any connection attempt (connect, retry, or reconnect)
      // This prevents updateStatusFromData from overriding our 'connecting' status
      // when brokerStatus prop updates during the OAuth flow
      isConnectingRef.current = true;
      
      // Reset reconnection flag if this was a reconnect scenario
      if (requiresReconnection) {
        setRequiresReconnection(false);
      }
      
      // Update status to 'connecting'
      connectionStatusRef.current = 'connecting';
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
        // Component will unmount on redirect, so no need to reset flag
        window.location.href = authData.authUrl;
      } else {
        throw new Error('No authentication URL received');
      }
    } catch (error) {
      console.error(`Failed to initiate ${brokerConfig.name} auth:`, error);
      setError(error.message);
      connectionStatusRef.current = 'error';
      setConnectionStatus('error');
      setRequiresReconnection(false);
      isConnectingRef.current = false;
    } finally {
      setIsLoading(false);
      // Reset flag after a short delay to allow redirect or handle error
      setTimeout(() => {
        isConnectingRef.current = false;
      }, 100);
    }
  };

  const handleSyncHoldings = async () => {
    try {
      setIsSyncing(true);
      setError(null);
      setRequiresReconnection(false);
      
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
        
        // Calculate holdings count
        const holdingsCount = syncData.holdings ? (Array.isArray(syncData.holdings) ? syncData.holdings.length : syncData.holdingsSynced || 0) : 0;
        
        // Create syncResult object
        const syncResult = {
          holdingsSynced: holdingsCount,
          message: syncData.message || (holdingsCount > 0 ? `Synced ${holdingsCount} holding(s)` : 'No holdings found'),
          holdings: syncData.holdings
        };
        
        onHoldingsSynced?.(syncData.holdings, brokerId, syncResult);
        setError(null);
        setRequiresReconnection(false);
      } else {
        throw new Error(syncData?.message || 'Failed to sync holdings');
      }
    } catch (error) {
      console.error(`Failed to sync ${brokerConfig.name} holdings:`, error);
      
      // Check if error indicates reconnection is required
      if (error.details?.requiresReconnection) {
        setRequiresReconnection(true);
        setError(error.message || 'Access token expired. Please reconnect your account.');
      } else {
        setError(error.message);
        setRequiresReconnection(false);
      }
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
      
      connectionStatusRef.current = 'disconnected';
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
        return <CheckCircle className="w-5 h-5 text-accent-500" />;
      case 'connecting':
        return <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <X className="w-5 h-5 text-neutral-400" />;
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
        return 'text-accent-600 bg-accent-50 border-accent-200';
      case 'connecting':
        return 'text-primary-600 bg-primary-50 border-primary-200';
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-neutral-600 bg-neutral-50 border-neutral-200';
    }
  };

  const isConnected = connectionStatus === 'connected';

  return (
    <div className="
      bg-gradient-to-br from-white to-neutral-50
      rounded-2xl
      border-2 border-neutral-200
      p-6
      shadow-md hover:shadow-2xl
      transform hover:-translate-y-1
      transition-all duration-300
      group
      relative overflow-hidden
      animate-fade-in
    ">
      {/* Status indicator glow */}
      <div className={`
        absolute top-0 left-0 right-0 h-1
        bg-gradient-to-r
        transition-all duration-500
        ${isConnected 
          ? 'from-accent-500 to-accent-400' 
          : connectionStatus === 'error'
          ? 'from-red-500 to-red-400'
          : 'from-neutral-300 to-neutral-200'
        }
      `} />
      
      {/* Connected pulse animation */}
      {isConnected && (
        <div className="
          absolute top-4 right-4
          w-3 h-3 rounded-full
          bg-accent-500
          animate-pulse
          z-10
        " />
      )}
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center space-x-3">
          {/* Broker logo with hover effect */}
          <div className="
            w-16 h-16
            rounded-2xl
            bg-gradient-to-br from-primary-50 to-accent-50
            flex items-center justify-center
            transform group-hover:scale-110 group-hover:rotate-3
            transition-all duration-300
            shadow-sm group-hover:shadow-md
          ">
            <div className={`w-12 h-12 bg-gradient-to-r ${brokerConfig.colors.primary} rounded-xl flex items-center justify-center`}>
              <span className="text-white font-bold text-base">{brokerConfig.logo}</span>
            </div>
          </div>
          <div>
            {/* Broker name with gradient on hover */}
            <h3 className="
              text-xl font-bold mb-1
              text-neutral-900 group-hover:text-transparent
              group-hover:bg-gradient-to-r group-hover:from-primary-600 group-hover:to-accent-600
              group-hover:bg-clip-text
              transition-all duration-300
            ">
              {brokerConfig.name}
            </h3>
            <p className="text-sm text-neutral-500 font-medium">{brokerConfig.provider}</p>
          </div>
        </div>
        {/* Status badge with animation */}
        <div className={`
          inline-flex items-center gap-2
          px-3 py-1.5 rounded-full
          text-xs font-bold
          transform group-hover:scale-105
          transition-all duration-200
          border
          ${getStatusColor()}
        `}>
          {getStatusIcon()}
          <span>{getStatusText()}</span>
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
            <div className="p-3 bg-primary-50 border border-primary-200 rounded-md">
              <div className="flex items-start">
                <CheckCircle className="w-4 h-4 text-primary-500 mr-2 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-primary-900">{userInfo.userName}</p>
                  <p className="text-xs text-primary-700">{userInfo.email}</p>
                  {userInfo.connectedAt && (
                    <p className="text-xs text-primary-600 mt-1">
                      Connected: {new Date(userInfo.connectedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {lastSync && (
            <div className="p-3 bg-accent-50 border border-accent-200 rounded-md">
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-accent-500 mr-2" />
                <p className="text-sm text-accent-700">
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
            className={`w-full bg-gradient-to-r ${brokerConfig.colors.primary} hover:${brokerConfig.colors.primaryHover} disabled:from-neutral-400 disabled:to-neutral-500 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2`}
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
            {requiresReconnection ? (
              <button
                onClick={handleConnect}
                disabled={isLoading}
                className="
                  w-full
                  px-4 py-2.5
                  bg-primary-500 hover:bg-primary-600
                  text-white font-semibold
                  rounded-xl
                  shadow-sm hover:shadow-lg
                  transform hover:scale-[1.02] active:scale-[0.98]
                  transition-all duration-200
                  relative overflow-hidden
                  group/btn
                  disabled:opacity-50 disabled:cursor-not-allowed
                  flex items-center justify-center space-x-2
                "
              >
                <span className="relative z-10 flex items-center justify-center space-x-2">
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ExternalLink className="w-4 h-4" />
                  )}
                  <span>{isLoading ? 'Reconnecting...' : 'Reconnect'}</span>
                </span>
                {/* Shine effect on hover */}
                {!isLoading && (
                  <span className="
                    absolute inset-0 
                    bg-gradient-to-r from-transparent via-white/20 to-transparent
                    translate-x-[-100%] group-hover/btn:translate-x-[100%]
                    transition-transform duration-700
                  " />
                )}
              </button>
            ) : (
              <>
                <button
                  onClick={handleSyncHoldings}
                  disabled={isSyncing}
                  className="
                    w-full
                    px-4 py-2.5
                    bg-primary-500 hover:bg-primary-600
                    text-white font-semibold
                    rounded-xl
                    shadow-sm hover:shadow-lg
                    transform hover:scale-[1.02] active:scale-[0.98]
                    transition-all duration-200
                    relative overflow-hidden
                    group/btn
                    disabled:opacity-50 disabled:cursor-not-allowed
                    flex items-center justify-center space-x-2
                  "
                >
                  <span className="relative z-10 flex items-center justify-center space-x-2">
                    {isSyncing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                    <span>{isSyncing ? 'Syncing...' : 'Sync Holdings'}</span>
                  </span>
                  {/* Shine effect on hover */}
                  {!isSyncing && (
                    <span className="
                      absolute inset-0 
                      bg-gradient-to-r from-transparent via-white/20 to-transparent
                      translate-x-[-100%] group-hover/btn:translate-x-[100%]
                      transition-transform duration-700
                    " />
                  )}
                </button>
                
                <button
                  onClick={handleDisconnect}
                  disabled={isLoading}
                  className="
                    w-full
                    px-4 py-2.5
                    bg-red-500 hover:bg-red-600
                    text-white font-semibold
                    rounded-xl
                    shadow-sm hover:shadow-lg
                    transform hover:scale-[1.02] active:scale-[0.98]
                    transition-all duration-200
                    disabled:opacity-50 disabled:cursor-not-allowed
                    flex items-center justify-center space-x-2
                  "
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  <span>Disconnect</span>
                </button>
              </>
            )}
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
              className="w-full bg-neutral-600 hover:bg-neutral-700 disabled:bg-neutral-400 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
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

      <div className="mt-4 pt-4 border-t border-neutral-200">
        <p className="text-xs text-neutral-500 text-center">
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
