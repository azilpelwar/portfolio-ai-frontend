import type { CSSProperties, ReactNode } from 'react';
import { withAlpha, type Palette } from '@/design/tokens';

/**
 * Accent-harmonized icon well — feature icons share one tint family.
 * tone: 'accent' | 'muted' | 'success'
 */
interface IconWellProps {
  children?: ReactNode;
  palette: Palette;
  tone?: 'accent' | 'muted' | 'success';
  size?: number;
  radius?: number;
  style?: CSSProperties;
}

export function IconWell({
  children,
  palette,
  tone = 'accent',
  size = 36,
  radius = 9,
  style = {},
}: IconWellProps) {
  const p = palette;
  let background = 'transparent';
  let border = `1px solid ${p.border}`;

  if (tone === 'accent') {
    background = withAlpha(p.accent, 0.1);
    border = `1px solid ${withAlpha(p.accent, 0.22)}`;
  } else if (tone === 'success') {
    background = withAlpha(p.gain, 0.1);
    border = `1px solid ${withAlpha(p.gain, 0.22)}`;
  } else if (tone === 'muted') {
    background = p.canvas;
    border = `1px solid ${p.border}`;
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background,
        border,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
