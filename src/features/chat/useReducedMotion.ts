/**
 * Whether the user prefers reduced motion.
 * Missing / undefined `matchMedia` (jsdom) → false (motion-safe defaults).
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  if (typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
