import type { LandingChromeProps } from '@/features/marketing/sections/types';
import {
  roadmap,
} from '@/features/marketing/landingContent';

export function Roadmap({
  p,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <h2
          style={{
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            marginBottom: 14,
            textAlign: 'center',
          }}
        >
          Where it's going
        </h2>
        <p
          style={{
            fontSize: 15,
            lineHeight: 1.6,
            color: p.textSecondary,
            textAlign: 'center',
            maxWidth: 520,
            margin: '0 auto 40px',
          }}
        >
          Built in phases, shipped as each one becomes genuinely useful.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          {roadmap.map((r) => (
            <div
              key={r.title}
              style={{
                flex: '1 1 300px',
                minWidth: 260,
                background: p.card,
                border: `1px solid ${p.border}`,
                borderRadius: 12,
                padding: 28,
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: '0.04em',
                  color: p.accent,
                  border: `1px solid ${p.border}`,
                  borderRadius: 6,
                  padding: '4px 9px',
                  marginBottom: 16,
                }}
              >
                {r.tag}
              </span>
              <div style={{ fontSize: 17, fontWeight: 500, marginBottom: 10, letterSpacing: '-0.01em' }}>
                {r.title}
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.6, color: p.textSecondary }}>{r.items}</div>
            </div>
          ))}
        </div>
      </section>
  );
}
