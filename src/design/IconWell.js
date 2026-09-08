import React from 'react';
import { withAlpha } from './tokens';

/**
 * Accent-harmonized icon well — feature icons share one tint family.
 * tone: 'accent' | 'muted' | 'success'
 */
export function IconWell({
  children,
  palette,
  tone = 'accent',
  size = 36,
  radius = 9,
  style = {},
}) {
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
