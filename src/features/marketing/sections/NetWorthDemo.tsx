import type { LandingChromeProps } from '@/features/marketing/sections/types';
import {
  breakdown,
} from '@/features/marketing/landingContent';

export function NetWorthDemo({
  p,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <div
          style={{
            background: p.card,
            border: `1px solid ${p.border}`,
            borderRadius: 12,
            padding: 'clamp(28px, 5vw, 48px)',
            maxWidth: 640,
            margin: '0 auto',
          }}
        >
          <div style={{ fontSize: 13, color: p.textSecondary, marginBottom: 8 }}>Total net worth · CAD</div>
          <div style={{ fontSize: 'clamp(40px, 8vw, 56px)', fontWeight: 500, letterSpacing: '-0.02em', marginBottom: 6 }}>
            C$482,310
          </div>
          <div style={{ fontSize: 14, color: p.gain, fontWeight: 500, marginBottom: 24 }}>
            +C$6,140 (1.3%) this month
          </div>
          <svg
            width="100%"
            height="72"
            viewBox="0 0 560 72"
            preserveAspectRatio="none"
            style={{ display: 'block', marginBottom: 28 }}
            aria-hidden="true"
          >
            <polyline
              points="0,58 60,50 120,54 180,36 240,42 300,20 360,26 420,12 480,18 560,4"
              fill="none"
              stroke={p.gain}
              strokeWidth="2.2"
            />
          </svg>
          <div style={{ height: 1, background: p.border, marginBottom: 24 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {breakdown.map((row) => (
              <div
                key={row.code}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 7,
                      background: p.canvas,
                      border: `1px solid ${p.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 500,
                      color: p.textSecondary,
                    }}
                  >
                    {row.code}
                  </div>
                  <span style={{ fontSize: 14, color: p.textSecondary }}>{row.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{row.amount}</span>
                  <span style={{ fontSize: 13, color: p.textSecondary, width: 36, textAlign: 'right' }}>
                    {row.pct}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
  );
}
