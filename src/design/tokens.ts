export interface Palette {
  canvas: string;
  card: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  gain: string;
  loss: string;
}

export type ThemeName = 'light' | 'dark';

export const lightPalette: Palette = {
  canvas: '#f7f8fa',
  card: '#ffffff',
  border: '#e2e4e9',
  textPrimary: '#14161a',
  textSecondary: '#5c6270',
  accent: '#2563eb',
  gain: '#059669',
  loss: '#dc2626',
};

export const darkPalette: Palette = {
  canvas: '#0f1115',
  card: '#181b21',
  border: '#2a2e37',
  textPrimary: '#edeef0',
  textSecondary: '#9a9fa8',
  accent: '#2563eb',
  gain: '#10b981',
  loss: '#ef4444',
};

/** OS light/dark preference. For the active app theme use `useTheme()` instead. */
export function getSystemTheme(): ThemeName {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function getPalette(theme: ThemeName): Palette {
  return theme === 'dark' ? darkPalette : lightPalette;
}

/** Tint a hex color for icon wells, washes, and soft borders. */
export function withAlpha(hex: string | null | undefined, alpha: number): string {
  const raw = String(hex || '').replace('#', '');
  if (raw.length !== 6) return hex ?? '';
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
