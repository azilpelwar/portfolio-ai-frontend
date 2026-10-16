import type { LandingChromeProps } from '@/features/marketing/sections/types';
import {
  familyRows,
} from '@/features/marketing/landingContent';

export function FamilySection({
  p,
}: LandingChromeProps) {
  return (
      <section
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: '0 32px 96px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 56,
          alignItems: 'center',
        }}
      >
        <div style={{ flex: '1 1 380px', minWidth: 280 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: p.textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            Family dashboard
          </div>
          <h2
            style={{
              fontSize: 30,
              fontWeight: 500,
              letterSpacing: '-0.01em',
              lineHeight: 1.25,
              marginBottom: 18,
              textWrap: 'pretty',
            }}
          >
            One household. Every account. Every currency. Still private where it matters.
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.65, color: p.textSecondary }}>
            Add your spouse and children, and see total household net worth — investments, cash, and bank
            balances — in a single base currency. Each member keeps their own view, and can mark a
            portfolio private. Compare performance side by side, or track a family goal together.
          </p>
        </div>
        <div style={{ flex: '1 1 380px', minWidth: 280 }}>
          <div
            style={{
              background: p.card,
              border: `1px solid ${p.border}`,
              borderRadius: 12,
              padding: 28,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: 22,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: p.textSecondary, marginBottom: 4 }}>
                  Family net worth · CAD
                </div>
                <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: '-0.015em' }}>C$789,970</div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 500, color: p.gain }}>+2.1% MTD</div>
            </div>
            <div
              style={{
                display: 'flex',
                height: 8,
                borderRadius: 4,
                overflow: 'hidden',
                marginBottom: 24,
              }}
            >
              <div style={{ flex: 61, background: p.accent }} />
              <div style={{ flex: 30, background: p.gain }} />
              <div style={{ flex: 9, background: p.textSecondary, opacity: 0.45 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {familyRows.map((m) => (
                <div
                  key={m.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 3 }}>{m.name}</div>
                    <div style={{ fontSize: 12, color: p.textSecondary }}>{m.detail}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{m.amount}</div>
                    <div style={{ fontSize: 12, color: p.textSecondary }}>{m.pct}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
  );
}
