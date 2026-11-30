import { createContext, useContext, type SetStateAction } from 'react';
import { getPalette, type Palette, type ThemeName } from '@/design/tokens';
import { getAppliedTheme } from '@/design/theme';

export interface ThemeContextValue {
  theme: ThemeName;
  /** True once the user has picked a theme (persisted); false while following the OS. */
  isExplicit: boolean;
  setTheme: (next: SetStateAction<ThemeName>) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Shared light/dark theme. Outside a ThemeProvider (isolated tests, DEV previews)
 * it reads the theme already on <html> and setters are no-ops.
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context) return context;
  return {
    theme: getAppliedTheme(),
    isExplicit: false,
    setTheme: () => {},
    toggleTheme: () => {},
  };
}

/** Palette object for components that still style with inline colours. */
export function usePalette(): Palette {
  return getPalette(useTheme().theme);
}
