import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { bankService } from '../../services/bank';

// Shared promise to prevent duplicate calls in React Strict Mode
// All component instances will share the same initial status check
let sharedStatusCheckPromise = null;

const GmailConnectionCard = ({ onConnectionChange, initialStatus = null }) => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [disconnecting, setDisconnecting] = useState(false);

  useEffect(() => {
    // If initial status provided, use it
    if (initialStatus) {
      setStatus(initialStatus);
      const isActuallyConnected = initialStatus.connected === true && initialStatus.isActive === true;
      if (onConnectionChange) onConnectionChange(isActuallyConnected);
      setLoading(false);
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
  }, [initialStatus, onConnectionChange]); // Include initialStatus in deps

  const checkStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bankService.getGmailStatus();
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
      const { authUrl } = await bankService.getGmailAuthUrl();
      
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
      const messageHandler = (event) => {
        // Verify origin for security
        if (event.origin !== window.location.origin) {
          return;
        }

        if (event.data && event.data.type === 'GMAIL_OAUTH_CALLBACK') {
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
      const checkPopup = setInterval(() => {
        if (popup.closed) {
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

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  // Check both connected flag and isActive status
  const isConnected = status?.connected === true && status?.isActive === true;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-start justify-between">
        {/* Left side - Icon and status */}
        <div className="flex items-start space-x-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            isConnected ? 'bg-green-100' : 'bg-gray-100'
          }`}>
            <Mail className={`w-6 h-6 ${isConnected ? 'text-green-600' : 'text-gray-400'}`} />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Gmail Connection
            </h3>
            
            {isConnected ? (
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-600">Connected: {status.email}</span>
                </div>
                {status.lastSync && (
                  <p className="text-xs text-gray-500">
                    Last synced: {new Date(status.lastSync).toLocaleString()}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <XCircle className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Not connected</span>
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
              className="px-4 py-2 text-sm font-medium text-red-600 border border-red-300 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {disconnecting ? 'Disconnecting...' : 'Disconnect'}
            </button>
          ) : (
            <button
              onClick={handleConnect}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Connect Gmail
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-red-800">{error}</p>
            <button
              onClick={checkStatus}
              className="text-xs text-red-600 hover:text-red-800 mt-1 font-medium"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Help text */}
      {!isConnected && !error && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            Connect your Gmail to automatically sync bank transaction emails and track your cash balances.
          </p>
        </div>
      )}
    </div>
  );
};

export default GmailConnectionCard;

