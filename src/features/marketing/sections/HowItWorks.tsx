import type { LandingChromeProps } from '@/features/marketing/sections/types';
import {
  steps,
} from '@/features/marketing/landingContent';

export function HowItWorks({
  p,
}: LandingChromeProps) {
  return (
      <section id="how-it-works" style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <h2
          style={{
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            marginBottom: 40,
            textAlign: 'center',
          }}
        >
          How it works
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
          {steps.map((s) => (
            <div
              key={s.n}
              style={{
                flex: '1 1 260px',
                minWidth: 240,
                borderTop: `2px solid ${p.border}`,
                paddingTop: 20,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: p.accent,
                  letterSpacing: '0.08em',
                  marginBottom: 12,
                }}
              >
                {s.n}
              </div>
              <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 10, letterSpacing: '-0.01em' }}>
                {s.title}
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.6, color: p.textSecondary }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </section>
  );
}
