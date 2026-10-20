/**
 * DEV-only chat shell without Clerk. Used for mock screenshots (`/dev/chat`).
 * Production builds do not import this module.
 */
import { BrowserRouter } from 'react-router-dom';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { ChatPage } from '@/features/chat/ChatPage';

export function DevChatPreview() {
  return (
    <BrowserRouter>
      <CurrencyProvider>
        <ChatPage />
      </CurrencyProvider>
    </BrowserRouter>
  );
}
