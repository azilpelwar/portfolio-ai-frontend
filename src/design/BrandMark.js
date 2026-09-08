import React from 'react';
import { LiaChartLineSolid } from 'react-icons/lia';

export function BrandMark({ accent, size = 32, iconSize, radius }) {
  const markSize = size;
  const pulseSize = iconSize ?? Math.round(size * 0.56);
  const markRadius = radius ?? Math.max(6, Math.round(size * 0.25));

  return (
    <div
      style={{
        width: markSize,
        height: markSize,
        borderRadius: markRadius,
        background: accent,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <LiaChartLineSolid size={pulseSize} color="white" aria-hidden />
    </div>
  );
}
