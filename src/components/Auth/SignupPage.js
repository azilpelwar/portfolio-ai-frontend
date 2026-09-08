import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SignUp } from '@clerk/clerk-react';
import { getPalette, getSystemTheme, withAlpha } from '../../design/tokens';
import { BrandMark } from '../../design/BrandMark';
import { IconWell } from '../../design/IconWell';
import { AppIcon } from '../../design/Icons';

const highlights = [
  { text: 'Multi-currency net worth', icon: 'globe' },
  { text: 'Read-only broker sync', icon: 'lock' },
  { text: 'AI on your real holdings', icon: 'spark' },
  { text: 'Family wealth view', icon: 'group' },
];

const SignupPage = ({ onBack }) => {
  const [theme, setTheme] = useState(getSystemTheme);
  const p = getPalette(theme);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const pageStyle = {
    minHeight: '100vh',
    background: p.canvas,
    color: p.textPrimary,
    fontFamily: "'Inter', system-ui, sans-serif",
    WebkitFontSmoothing: 'antialiased',
    transition: 'background 0.3s ease, color 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
  };

  return (
    <div style={pageStyle}>
      <header
        style={{
          maxWidth: 1180,
          width: '100%',
          margin: '0 auto',
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {onBack ? (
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
        ) : (
          <Link
            to="/"
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              border: `1px solid ${p.border}`,
              background: 'transparent',
              color: p.textPrimary,
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'none',
              fontFamily: 'inherit',
            }}
          >
            ← Home
          </Link>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrandMark accent={p.accent} size={28} />
          <span style={{ fontSize: 16, fontWeight: 500, letterSpacing: '-0.01em' }}>CapitalPulse</span>
        </div>
      </header>

      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 32px 64px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <BrandMark accent={p.accent} size={40} iconSize={22} radius={10} />
            </div>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 500,
                letterSpacing: '-0.01em',
                marginBottom: 8,
              }}
            >
              Create account
            </h1>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: p.textSecondary }}>
              Start tracking your household portfolio in one place.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <SignUp
              appearance={{
                variables: {
                  colorPrimary: p.accent,
                  colorBackground: p.card,
                  colorInputBackground: p.canvas,
                  colorInputText: p.textPrimary,
                  colorText: p.textPrimary,
                  colorTextSecondary: p.textSecondary,
                  colorDanger: p.loss,
                  borderRadius: '10px',
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontWeight: {
                    normal: 400,
                    medium: 500,
                    bold: 500,
                  },
                },
                elements: {
                  rootBox: 'mx-auto w-full',
                  card: {
                    boxShadow: 'none',
                    border: `1px solid ${p.border}`,
                    backgroundColor: p.card,
                    borderRadius: '16px',
                  },
                  headerTitle: {
                    fontWeight: 500,
                    color: p.textPrimary,
                  },
                  headerSubtitle: {
                    color: p.textSecondary,
                  },
                  formButtonPrimary: {
                    backgroundColor: p.accent,
                    fontWeight: 500,
                    boxShadow: 'none',
                    '&:hover': {
                      backgroundColor: p.accent,
                      opacity: 0.92,
                    },
                  },
                  formFieldInput: {
                    borderColor: p.border,
                    backgroundColor: p.canvas,
                    color: p.textPrimary,
                  },
                  footerActionLink: {
                    color: p.accent,
                  },
                  identityPreviewEditButton: {
                    color: p.accent,
                  },
                },
              }}
              forceRedirectUrl="/portfolio"
              signInUrl="/login"
            />
          </div>

          <div
            style={{
              background: p.card,
              border: `1px solid ${p.border}`,
              borderRadius: 12,
              padding: 20,
              marginBottom: 20,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -40,
                right: -40,
                width: 120,
                height: 120,
                borderRadius: '50%',
                background: withAlpha(p.accent, 0.06),
                pointerEvents: 'none',
              }}
            />
            <p
              style={{
                fontSize: 13,
                color: p.textSecondary,
                textAlign: 'center',
                marginBottom: 14,
                position: 'relative',
              }}
            >
              What you get inside
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 14,
                position: 'relative',
              }}
            >
              {highlights.map((item) => (
                <div
                  key={item.text}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 13,
                    lineHeight: 1.4,
                    color: p.textSecondary,
                  }}
                >
                  <IconWell palette={p} tone="accent" size={28} radius={7}>
                    <AppIcon name={item.icon} color={p.accent} size={14} />
                  </IconWell>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <p
            style={{
              textAlign: 'center',
              fontSize: 13,
              lineHeight: 1.55,
              color: p.textSecondary,
            }}
          >
            By signing up, you agree to our Terms of Service.
          </p>
        </div>
      </main>
    </div>
  );
};

export default SignupPage;
