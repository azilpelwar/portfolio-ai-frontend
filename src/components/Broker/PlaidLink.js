import React, { useCallback, useEffect, useState, useRef } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { Loader2, Building2 } from 'lucide-react';
import { brokerService } from '../../services/broker';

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
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-sm text-gray-600">Initializing Plaid connection...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-700">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-3 text-sm text-red-600 hover:text-red-800 font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <Building2 className="w-12 h-12 text-blue-500" />
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Connect Your Broker</h3>
        <p className="text-sm text-gray-600 mt-2">
          Click the button below to connect your US/Canadian investment account
        </p>
      </div>
      <button
        onClick={() => open()}
        disabled={!ready}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2.5 px-6 rounded-lg transition-all duration-200 flex items-center space-x-2"
      >
        <Building2 className="w-4 h-4" />
        <span>Connect Account</span>
      </button>
    </div>
  );
};

export default PlaidLink;

