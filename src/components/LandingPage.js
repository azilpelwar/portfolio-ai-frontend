import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from '../design/BrandMark';
import { IconWell } from '../design/IconWell';
import { AppIcon } from '../design/Icons';
import { withAlpha } from '../design/tokens';

const lightPalette = {
  canvas: '#f7f8fa',
  card: '#ffffff',
  border: '#e2e4e9',
  textPrimary: '#14161a',
  textSecondary: '#5c6270',
  accent: '#2563eb',
  gain: '#059669',
};

const darkPalette = {
  canvas: '#0f1115',
  card: '#181b21',
  border: '#2a2e37',
  textPrimary: '#edeef0',
  textSecondary: '#9a9fa8',
  accent: '#2563eb',
  gain: '#10b981',
};

const heroCurrencies = [
  { code: 'USD', label: 'US dollars', amount: '$210,400' },
  { code: 'CAD', label: 'Canadian dollars', amount: 'C$142,880' },
  { code: 'INR', label: 'Indian rupees', amount: '₹8,04,600' },
];

const breakdown = [
  { code: 'USD', label: 'US brokers via Plaid', amount: '$210,400', pct: '43%' },
  { code: 'CAD', label: 'Wealthsimple + Questrade', amount: 'C$142,880', pct: '30%' },
  { code: 'INR', label: 'International accounts', amount: '₹8,04,600', pct: '27%' },
];

const features = [
  {
    title: 'Multi-currency tracking',
    desc: 'Every holding converted and totalled in the currency you think in, updated with real exchange rates.',
    icon: 'pulse',
  },
  {
    title: 'Real broker sync',
    desc: 'Direct, read-only connections — not manual entry.',
    icon: 'sync',
    brokers: ['W', 'Q', 'Z', 'M', 'P'],
  },
  {
    title: 'Ask your portfolio anything',
    desc: '"What\'s my best performer this month?" — answered from your actual data, not a template.',
    icon: 'chat',
  },
  {
    title: 'Family wealth view',
    desc: 'Consolidated household net worth, with per-member views and privacy controls on each portfolio.',
    icon: 'group',
  },
  {
    title: 'Withdrawal advisor',
    desc: 'Need $50k? Get three strategies that raise it without wrecking your diversification.',
    icon: 'wallet',
    comingSoon: true,
  },
  {
    title: 'Spending & transactions',
    desc: 'Bank alerts and CSV statements parsed, categorized, deduplicated — cash flow beside investments.',
    icon: 'receipt',
    comingSoon: true,
  },
];

const steps = [
  {
    n: '01',
    title: 'Connect your brokers',
    desc: 'Connect Wealthsimple, Questrade, and US brokers via Plaid, plus supported international brokers. Read-only, no credentials stored.',
  },
  {
    n: '02',
    title: 'Everything reconciles',
    desc: 'Holdings, cash, and bank balances sync automatically. Live prices and FX rates convert it all into one base currency.',
  },
  {
    n: '03',
    title: 'Ask and act',
    desc: 'Query your portfolio in plain language, see risk and allocation breakdowns, and plan withdrawals with impact previews.',
  },
];

const familyRows = [
  { name: 'You', detail: 'Questrade · Wealthsimple · 3 currencies', amount: 'C$482,310', pct: '61%' },
  { name: 'Spouse', detail: 'Wealthsimple · 2 currencies', amount: 'C$236,540', pct: '30%' },
  { name: 'Kids (2)', detail: 'RESP · educational mode', amount: 'C$71,120', pct: '9%' },
];

const prompts = [
  'Why is my tech allocation so high?',
  'What was my best performer this quarter?',
  'How do I raise $20k without selling AAPL?',
  'Am I over-exposed to one currency?',
  'What changed in my portfolio this week?',
];

const aiCaps = [
  {
    title: 'Grounded in your own data',
    desc: 'Answers retrieved from your real holdings and history, not generated from a generic template.',
  },
  {
    title: 'Impact previews before you act',
    desc: 'Every suggested trade or withdrawal shows before-and-after allocation, risk, and FX cost.',
  },
  {
    title: 'News and sentiment on your holdings',
    desc: 'Headlines scored against the positions you actually own, not a market-wide feed.',
  },
  {
    title: 'Honest about its limits',
    desc: "When something can't be calculated — final tax treatment, for instance — it says so and points you to an advisor.",
  },
];

