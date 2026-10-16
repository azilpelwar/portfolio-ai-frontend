import type { LandingChromeProps } from '@/features/marketing/sections/types';

export function Security({
  p,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 720, margin: '0 auto', padding: '0 32px 96px' }}>
        <h2 style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.01em', marginBottom: 20 }}>
          Secure by design, direct to your broker.
        </h2>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            fontSize: 15,
            lineHeight: 1.7,
            color: p.textSecondary,
          }}
        >
          <p>
            Every connection — Wealthsimple, Questrade, Zerodha, US brokers via Plaid, and supported
            international brokers via Kite — is authenticated through the broker's own secure login. Your
            credentials are never stored on our servers, and access is read-only, always.
          </p>
          <p>
            CapitalPulse is built and maintained with obsessive attention to one problem: seeing one honest
            number for your whole household, in any currency. That focus means fast fixes, real answers
            when you write in, and a roadmap shaped entirely by what actually helps you track your money.
          </p>
        </div>
      </section>
  );
}
