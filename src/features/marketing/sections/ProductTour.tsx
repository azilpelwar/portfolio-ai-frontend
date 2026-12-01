import { useEffect, useRef, useState } from 'react';
import type { LandingChromeProps } from '@/features/marketing/sections/types';
import { withAlpha } from '@/design/tokens';

const LOOP_SRC = '/media/capitalpulse-loop.mp4';
const TOUR_SRC = '/media/capitalpulse-tour.mp4';
const CAPTIONS_SRC = '/media/capitalpulse-tour.en.vtt';
const POSTER_SRC = '/media/capitalpulse-tour-poster.jpg';

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * Landing "Product tour": a silent ~30s loop of real app screens plays inline;
 * "Watch the full tour" (or clicking the loop itself) swaps the same player to the
 * narrated ~90s tour with controls and captions.
 */
export function ProductTour({ p, btnPrimary }: LandingChromeProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [mode, setMode] = useState<'loop' | 'tour'>('loop');
  const [reducedMotion] = useState(prefersReducedMotion);
  const [overlayHover, setOverlayHover] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || mode !== 'tour') return;
    video.muted = false;
    video.currentTime = 0;
    // play() can reject if the browser blocks audio; the controls stay usable.
    void video.play()?.catch(() => {});
  }, [mode]);

  const isTour = mode === 'tour';

  return (
    <section
      id="product-tour"
      aria-labelledby="product-tour-title"
      style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 24,
          flexWrap: 'wrap',
          marginBottom: 24,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: p.textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            Product tour
          </div>
          <h2
            id="product-tour-title"
            style={{ fontSize: 30, fontWeight: 500, letterSpacing: '-0.01em', margin: 0 }}
          >
            See CapitalPulse in under 90 seconds
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: p.textSecondary, marginTop: 10, maxWidth: 560 }}>
            Recorded from the live app with a real portfolio: multi-currency totals, the net-worth
            chart, holdings, read-only broker connections, and the AI assistant.
          </p>
        </div>
        {!isTour && (
          <button type="button" onClick={() => setMode('tour')} style={btnPrimary}>
            ▶&nbsp; Watch the full tour
          </button>
        )}
      </div>

      <div
        style={{
          background: p.card,
          border: `1px solid ${p.border}`,
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: `0 30px 80px -40px ${withAlpha(p.textPrimary, 0.35)}`,
          aspectRatio: '16 / 9',
          position: 'relative',
        }}
      >
        <video
          key={mode}
          ref={videoRef}
          data-testid="product-tour-video"
          src={isTour ? TOUR_SRC : LOOP_SRC}
          poster={POSTER_SRC}
          muted={!isTour}
          loop={!isTour}
          autoPlay={!isTour && !reducedMotion}
          controls={isTour || reducedMotion}
          playsInline
          preload={isTour ? 'auto' : 'metadata'}
          aria-label={
            isTour
              ? 'CapitalPulse product tour with narration'
              : 'Silent preview of CapitalPulse: overview, currency switch, net-worth chart, holdings and AI chat'
          }
          style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', background: p.canvas }}
        >
          {isTour && <track kind="captions" src={CAPTIONS_SRC} srcLang="en" label="English" />}
        </video>
        {!isTour && (
          <button
            type="button"
            data-testid="product-tour-overlay"
            aria-label="Play the tour with sound"
            onClick={() => setMode('tour')}
            onMouseEnter={() => setOverlayHover(true)}
            onMouseLeave={() => setOverlayHover(false)}
            onFocus={() => setOverlayHover(true)}
            onBlur={() => setOverlayHover(false)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              padding: 0,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: overlayHover ? withAlpha(p.textPrimary, 0.08) : 'transparent',
              transition: 'background 160ms ease',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: withAlpha(p.textPrimary, overlayHover ? 0.78 : 0.6),
                color: p.card,
                fontSize: 26,
                paddingLeft: 4,
                boxShadow: `0 10px 30px -10px ${withAlpha(p.textPrimary, 0.5)}`,
                transform: overlayHover ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform 160ms ease, background 160ms ease',
              }}
            >
              ▶
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
