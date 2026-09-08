import React, { useCallback, useEffect, useState, useRef } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { brokerService } from '../../services/broker';
import { AppIcon } from '../../design/Icons';

/**
 * PlaidLink Component - Handles Plaid Link modal flow
 * @param {function} onSuccess - Callback when Plaid connection succeeds
 * @param {function} onExit - Callback when user exits Plaid Link
 */
const PlaidLink = ({ onSuccess, onExit }) => {
  const [linkToken, setLinkToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const hasLoadedRef = useRef(false);
  const isLoadingRef = useRef(false);

  // Fetch link token on component mount
  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      
      const fetchLinkToken = async () => {
        // Prevent multiple simultaneous calls
        if (isLoadingRef.current) {
          return;
        }

        isLoadingRef.current = true;
        try {
          setIsLoading(true);
          setError(null);
          const response = await brokerService.createPlaidLinkToken();
          
          if (response.link_token) {
            setLinkToken(response.link_token);
          } else {
            throw new Error('No link token received');
          }
        } catch (err) {
          console.error('Failed to create Plaid link token:', err);
          setError(err.message || 'Failed to initialize Plaid connection');
        } finally {
          setIsLoading(false);
          isLoadingRef.current = false;
        }
      };

      fetchLinkToken();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle successful Plaid Link connection
  const onPlaidSuccess = useCallback(async (publicToken, metadata) => {
    try {
      // Exchange public token for access token
      const response = await brokerService.exchangePlaidPublicToken(publicToken);
      
      if (response.success) {
        onSuccess?.(response, metadata);
      } else {
        throw new Error(response.message || 'Failed to exchange token');
      }
    } catch (err) {
      console.error('Failed to exchange Plaid token:', err);
      setError(err.message || 'Failed to connect account');
    }
  }, [onSuccess]);

  // Handle Plaid Link exit
  const onPlaidExit = useCallback((err, metadata) => {
    onExit?.(err, metadata);
  }, [onExit]);

  // Initialize Plaid Link
  const config = {
    token: linkToken,
    onSuccess: onPlaidSuccess,
    onExit: onPlaidExit,
  };

  const { open, ready } = usePlaidLink(config);

  // Auto-open Plaid Link when ready
  useEffect(() => {
    if (ready && linkToken) {
      open();
    }
  }, [ready, linkToken, open]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <AppIcon name="spinner" size={28} className="text-cp-accent animate-spin" />
        <p className="text-sm text-cp-muted">Initializing Plaid connection...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-cp-canvas border border-cp-border rounded-cp">
        <p className="text-sm text-cp-loss">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-3 text-sm text-cp-accent hover:opacity-80 font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <AppIcon name="bank" size={40} className="text-cp-muted" />
      <div className="text-center">
        <h3 className="text-lg font-medium text-cp-text tracking-tight">Connect Your Broker</h3>
        <p className="text-sm text-cp-muted mt-2">
          Click the button below to connect your US/Canadian investment account
        </p>
      </div>
      <button
        onClick={() => open()}
        disabled={!ready}
        className="bg-cp-accent hover:opacity-90 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-cp transition-opacity duration-200 flex items-center gap-2"
      >
        <AppIcon name="bank" size={16} />
        <span>Connect Account</span>
      </button>
    </div>
  );
};

export default PlaidLink;