const coverage = [
  'Stocks & ETFs, with underlying holdings breakdown',
  'Mutual funds, bonds, and fixed income',
  'Crypto, REITs, and commodities',
  'Cash: brokerage, chequing, savings — in every currency you hold',
];

const metrics = [
  { label: 'Sharpe ratio', value: '1.24' },
  { label: 'Portfolio beta', value: '0.91' },
  { label: 'Top-holding concentration', value: '18%' },
  { label: 'vs. S&P 500 YTD', value: '+2.4%', isGain: true },
];

const roadmap = [
  {
    tag: 'Live now',
    title: 'Portfolio & family core',
    items:
      'Multi-currency dashboard, broker sync, holdings management, performance and allocation charts, CSV/PDF export, AI chat on your real positions.',
  },
  {
    tag: 'In progress',
    title: 'Deeper intelligence',
    items:
      'Withdrawal advisor with portfolio-impact previews, risk scoring and rebalancing, news sentiment on your holdings, stock deep dives, expanded asset classes.',
  },
  {
    tag: 'Next',
    title: 'Spending intelligence',
    items:
      'Bank-alert and statement parsing, automatic categorization, recurring-charge detection, budgets, and cash-flow projections alongside investments.',
  },
];

const faqs = [
  {
    question: 'Is my data secure?',
    answer:
      'Yes. Connections use the broker’s own OAuth login with bank-level encryption. We never store your broker passwords, and access is read-only — we cannot execute trades.',
  },
  {
    question: 'Which brokers do you support?',
    answer:
      '15,000+ brokers worldwide via Plaid (US/Canada) and Kite (India), including Wealthsimple, Questrade, TD Ameritrade, Charles Schwab, Fidelity, Zerodha, and more.',
  },
  {
    question: 'What currencies are supported?',
    answer:
      'USD, CAD, and INR with real-time exchange rates today. We’re expanding to 50+ currencies based on waitlist demand.',
  },
  {
    question: 'When will AI features be available?',
    answer:
      'AI chat on your real positions is in beta. Join the waitlist for early access as we roll it out.',
  },
  {
    question: 'Can I track my family’s portfolios?',
    answer:
      'Yes. Add spouse and children, see consolidated household net worth, or review each member’s view — with privacy controls per portfolio.',
  },
  {
    question: 'How often does data sync?',
    answer:
      'Automatically on a regular cadence, plus anytime you sync manually. Live market prices and FX rates keep values current.',
  },
];

function FeatureIcon({ type, accent }) {
  return <AppIcon name={type} color={accent} size={18} />;
}

function CheckIcon({ accent }) {
  return <AppIcon name="check" color={accent} size={16} style={{ flexShrink: 0, marginTop: 3 }} />;
}

