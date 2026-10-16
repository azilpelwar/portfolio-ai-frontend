import {
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { getPalette } from '@/design/tokens';
import { useSystemTheme } from '@/hooks/useSystemTheme';
import { BrandMark } from '@/design/BrandMark';
import { IconWell } from '@/design/IconWell';
import { AppIcon, type AppIconName } from '@/design/Icons';

const countries = [
  'United States',
  'Canada',
  'United Kingdom',
  'Germany',
  'France',
  'Australia',
  'Japan',
  'Singapore',
  'India',
  'Brazil',
  'Other',
] as const;

const investmentRanges = [
  'Under $10K',
  '$10K - $50K',
  '$50K - $100K',
  '$100K - $500K',
  '$500K - $1M',
  '$1M - $5M',
  'Over $5M',
] as const;

interface Benefit {
  text: string;
  icon: AppIconName;
}

const benefits: Benefit[] = [
  { text: 'Early access when we open', icon: 'bolt' },
  { text: 'USD · CAD · INR tracking from day one', icon: 'globe' },
  { text: 'Direct feedback channel to the team', icon: 'mail' },
];

interface WaitlistFormData {
  email: string;
  name: string;
  company: string;
  country: string;
  investmentAmount: string;
}

interface WaitlistPageProps {
  onBack?: () => void;
}

const WaitlistPage = ({ onBack }: WaitlistPageProps) => {
  const [theme] = useSystemTheme();
  const [formData, setFormData] = useState<WaitlistFormData>({
    email: '',
    name: '',
    company: '',
    country: '',
    investmentAmount: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);


  const p = getPalette(theme);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setIsSubmitted(true);
    } catch (error: unknown) {
      console.error('Submission failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const pageStyle: CSSProperties = {
    minHeight: '100vh',
    background: p.canvas,
    color: p.textPrimary,
    fontFamily: "'Inter', system-ui, sans-serif",
    WebkitFontSmoothing: 'antialiased',
    transition: 'background 0.3s ease, color 0.3s ease',
  };

  const inputStyle: CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 14px',
    borderRadius: 10,
    border: `1px solid ${p.border}`,
    background: p.canvas,
    color: p.textPrimary,
    fontSize: 15,
    fontFamily: 'inherit',
    outline: 'none',
  };

  const labelStyle: CSSProperties = {
    display: 'block',
    fontSize: 13,
    fontWeight: 500,
    color: p.textSecondary,
    marginBottom: 8,
  };

  const primaryBtn: CSSProperties = {
    width: '100%',
    padding: '14px 24px',
    borderRadius: 10,
    border: 'none',
    background: p.accent,
    color: 'white',
    fontSize: 15,
    fontWeight: 500,
    cursor: isLoading ? 'not-allowed' : 'pointer',
    fontFamily: 'inherit',
    opacity: isLoading ? 0.6 : 1,
  };

  const secondaryBtn: CSSProperties = {
    width: '100%',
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

  if (isSubmitted) {
    return (
      <div style={pageStyle}>
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px 24px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 480,
              background: p.card,
              border: `1px solid ${p.border}`,
              borderRadius: 16,
              padding: '48px 40px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                margin: '0 auto 24px',
              }}
            >
              <IconWell palette={p} tone="success" size={48} radius={12}>
                <AppIcon name="check" color={p.gain} size={22} />
              </IconWell>
            </div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 500,
                letterSpacing: '-0.01em',
                marginBottom: 12,
                textWrap: 'pretty',
              }}
            >
              You're on the waitlist
            </h1>
            <p
              style={{
                fontSize: 15,
                lineHeight: 1.65,
                color: p.textSecondary,
                marginBottom: 32,
              }}
            >
              Thanks for joining CapitalPulse. We'll email you when early access opens.
            </p>
            <button type="button" onClick={onBack} style={primaryBtn}>
              Back to home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <header
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              padding: '9px 14px',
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
            ← Back
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandMark accent={p.accent} />
            <span style={{ fontSize: 19, fontWeight: 500, letterSpacing: '-0.01em' }}>CapitalPulse</span>
          </div>
        </div>
      </header>

      <main
        style={{
          maxWidth: 560,
          margin: '0 auto',
          padding: '40px 32px 96px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: p.textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: 14,
            }}
          >
            Early access
          </div>
          <h1
            style={{
              fontSize: 'clamp(28px, 5vw, 32px)',
              fontWeight: 500,
              letterSpacing: '-0.01em',
              lineHeight: 1.25,
              marginBottom: 14,
              textWrap: 'pretty',
            }}
          >
            Join the CapitalPulse waitlist
          </h1>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.65,
              color: p.textSecondary,
              maxWidth: 440,
              margin: '0 auto',
            }}
          >
            One consolidated net worth across brokers and currencies — plus AI grounded in your real
            holdings.
          </p>
        </div>

        <div
          style={{
            background: p.card,
            border: `1px solid ${p.border}`,
            borderRadius: 16,
            padding: '32px 28px',
            marginBottom: 24,
          }}
        >
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label htmlFor="email" style={labelStyle}>
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={inputStyle}
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label htmlFor="name" style={labelStyle}>
                  Full name *
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  style={inputStyle}
                  placeholder="Jane Doe"
                />
              </div>

              <div>
                <label htmlFor="company" style={labelStyle}>
                  Company (optional)
                </label>
                <input
                  id="company"
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  style={inputStyle}
                  placeholder="Your company"
                />
              </div>

              <div>
                <label htmlFor="country" style={labelStyle}>
                  Country *
                </label>
                <select
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  required
                  style={{ ...inputStyle, appearance: 'none' }}
                >
                  <option value="">Select your country</option>
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="investmentAmount" style={labelStyle}>
                  Investment range (optional)
                </label>
                <select
                  id="investmentAmount"
                  name="investmentAmount"
                  value={formData.investmentAmount}
                  onChange={handleInputChange}
                  style={{ ...inputStyle, appearance: 'none' }}
                >
                  <option value="">Select range</option>
                  {investmentRanges.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
              </div>

              <div
                style={{
                  border: `1px solid ${p.border}`,
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    marginBottom: 10,
                    color: p.textPrimary,
                  }}
                >
                  What you get
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {benefits.map((item) => (
                    <div
                      key={item.text}
                      style={{
                        display: 'flex',
                        gap: 12,
                        alignItems: 'center',
                        fontSize: 14,
                        lineHeight: 1.5,
                        color: p.textSecondary,
                      }}
                    >
                      <IconWell palette={p} tone="accent" size={32} radius={8}>
                        <AppIcon name={item.icon} color={p.accent} size={16} />
                      </IconWell>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={isLoading} style={primaryBtn}>
                {isLoading ? 'Joining…' : 'Join the waitlist — it’s free'}
              </button>
            </div>
          </form>
        </div>

        <p
          style={{
            textAlign: 'center',
            fontSize: 13,
            lineHeight: 1.55,
            color: p.textSecondary,
          }}
        >
          We only use your email to notify you about CapitalPulse. No spam.
        </p>

        {onBack && (
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <button type="button" onClick={onBack} style={{ ...secondaryBtn, width: 'auto', padding: '10px 18px' }}>
              Back to home
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default WaitlistPage;
