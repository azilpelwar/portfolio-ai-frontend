import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type SetStateAction } from 'react';
import type { ThemeName } from '@/design/tokens';
import {
  applyThemeToDocument,
  readStoredTheme,
  resolveInitialTheme,
  subscribeToSystemTheme,
  writeStoredTheme,
} from '@/design/theme';
import { ThemeContext, type ThemeContextValue } from '@/contexts/useTheme';

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * One theme source for landing, auth and the app shell.
 * Default = OS preference (live). A toggle stores an explicit choice in localStorage.
 * index.html sets <html data-theme> before first paint; this keeps it in sync.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeName>(() => {
    const initial = resolveInitialTheme();
    applyThemeToDocument(initial);
    return initial;
  });
  const [isExplicit, setIsExplicit] = useState<boolean>(() => readStoredTheme() !== null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (isExplicit) return undefined;
    return subscribeToSystemTheme((next) => {
      themeRef.current = next;
      applyThemeToDocument(next);
      setThemeState(next);
    });
  }, [isExplicit]);

  const setTheme = useCallback((next: SetStateAction<ThemeName>) => {
    const resolved = typeof next === 'function' ? next(themeRef.current) : next;
    themeRef.current = resolved;
    // Apply before React re-renders so children reading CSS vars see the new values.
    applyThemeToDocument(resolved);
    writeStoredTheme(resolved);
    setThemeState(resolved);
    setIsExplicit(true);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, isExplicit, setTheme, toggleTheme }),
    [theme, isExplicit, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
