import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { getSystemTheme, type ThemeName } from '@/design/tokens';

/**
 * Theme seeded from system preference, with live matchMedia listener.
 * Landing may still call setTheme for its manual toggle.
 */
export function useSystemTheme(): [ThemeName, Dispatch<SetStateAction<ThemeName>>] {
  const [theme, setTheme] = useState<ThemeName>(getSystemTheme);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return [theme, setTheme];
}
