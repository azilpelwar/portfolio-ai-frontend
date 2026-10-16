import type { LandingChromeProps } from '@/features/marketing/sections/types';
import { CheckIcon } from '@/features/marketing/sections/icons';
import {
  coverage,
  metrics,
} from '@/features/marketing/landingContent';

export function CoverageAnalytics({
  p,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          <div
            style={{
              flex: '1 1 340px',
              minWidth: 290,
              background: p.card,
              border: `1px solid ${p.border}`,
              borderRadius: 12,
              padding: 32,
            }}
          >
            <h3 style={{ fontSize: 20, fontWeight: 500, letterSpacing: '-0.01em', marginBottom: 18 }}>
              Everything you hold, counted
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {coverage.map((item) => (
                <div
                  key={item}
                  style={{
                    display: 'flex',
                    gap: 10,
                    alignItems: 'flex-start',
                    fontSize: 14,
                    lineHeight: 1.55,
                    color: p.textSecondary,
                  }}
                >
                  <CheckIcon accent={p.accent} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              flex: '1 1 340px',
              minWidth: 290,
              background: p.card,
              border: `1px solid ${p.border}`,
              borderRadius: 12,
              padding: 32,
            }}
          >
            <h3 style={{ fontSize: 20, fontWeight: 500, letterSpacing: '-0.01em', marginBottom: 6 }}>
              Analytics past the balance
            </h3>
            <p style={{ fontSize: 13, lineHeight: 1.55, color: p.textSecondary, marginBottom: 22 }}>
              Risk, correlation, and exposure — benchmarked against the S&P 500, the TSX, and global
              indices.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {metrics.map((m) => (
                <div
                  key={m.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 12,
                    borderBottom: `1px solid ${p.border}`,
                  }}
                >
                  <span style={{ fontSize: 14, color: p.textSecondary }}>{m.label}</span>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 500,
                      color: m.isGain ? p.gain : p.textPrimary,
                    }}
                  >
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
  );
}
