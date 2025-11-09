import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { brokerService } from '../../services/broker';
import { useAuth } from '../../contexts/AuthContext';

const OAuthCallback = () => {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState('processing'); // processing, success, error
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [syncingHoldings, setSyncingHoldings] = useState(false);
  const hasProcessedRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Wait for auth to load before processing callback
    if (!authLoading && !hasProcessedRef.current) {
      if (user?.id) {
        hasProcessedRef.current = true;
        handleOAuthCallback();
      } else {
        // User not authenticated, redirect to login
        navigate('/login');
      }
    }
    // Only run when authLoading changes from true to false and user exists
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading]);

  const handleOAuthCallback = async () => {
    try {
      setStatus('processing');
      setMessage('Processing authentication...');

      // Extract parameters from URL
      const urlParams = new URLSearchParams(window.location.search);
      const requestToken = urlParams.get('request_token');
      const error = urlParams.get('error');

      // Debug logging for troubleshooting
      console.log('OAuth callback URL:', window.location.href);
      console.log('URL parameters:', { 
        requestToken, 
        error,
        fullSearch: window.location.search,
        allParams: Object.fromEntries(urlParams.entries())
      });

      // Check for OAuth error first
      if (error) {
        console.error('OAuth error received:', error);
        throw new Error(`OAuth authentication was cancelled or failed: ${error}`);
      }

      // Validate required parameters
      if (!requestToken) {
        console.error('Missing request_token parameter');
        throw new Error('Missing request token from Kite OAuth. Please try connecting again.');
      }

      // Ensure request token is not empty
      const validatedRequestToken = String(requestToken).trim();
      if (!validatedRequestToken) {
        throw new Error('Request token is empty. Please try connecting again.');
      }

      console.log('Validated request token:', validatedRequestToken);
      setMessage('Completing authentication...');

      // Call backend callback endpoint with validated request token
      const result = await brokerService.handleKiteCallback(validatedRequestToken);

      if (result.success) {
        setStatus('success');
        setMessage('Successfully connected to Kite! Syncing your portfolio...');
        console.log('OAuth callback successful:', result);
        
        // Sync holdings from Kite immediately after connection
        try {
          setSyncingHoldings(true);
          console.log('Starting holdings sync...');
          const syncResult = await brokerService.syncKiteHoldings();
          
          if (syncResult.success) {
            console.log('Holdings synced successfully:', syncResult.data);
            const holdingsCount = syncResult.data?.totalHoldings || syncResult.data?.holdings?.length || 0;
            setMessage(`Successfully synced ${holdingsCount} holdings from Kite!`);
          } else {
            console.warn('Holdings sync completed with warnings:', syncResult);
            setMessage('Connected to Kite, but some holdings may not have synced. Check your portfolio.');
          }
        } catch (syncError) {
          console.error('Failed to sync holdings:', syncError);
          // Don't fail the whole flow, just warn the user
          setMessage('Connected to Kite successfully, but holdings sync failed. You can manually sync from your portfolio.');
        } finally {
          setSyncingHoldings(false);
        }
        
        // Redirect to portfolio after 3 seconds (increased to allow for sync)
        setTimeout(() => {
          navigate('/portfolio');
        }, 3000);
      } else {
        console.error('Backend callback failed:', result);
        throw new Error(result.message || 'Failed to complete authentication with Kite');
      }
    } catch (error) {
      console.error('OAuth callback error:', error);
      setStatus('error');
      setError(error.message);
      setMessage('Authentication failed');
    }
  };

  const handleRetry = () => {
    // Clear any error state and try again
    setError(null);
    setStatus('processing');
    hasProcessedRef.current = false;
    handleOAuthCallback();
  };

  const handleGoToPortfolio = () => {
    navigate('/portfolio');
  };

  const handleStartOver = () => {
    // Navigate back to portfolio to start fresh
    navigate('/portfolio');
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />;
      case 'success':
        // Show spinner if still syncing, otherwise checkmark
        return syncingHoldings ? 
          <Loader2 className="w-12 h-12 text-green-500 animate-spin" /> :
          <CheckCircle className="w-12 h-12 text-green-500" />;
      case 'error':
        return <XCircle className="w-12 h-12 text-red-500" />;
      default:
        return <AlertTriangle className="w-12 h-12 text-yellow-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return 'border-blue-200 bg-blue-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-yellow-200 bg-yellow-50';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className={`rounded-lg border-2 ${getStatusColor()} p-8 text-center`}>
          <div className="flex justify-center mb-6">
            {getStatusIcon()}
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {status === 'processing' && 'Processing Authentication'}
            {status === 'success' && 'Authentication Successful'}
            {status === 'error' && 'Authentication Failed'}
          </h1>
          
          <p className="text-gray-600 mb-6">
            {message}
          </p>
          
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded-md">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
          
          {status === 'success' && (
            <div className="mb-6 p-4 bg-green-100 border border-green-300 rounded-md">
              <p className="text-sm text-green-700">
                You will be redirected to your portfolio in a few seconds...
              </p>
            </div>
          )}
          
          <div className="space-y-3">
            {status === 'success' && (
              <button
                onClick={handleGoToPortfolio}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
              >
                Go to Portfolio
              </button>
            )}
            
            {status === 'error' && (
              <div className="space-y-2">
                <button
                  onClick={handleRetry}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                >
                  Try Again
                </button>
                <button
                  onClick={handleStartOver}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                >
                  Start Over
                </button>
                <button
                  onClick={handleGoToPortfolio}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                >
                  Go to Portfolio
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Having trouble? Check your internet connection and try again.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OAuthCallback;
