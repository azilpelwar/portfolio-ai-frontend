import React, { useState, useEffect } from 'react';
import { AppIcon } from '../../design/Icons';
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
      <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${brokerConfig.colors.primary} rounded-cp flex items-center justify-center`}>
              <span className="text-white font-medium text-sm">{brokerConfig.logo}</span>
            </div>
            <div>
              <h3 className="text-lg font-medium text-cp-text tracking-tight">{brokerConfig.name}</h3>
              <p className="text-sm text-cp-muted">{brokerConfig.provider}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-cp-canvas border border-cp-border rounded-cp">
            <div className="flex items-center gap-2">
              <AppIcon name="comment" size={16} className="text-cp-loss" />
              <p className="text-sm text-cp-loss font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Connect Button */}
        {!showPlaidLink && (
          <button
            onClick={() => setShowPlaidLink(true)}
            className={`w-full ${brokerConfig.colors.primary} ${brokerConfig.colors.primaryHover} text-white font-medium py-3 px-4 rounded-cp transition-opacity duration-200 flex items-center justify-center gap-2 mb-4`}
          >
            <AppIcon name="plus" size={16} />
            <span>Connect US/Canadian Broker</span>
          </button>
        )}

        {/* Plaid Link Modal */}
        {showPlaidLink && (
          <div className="mb-4 p-4 border border-cp-border rounded-cp bg-cp-canvas">
            <PlaidLink onSuccess={handlePlaidSuccess} onExit={handlePlaidExit} />
          </div>
        )}

        {/* Connected Institutions */}
        <PlaidInstitutions
          refreshTrigger={plaidRefreshTrigger}
          onHoldingsSynced={handlePlaidHoldingsSynced}
        />

        <div className="mt-4 pt-4 border-t border-cp-border">
          <p className="text-xs text-cp-muted text-center">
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
        return <AppIcon name="check" size={16} className="text-cp-gain" />;
      case 'connecting':
        return <AppIcon name="spinner" size={16} className="text-cp-accent animate-spin" />;
      case 'error':
        return <AppIcon name="comment" size={16} className="text-cp-loss" />;
      default:
        return <AppIcon name="brokers" size={16} className="text-cp-muted" />;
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
        return 'text-cp-gain bg-cp-canvas border-cp-border';
      case 'connecting':
        return 'text-cp-accent bg-cp-canvas border-cp-border';
      case 'error':
        return 'text-cp-loss bg-cp-canvas border-cp-border';
      default:
        return 'text-cp-muted bg-cp-canvas border-cp-border';
    }
  };

  const primaryButtonClass = `w-full ${brokerConfig.colors.primary} ${brokerConfig.colors.primaryHover} disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 px-4 rounded-cp transition-opacity duration-200 flex items-center justify-center gap-2`;
  const secondaryButtonClass = 'w-full px-4 py-2.5 border border-cp-border text-cp-text font-medium rounded-cp hover:bg-cp-canvas transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2';
  const dangerButtonClass = 'w-full px-4 py-2.5 border border-cp-border text-cp-loss font-medium rounded-cp hover:bg-cp-canvas transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2';

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 ${brokerConfig.colors.primary} rounded-cp flex items-center justify-center`}>
            <span className="text-white font-medium text-base">{brokerConfig.logo}</span>
          </div>
          <div>
            <h3 className="text-lg font-medium text-cp-text tracking-tight">
              {brokerConfig.name}
            </h3>
            <p className="text-sm text-cp-muted">{brokerConfig.provider}</p>
          </div>
        </div>
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-medium tracking-wide border ${getStatusColor()}`}>
          {getStatusIcon()}
          <span>{getStatusText()}</span>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-cp-canvas border border-cp-border rounded-cp">
          <div className="flex items-center gap-2">
            <AppIcon name="comment" size={16} className="text-cp-loss flex-shrink-0" />
            <p className="text-sm text-cp-loss">{error}</p>
          </div>
        </div>
      )}

      {connectionStatus === 'connected' && (
        <div className="mb-4 space-y-2">
          {userInfo && (
            <div className="p-3 bg-cp-canvas border border-cp-border rounded-cp">
              <div className="flex items-start gap-2">
                <AppIcon name="check" size={16} className="text-cp-gain mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-cp-text">{userInfo.userName}</p>
                  <p className="text-xs text-cp-muted">{userInfo.email}</p>
                  {userInfo.connectedAt && (
                    <p className="text-xs text-cp-muted mt-1">
                      Connected: {new Date(userInfo.connectedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {lastSync && (
            <div className="p-3 bg-cp-canvas border border-cp-border rounded-cp">
              <div className="flex items-center gap-2">
                <AppIcon name="check" size={16} className="text-cp-gain" />
                <p className="text-sm text-cp-muted">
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
            className={primaryButtonClass}
          >
            {isLoading ? (
              <AppIcon name="spinner" size={16} className="animate-spin" />
            ) : (
              <AppIcon name="external" size={16} />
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
                className={primaryButtonClass}
              >
                {isLoading ? (
                  <AppIcon name="spinner" size={16} className="animate-spin" />
                ) : (
                  <AppIcon name="external" size={16} />
                )}
                <span>{isLoading ? 'Reconnecting...' : 'Reconnect'}</span>
              </button>
            ) : (
              <>
                <button
                  onClick={handleSyncHoldings}
                  disabled={isSyncing}
                  className={primaryButtonClass}
                >
                  {isSyncing ? (
                    <AppIcon name="spinner" size={16} className="animate-spin" />
                  ) : (
                    <AppIcon name="sync" size={16} />
                  )}
                  <span>{isSyncing ? 'Syncing...' : 'Sync Holdings'}</span>
                </button>
                
                <button
                  onClick={handleDisconnect}
                  disabled={isLoading}
                  className={dangerButtonClass}
                >
                  {isLoading ? (
                    <AppIcon name="spinner" size={16} className="animate-spin" />
                  ) : (
                    <AppIcon name="trash" size={16} />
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
              className={primaryButtonClass}
            >
              {isLoading ? (
                <AppIcon name="spinner" size={16} className="animate-spin" />
              ) : (
                <AppIcon name="external" size={16} />
              )}
              <span>Retry Connection</span>
            </button>
            
            <button
              onClick={checkConnectionStatus}
              disabled={isLoading}
              className={secondaryButtonClass}
            >
              {isLoading ? (
                <AppIcon name="spinner" size={16} className="animate-spin" />
              ) : (
                <AppIcon name="sync" size={16} />
              )}
              <span>Check Status</span>
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-cp-border">
        <p className="text-xs text-cp-muted text-center">
          Connect your {brokerConfig.displayName} account to automatically sync your holdings and get real-time portfolio data.
        </p>
        {brokerConfig.status === 'coming_soon' && (
          <p className="text-xs text-cp-muted text-center mt-2 font-medium">
            Support for {brokerConfig.displayName} is coming soon.
          </p>
        )}
      </div>
    </div>
  );
};

export default BrokerConnection;