const LandingPage = ({ onNavigate }) => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });
  const [mounted, setMounted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(timer);
  }, []);

  const isDark = theme === 'dark';
  const p = isDark ? darkPalette : lightPalette;

  const handleJoinWaitlist = () => {
    if (onNavigate) {
      onNavigate('waitlist');
      return;
    }
    navigate('/signup');
  };

  const scrollToHow = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  const btnPrimary = {
    padding: '13px 24px',
    borderRadius: 10,
    border: 'none',
    background: p.accent,
    color: 'white',
    fontSize: 15,
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: 'inherit',
  };

  const btnSecondary = {
    padding: '13px 24px',
    borderRadius: 10,
    border: `1px solid ${p.border}`,
    background: 'transparent',
    color: p.textPrimary,
    fontSize: 15,
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: 'inherit',
  };

  return (
    <div
      style={{
        background: p.canvas,
        color: p.textPrimary,
        minHeight: '100vh',
        transition: 'background 0.3s ease, color 0.3s ease',
        fontVariantNumeric: 'tabular-nums',
        fontFamily: "'Inter', system-ui, sans-serif",
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <header
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          flexWrap: 'wrap',
        }}
      >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandMark accent={p.accent} />
            <span style={{ fontSize: 19, fontWeight: 500, letterSpacing: '-0.01em' }}>CapitalPulse</span>
          </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            style={{
              width: 44,
              height: 24,
              borderRadius: 12,
              border: `1px solid ${p.border}`,
              background: p.card,
              position: 'relative',
              cursor: 'pointer',
              padding: 0,
              flexShrink: 0,
            }}
            aria-label="Toggle theme"
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: p.textSecondary,
                position: 'absolute',
                top: 3,
                left: isDark ? 23 : 3,
                transition: 'left 0.25s ease',
              }}
            />
          </button>
          <button
            type="button"
            onClick={handleJoinWaitlist}
            style={{
              padding: '9px 18px',
              borderRadius: 10,
              border: `1px solid ${p.border}`,
              background: 'transparent',
              color: p.textPrimary,
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Join waitlist
          </button>
        </div>
      </header>

      <section
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: '56px 32px 80px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 56,
          alignItems: 'center',
        }}
      >
        <div style={{ flex: '1 1 440px', minWidth: 280 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: p.textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: 18,
            }}
          >
            Multi-currency family wealth
          </div>
          <h1
            style={{
              fontSize: 'clamp(32px, 5vw, 46px)',
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              marginBottom: 20,
              textWrap: 'pretty',
            }}
          >
            Your family's wealth, in every currency, as one number you can trust.
          </h1>
          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: p.textSecondary,
              maxWidth: 480,
              marginBottom: 32,
            }}
          >
            CapitalPulse connects your real brokerage accounts and gives you one consolidated net worth
            in your own currency — plus an AI you can ask anything about your portfolio.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            <button type="button" onClick={handleJoinWaitlist} style={btnPrimary}>
              Join the waitlist
            </button>
            <button type="button" onClick={scrollToHow} style={btnSecondary}>
              See how it works
            </button>
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.55, color: p.textSecondary, maxWidth: 480 }}>
            USD · CAD · INR · Wealthsimple, Questrade, Zerodha & 15,000+ brokers via Plaid and Kite
          </p>
        </div>

        <div
          style={{
            flex: '1 1 380px',
            minWidth: 280,
            opacity: mounted ? 1 : 0,
            transform: `translateY(${mounted ? 0 : 16}px)`,
            transition: 'opacity 0.7s ease, transform 0.7s ease',
          }}
        >
          <div
            style={{
              background: p.card,
              border: `1px solid ${p.border}`,
              borderRadius: 12,
              padding: 28,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
                <div
                  style={{
                    position: 'absolute',
                    top: -60,
                    right: -60,
                    width: 200,
                    height: 200,
                    borderRadius: '50%',
                    background: withAlpha(p.accent, 0.07),
                  }}
                />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 22,
              }}
            >
              <div style={{ fontSize: 13, color: p.textSecondary }}>Your accounts, live</div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  fontWeight: 500,
                  color: p.gain,
                }}
              >
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: p.gain }} />
                SYNCED
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 24 }}>
              <svg width="96" height="96" viewBox="0 0 96 96" style={{ flexShrink: 0 }} aria-hidden="true">
                <circle cx="48" cy="48" r="40" fill="none" stroke={p.border} strokeWidth="10" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke={p.accent}
                  strokeWidth="10"
                  strokeDasharray="108 143"
                  strokeLinecap="round"
                  transform="rotate(-90 48 48)"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke={p.gain}
                  strokeWidth="10"
                  strokeDasharray="75 143"
                  strokeDashoffset="-108"
                  strokeLinecap="round"
                  transform="rotate(-90 48 48)"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke={p.textSecondary}
                  strokeWidth="10"
                  strokeDasharray="68 143"
                  strokeDashoffset="-183"
                  strokeLinecap="round"
                  transform="rotate(-90 48 48)"
                  opacity="0.5"
                />
                <text x="48" y="45" textAnchor="middle" fontSize="18" fontWeight="500" fill={p.textPrimary}>
                  3
                </text>
                <text x="48" y="61" textAnchor="middle" fontSize="9" fill={p.textSecondary}>
                  currencies
                </text>
              </svg>
              <svg
                width="100%"
                height="52"
                viewBox="0 0 150 52"
                preserveAspectRatio="none"
                style={{ display: 'block' }}
                aria-hidden="true"
              >
                <polyline
                  points="0,40 20,36 40,38 60,26 80,30 100,16 120,20 135,8 150,6"
                  fill="none"
                  stroke={p.gain}
                  strokeWidth="2"
                />
              </svg>
            </div>
            <div style={{ height: 1, background: p.border, marginBottom: 20 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {heroCurrencies.map((cur) => (
                <div
                  key={cur.code}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 13,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 6,
                        background: p.canvas,
                        border: `1px solid ${p.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 9,
                        fontWeight: 500,
                        color: p.textSecondary,
                      }}
                    >
                      {cur.code}
                    </div>
                    <span style={{ color: p.textSecondary }}>{cur.label}</span>
                  </div>
                  <span style={{ fontWeight: 500 }}>{cur.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 680, margin: '0 auto', padding: '40px 32px 88px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 500, lineHeight: 1.4, letterSpacing: '-0.01em' }}>
          Your household's holdings are spread across brokers and currencies, with no single view of what
          you actually own.
        </h2>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <div
          style={{
            background: p.card,
            border: `1px solid ${p.border}`,
            borderRadius: 12,
            padding: 'clamp(28px, 5vw, 48px)',
            maxWidth: 640,
            margin: '0 auto',
          }}
        >
          <div style={{ fontSize: 13, color: p.textSecondary, marginBottom: 8 }}>Total net worth · CAD</div>
          <div style={{ fontSize: 'clamp(40px, 8vw, 56px)', fontWeight: 500, letterSpacing: '-0.02em', marginBottom: 6 }}>
            C$482,310
          </div>
          <div style={{ fontSize: 14, color: p.gain, fontWeight: 500, marginBottom: 24 }}>
            +C$6,140 (1.3%) this month
          </div>
          <svg
            width="100%"
            height="72"
            viewBox="0 0 560 72"
            preserveAspectRatio="none"
            style={{ display: 'block', marginBottom: 28 }}
            aria-hidden="true"
          >
            <polyline
              points="0,58 60,50 120,54 180,36 240,42 300,20 360,26 420,12 480,18 560,4"
              fill="none"
              stroke={p.gain}
              strokeWidth="2.2"
            />
          </svg>
          <div style={{ height: 1, background: p.border, marginBottom: 24 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {breakdown.map((row) => (
              <div
                key={row.code}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 7,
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
                    {row.code}
                  </div>
                  <span style={{ fontSize: 14, color: p.textSecondary }}>{row.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{row.amount}</span>
                  <span style={{ fontSize: 13, color: p.textSecondary, width: 36, textAlign: 'right' }}>
                    {row.pct}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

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
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = withAlpha(p.accent, 0.35);
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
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

      <section id="how-it-works" style={{ maxWidth: 1180, margin: '0 auto', padding: '0 32px 96px' }}>
        <h2
          style={{
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            marginBottom: 40,
            textAlign: 'center',
          }}
        >
          How it works
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
          {steps.map((s) => (
            <div
              key={s.n}
              style={{
                flex: '1 1 260px',
                minWidth: 240,
                borderTop: `2px solid ${p.border}`,
                paddingTop: 20,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: p.accent,
                  letterSpacing: '0.08em',
                  marginBottom: 12,
                }}
              >
                {s.n}
              </div>
              <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 10, letterSpacing: '-0.01em' }}>
                {s.title}
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.6, color: p.textSecondary }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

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

      <footer
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: '28px 32px',
          borderTop: `1px solid ${p.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BrandMark accent={p.accent} size={22} iconSize={12} radius={6} />
          <span style={{ fontSize: 13, fontWeight: 500, color: p.textSecondary }}>CapitalPulse</span>
        </div>
        <span style={{ fontSize: 13, color: p.textSecondary }}>© 2026 CapitalPulse</span>
      </footer>
    </div>
  );
};

export default LandingPage;
