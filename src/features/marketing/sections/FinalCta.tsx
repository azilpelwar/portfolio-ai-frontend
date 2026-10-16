import type { LandingChromeProps } from '@/features/marketing/sections/types';

export function FinalCta({
  p,
  handleJoinWaitlist,
  scrollToHow,
  btnPrimary,
  btnSecondary,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 880, margin: '0 auto', padding: '24px 32px 120px' }}>
        <div
          style={{
            background: p.card,
            border: `1px solid ${p.border}`,
            borderRadius: 16,
            padding: '64px 40px',
            textAlign: 'center',
          }}
        >
          <h2
            style={{
              fontSize: 32,
              fontWeight: 500,
              letterSpacing: '-0.01em',
              marginBottom: 14,
              textWrap: 'pretty',
            }}
          >
            See your whole portfolio, in your own currency.
          </h2>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.6,
              color: p.textSecondary,
              maxWidth: 440,
              margin: '0 auto 32px',
            }}
          >
            Join the waitlist and be among the first to connect accounts with read-only access. Your data
            stays yours.
          </p>
          <div
            style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              justifyContent: 'center',
              marginBottom: 20,
            }}
          >
            <button
              type="button"
              onClick={handleJoinWaitlist}
              style={{ ...btnPrimary, padding: '14px 30px' }}
            >
              Join the waitlist — it’s free
            </button>
            <button
              type="button"
              onClick={scrollToHow}
              style={{ ...btnSecondary, padding: '14px 30px' }}
            >
              See how it works
            </button>
          </div>
          <div style={{ fontSize: 13, color: p.textSecondary }}>
            No credit card required · Early access for waitlist members
          </div>
        </div>
      </section>
  );
}
