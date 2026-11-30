import type { ReactNode } from 'react';
import { ClerkProvider } from '@clerk/clerk-react';
import { usePalette } from '@/contexts/useTheme';
import { getClerkThemeVariables } from '@/design/clerkAppearance';

interface ThemedClerkProviderProps {
  publishableKey: string;
  children: ReactNode;
}

/** ClerkProvider whose appearance follows the shared light/dark theme. */
export function ThemedClerkProvider({ publishableKey, children }: ThemedClerkProviderProps) {
  const palette = usePalette();
  return (
    <ClerkProvider publishableKey={publishableKey} appearance={getClerkThemeVariables(palette)}>
      {children}
    </ClerkProvider>
  );
}
