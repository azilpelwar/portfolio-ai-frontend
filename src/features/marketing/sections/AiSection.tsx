import type { LandingChromeProps } from '@/features/marketing/sections/types';

export function AiSection({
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
        <div style={{ flex: '1 1 380px', minWidth: 280, order: 1 }}>
          <div
            style={{
              background: p.card,
              border: `1px solid ${p.border}`,
              borderRadius: 12,
              padding: 24,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 18 }}>
              <div
                style={{
                  background: p.accent,
                  color: 'white',
                  fontSize: 14,
                  padding: '10px 14px',
                  borderRadius: '12px 12px 4px 12px',
                  maxWidth: '75%',
                }}
              >
                I need $50,000 by next month.
              </div>
            </div>
            <div style={{ fontSize: 12, color: p.textSecondary, marginBottom: 12 }}>
              Analyzed 3 accounts · 14 holdings · 3 currencies
            </div>
            <div
              style={{
                border: `1px solid ${p.border}`,
                borderRadius: 10,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>Strategy 1 · Balanced</div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                  fontSize: 13,
                  color: p.textSecondary,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Trim AAPL 30%</span>
                  <span style={{ color: p.textPrimary }}>$15,000</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Trim GOOGL 35%</span>
                  <span style={{ color: p.textPrimary }}>$18,000</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Trim SHOP.TO 40%</span>
                  <span style={{ color: p.textPrimary }}>$17,000</span>
                </div>
              </div>
              <div style={{ height: 1, background: p.border, margin: '14px 0' }} />
              <div style={{ fontSize: 12, lineHeight: 1.5, color: p.textSecondary }}>
                No position depleted. Sector diversification held. Concentration risk unchanged.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1, border: `1px solid ${p.border}`, borderRadius: 10, padding: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 4 }}>Strategy 2</div>
                <div style={{ fontSize: 11, color: p.textSecondary }}>Liquidity-first · 1–2 days</div>
              </div>
              <div style={{ flex: 1, border: `1px solid ${p.border}`, borderRadius: 10, padding: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 4 }}>Strategy 3</div>
                <div style={{ fontSize: 11, color: p.textSecondary }}>USD-only · saves ~$300 FX</div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ flex: '1 1 400px', minWidth: 280, order: 2 }}>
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
            AI that knows your positions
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
            Ask for $50,000 and get a plan, not a lecture.
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.65, color: p.textSecondary, marginBottom: 18 }}>
            Every answer is grounded in your actual holdings, account types, and currencies — retrieved
            from your own history rather than generated from a template. Ask why your tech allocation is
            high, what your best performer was, or how to raise cash without breaking your
            diversification.
          </p>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: p.textSecondary }}>
            Withdrawal strategies come with before-and-after allocation previews and general tax guidance.
            Add your tax bracket and holding periods to get tax-aware comparisons. We're explicit about
            what we can't calculate — for final decisions, talk to your tax advisor.
          </p>
        </div>
      </section>
  );
}
