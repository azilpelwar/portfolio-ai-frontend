import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { useTheme } from '@/contexts/useTheme';
import { THEME_STORAGE_KEY } from '@/design/theme';

type Listener = (event: MediaQueryListEvent) => void;

function mockSystemTheme(initialDark: boolean) {
  const listeners = new Set<Listener>();
  const mq = {
    matches: initialDark,
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener: (_: string, cb: Listener) => listeners.add(cb),
    removeEventListener: (_: string, cb: Listener) => listeners.delete(cb),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn(() => mq),
  });
  return {
    change(dark: boolean) {
      mq.matches = dark;
      listeners.forEach((cb) => cb({ matches: dark } as MediaQueryListEvent));
    },
  };
}

function Probe() {
  const { theme, isExplicit, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="explicit">{String(isExplicit)}</span>
      <button type="button" onClick={toggleTheme}>
        toggle
      </button>
    </div>
  );
}

function renderProvider() {
  return render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to the system preference and applies it to <html>', () => {
    mockSystemTheme(true);
    renderProvider();
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(screen.getByTestId('explicit')).toHaveTextContent('false');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('follows live system changes until the user picks a theme', () => {
    const system = mockSystemTheme(false);
    renderProvider();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    act(() => system.change(true));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('a stored choice wins over the system preference', () => {
    mockSystemTheme(true);
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    renderProvider();
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(screen.getByTestId('explicit')).toHaveTextContent('true');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('toggling sets the attribute, persists, and stops following the system', () => {
    const system = mockSystemTheme(false);
    renderProvider();
    act(() => screen.getByRole('button', { name: 'toggle' }).click());
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    act(() => system.change(false));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('ignores invalid stored values', () => {
    mockSystemTheme(false);
    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
    renderProvider();
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(screen.getByTestId('explicit')).toHaveTextContent('false');
  });

  it('still toggles when localStorage throws', () => {
    mockSystemTheme(false);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderProvider();
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    act(() => screen.getByRole('button', { name: 'toggle' }).click());
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('fires cp-themechange after <html> is updated', () => {
    mockSystemTheme(false);
    renderProvider();
    const seen: string[] = [];
    const onChange = () => seen.push(document.documentElement.getAttribute('data-theme') ?? '');
    window.addEventListener('cp-themechange', onChange);
    act(() => screen.getByRole('button', { name: 'toggle' }).click());
    window.removeEventListener('cp-themechange', onChange);
    expect(seen).toEqual(['dark']);
  });
});
