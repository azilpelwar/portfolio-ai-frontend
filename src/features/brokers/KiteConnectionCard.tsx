import { useState, useEffect, useRef } from 'react';
import { AppIcon } from '@/design/Icons';
import { BrokerCardHeader } from '@/features/brokers/BrokerCardHeader';
import { StatusPill } from '@/features/brokers/StatusPill';
import { ErrorNote } from '@/features/brokers/ErrorNote';
import { brokerService } from '@/services/broker';
import { getBrokerConfig } from '@/config/brokers';
import { getErrorMessage, isApiError } from '@/lib/api/errors';
import type {
  BrokerId,
  BrokerStatusResponse,
  ConnectionStatus,
  OnConnectionChange,
  OnHoldingsSynced,
  SyncResult,
} from '@/types/broker';

interface BrokerUserInfo {
  userName?: string;
  email?: string;
  connectedAt?: string;
}

interface KiteConnectionCardProps {
  brokerStatus?: BrokerStatusResponse | null;
  /** Page-level status fetch still in flight. Skeleton only — no spinner. */
  statusPending?: boolean;
  onHoldingsSynced?: OnHoldingsSynced;
  onConnectionChange?: OnConnectionChange;
}

/**
 * Kite broker connection card
 * @param brokerStatus - Optional: Pre-loaded broker status data (to avoid multiple API calls)
 * @param onHoldingsSynced - Callback when holdings are synced
 * @param onConnectionChange - Callback when connection status changes
 */
const KiteConnectionCard = ({
  brokerStatus = null,
  statusPending = false,
  onHoldingsSynced,
  onConnectionChange,
}: KiteConnectionCardProps) => {
  const brokerId: BrokerId = 'kite';
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [userInfo, setUserInfo] = useState<BrokerUserInfo | null>(null);
  const [hasNotifiedConnection, setHasNotifiedConnection] = useState(false);
  const [requiresReconnection, setRequiresReconnection] = useState(false);
  const isConnectingRef = useRef(false);
  const connectionStatusRef = useRef<ConnectionStatus>('disconnected');

  // Get broker configuration
  const brokerConfig = getBrokerConfig(brokerId);

  // Define updateStatusFromData before useEffect that uses it
  const updateStatusFromData = (status: BrokerStatusResponse, shouldNotify = false) => {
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
    const newStatus: ConnectionStatus = isConnected ? 'connected' : 'disconnected';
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync prop → local status (pre-existing; conversion keep)
      updateStatusFromData(brokerStatus, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brokerStatus]);

  // Early return after all hooks are called
  if (!brokerConfig) {
    console.error(`Invalid broker ID: ${brokerId}`);
    return null;
  }

  if (statusPending) {
    return (
      <div className="rounded-cp-md border border-cp-border bg-cp-card p-6" role="status">
        <p className="sr-only">Loading Kite connection</p>
        <div aria-hidden="true" className="animate-pulse">
          <div className="mb-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-cp bg-cp-canvas" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-24 rounded bg-cp-canvas" />
              <div className="h-3 w-36 rounded bg-cp-canvas" />
            </div>
          </div>
          <div className="mb-4 h-20 rounded-cp bg-cp-canvas" />
          <div className="mb-4 h-12 rounded-cp bg-cp-canvas" />
          <div className="space-y-2">
            <div className="h-10 rounded-cp bg-cp-canvas" />
            <div className="h-10 rounded-cp bg-cp-canvas" />
          </div>
        </div>
      </div>
    );
  }

  const checkConnectionStatus = async () => {
    try {
      setIsLoading(true);
      const status = await brokerService.getBrokerStatus();
      if (status) {
        updateStatusFromData(status, true); // Notify on independent fetch
      }
    } catch (error: unknown) {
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
      // Type-forced: questrade/wealthsimple cases removed (D2/P0); methods never existed on brokerService
      let authData;
      switch (brokerId) {
        case 'kite':
          authData = await brokerService.initiateKiteAuth();
          break;
        default: {
          const _exhaustive: never = brokerId;
          throw new Error(`Broker ${_exhaustive} not yet implemented`);
        }
      }

      if (authData?.authUrl) {
        // Redirect to broker OAuth page
        // Component will unmount on redirect, so no need to reset flag
        window.location.href = authData.authUrl;
      } else {
        throw new Error('No authentication URL received');
      }
    } catch (error: unknown) {
      console.error(`Failed to initiate ${brokerConfig.name} auth:`, error);
      setError(getErrorMessage(error, ''));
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
      // Type-forced: questrade/wealthsimple cases removed (D2/P0)
      let syncData;
      switch (brokerId) {
        case 'kite':
          syncData = await brokerService.syncKiteHoldings();
          break;
        default: {
          const _exhaustive: never = brokerId;
          throw new Error(`Sync not implemented for ${_exhaustive}`);
        }
      }

      if (syncData?.success) {
        setLastSync(new Date().toISOString());

        // Calculate holdings count
        const holdingsCount = syncData.holdings ? (Array.isArray(syncData.holdings) ? syncData.holdings.length : syncData.holdingsSynced || 0) : 0;

        // Create syncResult object
        const syncResult: SyncResult = {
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
    } catch (error: unknown) {
      console.error(`Failed to sync ${brokerConfig.name} holdings:`, error);

      // Check if error indicates reconnection is required
      if (isApiError(error) && error.details?.requiresReconnection) {
        setRequiresReconnection(true);
        setError(error.message || 'Access token expired. Please reconnect your account.');
      } else {
        setError(getErrorMessage(error, ''));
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
      // Type-forced: questrade/wealthsimple cases removed (D2/P0)
      switch (brokerId) {
        case 'kite':
          await brokerService.disconnectKite();
          break;
        default: {
          const _exhaustive: never = brokerId;
          throw new Error(`Disconnect not implemented for ${_exhaustive}`);
        }
      }

      connectionStatusRef.current = 'disconnected';
      setConnectionStatus('disconnected');
      setLastSync(null);
      setUserInfo(null);
      onConnectionChange?.(false, brokerId);
      setError(null);
    } catch (error: unknown) {
      console.error(`Failed to disconnect ${brokerConfig.name}:`, error);
      setError(getErrorMessage(error, ''));
    } finally {
      setIsLoading(false);
    }
  };

  const primaryButtonClass = `w-full ${brokerConfig.colors.primary} ${brokerConfig.colors.primaryHover} disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 px-4 rounded-cp transition-opacity duration-200 flex items-center justify-center gap-2`;
  const secondaryButtonClass = 'w-full px-4 py-2.5 border border-cp-border text-cp-text font-medium rounded-cp hover:bg-cp-canvas transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2';
  const dangerButtonClass = 'w-full px-4 py-2.5 border border-cp-border text-cp-loss font-medium rounded-cp hover:bg-cp-canvas transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2';

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <BrokerCardHeader brokerConfig={brokerConfig} logoSizeClass="w-12 h-12">
        <StatusPill status={connectionStatus} connectedLabel="Connected to Kite" />
      </BrokerCardHeader>

      {error && <ErrorNote error={error} shrinkIcon />}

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

export default KiteConnectionCard;
