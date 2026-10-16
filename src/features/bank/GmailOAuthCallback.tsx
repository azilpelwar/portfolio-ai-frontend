import { useEffect, useRef } from 'react';
import { bankService } from '@/services/bank';
import { AppIcon } from '@/design/Icons';
import { getErrorMessage } from '@/lib/api/errors';
import type { GmailOAuthMessage } from '@/types/bank';

/**
 * Gmail OAuth Callback Handler
 *
 * This component handles the OAuth callback from Google.
 * It should be opened in a popup window and will:
 * 1. Extract code and state from URL
 * 2. Call backend to complete OAuth flow
 * 3. Close popup and notify parent window
 */
interface NotifyParentPayload {
  success: boolean;
  email?: string;
  error?: string;
}

const GmailOAuthCallback = () => {
  const hasProcessedRef = useRef(false);

  useEffect(() => {
    if (hasProcessedRef.current) return;
    hasProcessedRef.current = true;
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const error = urlParams.get('error');

      if (error) {
        console.error('OAuth error:', error);
        notifyParent({ success: false, error: `OAuth error: ${error}` });
        return;
      }

      if (!code || !state) {
        console.error('Missing code or state');
        notifyParent({ success: false, error: 'Missing OAuth parameters' });
        return;
      }

      try {
        const result = await bankService.completeGmailOAuth(code, state);

        if (result.success) {
          notifyParent({
            success: true,
            email: typeof result.email === 'string' ? result.email : undefined,
          });
        } else {
          notifyParent({
            success: false,
            error:
              (typeof result.message === 'string' && result.message) ||
              'Connection failed',
          });
        }
      } catch (apiError: unknown) {
        console.error('Backend API error:', apiError);
        notifyParent({
          success: false,
          error: getErrorMessage(apiError, 'Failed to connect Gmail'),
        });
      }
    } catch (error: unknown) {
      console.error('Callback error:', error);
      notifyParent({ success: false, error: getErrorMessage(error, 'Unknown error') });
    }
  };

  const notifyParent = (data: NotifyParentPayload) => {
    if (window.opener) {
      const message: GmailOAuthMessage = { type: 'GMAIL_OAUTH_CALLBACK', ...data };
      window.opener.postMessage(message, window.location.origin);
    }

    setTimeout(() => {
      window.close();
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-cp-canvas flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <AppIcon name="spinner" size={40} className="text-cp-accent animate-spin" />
        </div>

        <h1 className="text-2xl font-medium text-cp-text mb-3 tracking-tight">
          Completing Gmail Connection...
        </h1>

        <p className="text-cp-muted text-[15px]">
          Please wait while we connect your Gmail account.
        </p>
      </div>
    </div>
  );
};

export default GmailOAuthCallback;
