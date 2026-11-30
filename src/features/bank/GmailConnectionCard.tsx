import { useState, useEffect } from 'react';
import { bankService } from '@/services/bank';
import { AppIcon } from '@/design/Icons';
import type { GmailOAuthMessage, GmailStatus } from '@/types/bank';

// Shared promise to prevent duplicate calls in React Strict Mode
// All component instances will share the same initial status check
let sharedStatusCheckPromise: Promise<GmailStatus> | null = null;

function isGmailOAuthMessage(data: unknown): data is GmailOAuthMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    'type' in data &&
    (data as { type: unknown }).type === 'GMAIL_OAUTH_CALLBACK' &&
    'success' in data &&
    typeof (data as { success: unknown }).success === 'boolean'
  );
}

interface GmailConnectionCardProps {
  onConnectionChange?: (connected: boolean) => void;
  initialStatus?: GmailStatus | null;
  /** Parent owns the status request. Skip this card's mount fetch. */
  statusManaged?: boolean;
  /** Parent is still loading status. */
  statusPending?: boolean;
}

const GmailConnectionCard = ({
  onConnectionChange,
  initialStatus = null,
  statusManaged = false,
  statusPending = false,
}: GmailConnectionCardProps) => {
  const [status, setStatus] = useState<GmailStatus | null>(initialStatus);
  const [loading, setLoading] = useState(() => !statusManaged && initialStatus == null);
  const [error, setError] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState(false);
  const [prevInitialStatus, setPrevInitialStatus] = useState(initialStatus);

  // When the parent later provides status, adopt it during render (same as prior effect).
  if (initialStatus !== prevInitialStatus) {
    setPrevInitialStatus(initialStatus);
    if (initialStatus) {
      setStatus(initialStatus);
      setLoading(false);
    }
  }

  useEffect(() => {
    if (statusManaged) {
      return;
    }
    if (initialStatus) {
      const isActuallyConnected = initialStatus.connected === true && initialStatus.isActive === true;
      if (onConnectionChange) onConnectionChange(isActuallyConnected);
      return;
    }
    
    // Otherwise fetch status (for standalone usage or refresh scenarios)
    // If a status check is already in progress, wait for it instead of starting a new one
    if (sharedStatusCheckPromise) {
      sharedStatusCheckPromise
      .then(data => {
        setStatus(data);
        // Only report as connected if both connected and isActive are true
        const isActuallyConnected = data.connected === true && data.isActive === true;
        if (onConnectionChange) onConnectionChange(isActuallyConnected);
      })
        .catch(err => {
          setError('Failed to check Gmail connection status');
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
      return;
    }
    
    // Start new status check and share the promise
    sharedStatusCheckPromise = (async () => {
      try {
        const data = await bankService.getGmailStatus();
        // Type-forced: service may return undefined via handleApiError; Promise<GmailStatus> requires a value
        if (!data) {
          throw new Error('Failed to check Gmail connection status');
        }
        return data;
      } catch (err) {
        throw err;
      } finally {
        // Clear the shared promise after a short delay to allow concurrent callers
        setTimeout(() => {
          sharedStatusCheckPromise = null;
        }, 100);
      }
    })();
    
    // Use the shared promise
    sharedStatusCheckPromise
      .then(data => {
        setStatus(data);
        // Only report as connected if both connected and isActive are true
        const isActuallyConnected = data.connected === true && data.isActive === true;
        if (onConnectionChange) onConnectionChange(isActuallyConnected);
      })
      .catch(err => {
        setError('Failed to check Gmail connection status');
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [initialStatus, onConnectionChange, statusManaged]); // Include initialStatus in deps

  const checkStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bankService.getGmailStatus();
      if (!data) {
        throw new Error('Failed to check Gmail connection status');
      }
      setStatus(data);
      // Only report as connected if both connected and isActive are true
      const isActuallyConnected = data.connected === true && data.isActive === true;
      if (onConnectionChange) onConnectionChange(isActuallyConnected);
    } catch (err) {
      setError('Failed to check Gmail connection status');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      setError(null);
      const authResponse = await bankService.getGmailAuthUrl();
      if (!authResponse?.authUrl) {
        throw new Error('Failed to start Gmail connection');
      }
      const { authUrl } = authResponse;
      
      // Open OAuth in popup window
      const width = 600;
      const height = 700;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const popup = window.open(
        authUrl,
        'Gmail OAuth',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      // Listen for message from popup
      const messageHandler = (event: MessageEvent<unknown>) => {
        // Verify origin for security
        if (event.origin !== window.location.origin) {
          return;
        }

        if (isGmailOAuthMessage(event.data)) {
          window.removeEventListener('message', messageHandler);
          
          if (event.data.success) {
            // Refresh status after successful connection
            setTimeout(() => checkStatus(), 500);
          } else {
            setError(event.data.error || 'Failed to connect Gmail');
          }
        }
      };

      window.addEventListener('message', messageHandler);

      // Fallback: Poll for popup close (in case message doesn't work)
      // Type-forced (BUG-11 partial): window.open may return null when blocked;
      // previously `popup.closed` threw every 500 ms. Now stop polling + refresh status.
      const checkPopup = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(checkPopup);
          window.removeEventListener('message', messageHandler);
          // Wait a bit for callback to complete, then refresh status
          setTimeout(() => checkStatus(), 2000);
        }
      }, 500);

    } catch (err) {
      setError('Failed to start Gmail connection');
      console.error(err);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect Gmail? This will stop automatic transaction syncing.')) {
      return;
    }

    try {
      setDisconnecting(true);
      setError(null);
      await bankService.disconnectGmail();
      await checkStatus();
    } catch (err) {
      setError('Failed to disconnect Gmail');
      console.error(err);
    } finally {
      setDisconnecting(false);
    }
  };

  const showLoading = statusManaged ? statusPending : loading;

  if (showLoading) {
    return (
      <div className="bg-cp-card rounded-cp-md border border-cp-border p-6 animate-pulse">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-cp-canvas rounded-cp"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-cp-canvas rounded w-1/3"></div>
            <div className="h-3 bg-cp-canvas rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  // Check both connected flag and isActive status
  const isConnected = status?.connected === true && status?.isActive === true;

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <div className="flex items-start justify-between gap-4">
        {/* Left side - Icon and status */}
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 rounded-cp flex items-center justify-center border border-cp-border ${
            isConnected ? 'bg-cp-canvas' : 'bg-cp-canvas'
          }`}>
            <AppIcon name="mail" size={18} className={isConnected ? 'text-cp-gain' : 'text-cp-muted'} />
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-cp-text mb-1 tracking-tight">
              Gmail Connection
            </h3>
            
            {isConnected ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <AppIcon name="check" size={14} className="text-cp-gain" />
                  <span className="text-sm text-cp-muted">Connected: {status.email}</span>
                </div>
                {status.lastSync && (
                  <p className="text-xs text-cp-muted">
                    Last synced: {new Date(status.lastSync).toLocaleString()}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <AppIcon name="mail" size={14} className="text-cp-muted" />
                <span className="text-sm text-cp-muted">Not connected</span>
              </div>
            )}
          </div>
        </div>

        {/* Right side - Actions */}
        <div>
          {isConnected ? (
            <button
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="px-4 py-2 text-sm font-medium text-cp-loss border border-cp-border rounded-cp hover:bg-cp-canvas disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {disconnecting ? 'Disconnecting...' : 'Disconnect'}
            </button>
          ) : (
            <button
              onClick={handleConnect}
              className="px-4 py-2 text-sm font-medium text-white bg-cp-accent rounded-cp hover:opacity-90 transition-opacity"
            >
              Connect Gmail
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-4 p-3 bg-cp-canvas border border-cp-border rounded-cp flex items-start gap-2">
          <AppIcon name="comment" size={18} className="text-cp-loss flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-cp-loss">{error}</p>
            <button
              onClick={checkStatus}
              className="text-xs text-cp-accent hover:opacity-80 mt-1 font-medium"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Help text */}
      {!isConnected && !error && (
        <div className="mt-4 p-3 bg-cp-canvas border border-cp-border rounded-cp">
          <p className="text-sm text-cp-muted">
            Connect your Gmail to automatically sync bank transaction emails and track your cash balances.
          </p>
        </div>
      )}
    </div>
  );
};

export default GmailConnectionCard;
