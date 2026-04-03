import React, { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import { getApiUrl, getAuthToken } from '../../config/api';

/**
 * Gmail OAuth Callback Handler
 * 
 * This component handles the OAuth callback from Google.
 * It should be opened in a popup window and will:
 * 1. Extract code and state from URL
 * 2. Call backend to complete OAuth flow
 * 3. Close popup and notify parent window
 */
const GmailOAuthCallback = () => {
  const hasProcessedRef = useRef(false);

  useEffect(() => {
    if (hasProcessedRef.current) return;
    hasProcessedRef.current = true;
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      // Extract parameters from URL
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const error = urlParams.get('error');

      console.log('Gmail OAuth callback:', { code: !!code, state, error });

      // Check for OAuth error
      if (error) {
        console.error('OAuth error:', error);
        notifyParent({ success: false, error: `OAuth error: ${error}` });
        return;
      }

      // Validate required parameters
      if (!code || !state) {
        console.error('Missing code or state');
        notifyParent({ success: false, error: 'Missing OAuth parameters' });
        return;
      }

      // Call backend to complete OAuth
      try {
        const token = await getAuthToken();
        const response = await fetch(
          `${getApiUrl('/gmail/callback')}?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || errorData.error || 'Failed to complete Gmail connection');
        }

        const result = await response.json();
        
        if (result.success) {
          notifyParent({ success: true, email: result.email });
        } else {
          notifyParent({ success: false, error: result.message || 'Connection failed' });
        }
      } catch (apiError) {
        console.error('Backend API error:', apiError);
        notifyParent({ success: false, error: apiError.message || 'Failed to connect Gmail' });
      }

    } catch (error) {
      console.error('Callback error:', error);
      notifyParent({ success: false, error: error.message || 'Unknown error' });
    }
  };


  const notifyParent = (data) => {
    // Post message to parent window
    if (window.opener) {
      window.opener.postMessage(
        { type: 'GMAIL_OAUTH_CALLBACK', ...data },
        window.location.origin
      );
    }
    
    // Close popup after a short delay
    setTimeout(() => {
      window.close();
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg border-2 border-blue-200 p-8 text-center">
          <div className="flex justify-center mb-6">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          </div>
          
          <h1 className="text-2xl font-bold text-neutral-900 mb-4">
            Completing Gmail Connection...
          </h1>
          
          <p className="text-neutral-600">
            Please wait while we connect your Gmail account.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GmailOAuthCallback;

