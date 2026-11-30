import type { Dispatch, SetStateAction } from 'react';
import type { ThemeName } from '@/design/tokens';
import { useTheme } from '@/contexts/useTheme';

/**
 * @deprecated Use `useTheme()` from `@/contexts/useTheme`.
 * Kept as a thin alias so existing callers (auth pages, chat) share the one
 * ThemeProvider source of truth instead of reading the OS preference directly.
 */
export function useSystemTheme(): [ThemeName, Dispatch<SetStateAction<ThemeName>>] {
  const { theme, setTheme } = useTheme();
  return [theme, setTheme];
}
