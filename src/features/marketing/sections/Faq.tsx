import type { LandingChromeProps } from '@/features/marketing/sections/types';
import {
  faqs,
} from '@/features/marketing/landingContent';

export function Faq({
  p,
  openFaqIndex,
  setOpenFaqIndex,
}: LandingChromeProps) {
  return (
      <section style={{ maxWidth: 720, margin: '0 auto', padding: '0 32px 96px' }}>
        <h2
          style={{
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            marginBottom: 12,
            textAlign: 'center',
          }}
        >
          Frequently asked questions
        </h2>
        <p
          style={{
            fontSize: 15,
            lineHeight: 1.6,
            color: p.textSecondary,
            textAlign: 'center',
            marginBottom: 36,
          }}
        >
          Security, brokers, currencies, and how CapitalPulse works.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={faq.question}
                style={{
                  background: p.card,
                  border: `1px solid ${p.border}`,
                  borderRadius: 12,
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    padding: '16px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    background: 'transparent',
                    border: 'none',
                    color: p.textPrimary,
                    fontSize: 15,
                    fontWeight: 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <span>{faq.question}</span>
                  <span
                    style={{
                      flexShrink: 0,
                      color: p.textSecondary,
                      fontSize: 18,
                      lineHeight: 1,
                      transform: isOpen ? 'rotate(45deg)' : 'none',
                      transition: 'transform 0.2s ease',
                    }}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <div
                    style={{
                      padding: '0 18px 16px',
                      fontSize: 14,
                      lineHeight: 1.65,
                      color: p.textSecondary,
                    }}
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
  );
}
