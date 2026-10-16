import type { LandingChromeProps } from '@/features/marketing/sections/types';

export function Problem(_props: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 680, margin: '0 auto', padding: '40px 32px 88px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 500, lineHeight: 1.4, letterSpacing: '-0.01em' }}>
          Your household's holdings are spread across brokers and currencies, with no single view of what
          you actually own.
        </h2>
      </section>
  );
}
