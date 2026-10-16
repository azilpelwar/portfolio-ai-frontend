import type { LandingChromeProps } from '@/features/marketing/sections/types';
import {
  aiCaps,
  prompts,
} from '@/features/marketing/landingContent';

export function PromptsAndCaps({
  p,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            justifyContent: 'center',
            marginBottom: 44,
          }}
        >
          {prompts.map((prompt) => (
            <div
              key={prompt}
              style={{
                border: `1px solid ${p.border}`,
                borderRadius: 999,
                padding: '9px 18px',
                fontSize: 13,
                color: p.textSecondary,
                background: p.card,
              }}
            >
              {prompt}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
          {aiCaps.map((c) => (
            <div key={c.title} style={{ flex: '1 1 240px', minWidth: 220 }}>
              <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 8 }}>{c.title}</div>
              <div style={{ fontSize: 14, lineHeight: 1.6, color: p.textSecondary }}>{c.desc}</div>
            </div>
          ))}
        </div>
      </section>
  );
}
