import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from '@/App';
import { env } from '@/config/env';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ThemedClerkProvider } from '@/design/ThemedClerkProvider';

const clerkPubKey = env.clerkPublishableKey;

if (!clerkPubKey) {
  throw new Error('Missing REACT_APP_CLERK_PUBLISHABLE_KEY');
}

const root = createRoot(document.getElementById('root')!);

async function boot(): Promise<void> {
  // DEV-only path so chat UI screenshots and mock streams work without Clerk.
  // Production builds drop this branch.
  if (import.meta.env.DEV && window.location.pathname.startsWith('/dev/chat')) {
    const { DevChatPreview } = await import('@/features/chat/DevChatPreview');
    root.render(
      <StrictMode>
        <ThemeProvider>
          <DevChatPreview />
        </ThemeProvider>
      </StrictMode>,
    );
    return;
  }

  if (import.meta.env.DEV && window.location.pathname.startsWith('/dev/settings')) {
    const { DevSettingsPreview } = await import('@/features/settings/DevSettingsPreview');
    root.render(
      <StrictMode>
        <ThemeProvider>
          <DevSettingsPreview />
        </ThemeProvider>
      </StrictMode>,
    );
    return;
  }

  root.render(
    <StrictMode>
      <ThemeProvider>
        <ThemedClerkProvider publishableKey={clerkPubKey}>
          <App />
        </ThemedClerkProvider>
      </ThemeProvider>
    </StrictMode>,
  );
}

void boot();
