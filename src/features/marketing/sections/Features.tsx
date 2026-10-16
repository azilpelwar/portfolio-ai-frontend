import type { MouseEvent } from 'react';
import type { LandingChromeProps } from '@/features/marketing/sections/types';
import { IconWell } from '@/design/IconWell';
import { withAlpha } from '@/design/tokens';
import { FeatureIcon } from '@/features/marketing/sections/icons';
import {
  features,
} from '@/features/marketing/landingContent';

export function Features({
  p,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <h2
          style={{
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            marginBottom: 40,
            textAlign: 'center',
          }}
        >
          What it does
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          {features.map((f) => (
            <div
              key={f.title}
              style={{
                flex: '1 1 250px',
                minWidth: 230,
                background: p.card,
                border: `1px solid ${p.border}`,
                borderRadius: 12,
                padding: 26,
                transition: 'border-color 0.2s ease, transform 0.2s ease',
              }}
              onMouseEnter={(e: MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.borderColor = withAlpha(p.accent, 0.35);
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e: MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.borderColor = p.border;
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <IconWell palette={p} tone="accent" size={36} radius={9}>
                  <FeatureIcon type={f.icon} accent={p.accent} />
                </IconWell>
                <div style={{ fontSize: 16, fontWeight: 500 }}>{f.title}</div>
              </div>
              <div
                style={{
                  fontSize: 14,
                  lineHeight: 1.55,
                  color: p.textSecondary,
                  marginBottom: f.brokers || f.comingSoon ? 14 : 0,
                }}
              >
                {f.desc}
              </div>
              {f.brokers && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {f.brokers.map((b) => (
                    <div
                      key={b}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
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
                      {b}
                    </div>
                  ))}
                </div>
              )}
              {f.comingSoon && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: p.textSecondary,
                    border: `1px solid ${p.border}`,
                    borderRadius: 6,
                    padding: '3px 8px',
                  }}
                >
                  Coming soon
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
  );
}
