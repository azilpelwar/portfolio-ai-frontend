import { useTheme } from '@/contexts/useTheme';
import { AppIcon } from '@/design/Icons';

interface ThemeToggleProps {
  /**
   * `icon` (default): compact sun/moon button for the app header.
   * `switch`: the landing page's 44×24 track with a sliding knob.
   */
  variant?: 'icon' | 'switch';
  className?: string;
}

/** Light/dark toggle wired to the shared ThemeProvider (persists the choice). */
export function ThemeToggle({ variant = 'icon', className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  if (variant === 'switch') {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label="Dark theme"
        title={label}
        onClick={toggleTheme}
        className={className}
        style={{
          width: 44,
          height: 24,
          borderRadius: 12,
          border: '1px solid var(--cp-border)',
          background: 'var(--cp-card)',
          position: 'relative',
          cursor: 'pointer',
          padding: 0,
          flexShrink: 0,
        }}
      >
        <span
          aria-hidden
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: 'var(--cp-text-muted)',
            position: 'absolute',
            top: 3,
            left: isDark ? 23 : 3,
            transition: 'left 0.25s ease',
          }}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-cp border border-cp-border bg-transparent text-cp-muted transition-colors duration-200 hover:bg-cp-canvas hover:text-cp-text ${className}`}
    >
      <AppIcon name={isDark ? 'sun' : 'moon'} size={18} color="currentColor" />
    </button>
  );
}
