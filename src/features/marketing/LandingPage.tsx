import { useEffect, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { darkPalette, lightPalette } from '@/design/tokens';
import { useTheme } from '@/contexts/useTheme';
import {
  AiSection,
  CoverageAnalytics,
  FamilySection,
  Faq,
  Features,
  FinalCta,
  Footer,
  Hero,
  HowItWorks,
  NetWorthDemo,
  Problem,
  ProductTour,
  PromptsAndCaps,
  Roadmap,
  Security,
} from '@/features/marketing/sections';

interface LandingPageProps {
  onNavigate?: (page: string) => void;
}

const LandingPage = ({ onNavigate }: LandingPageProps) => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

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

  const btnPrimary: CSSProperties = {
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

  const btnSecondary: CSSProperties = {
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

  const chrome = {
    p,
    isDark,
    mounted,
    openFaqIndex,
    setOpenFaqIndex,
    handleJoinWaitlist,
    scrollToHow,
    btnPrimary,
    btnSecondary,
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
      <Hero {...chrome} />
      <ProductTour {...chrome} />
      <Problem />
      <NetWorthDemo {...chrome} />
      <Features {...chrome} />
      <HowItWorks {...chrome} />
      <FamilySection {...chrome} />
      <AiSection {...chrome} />
      <PromptsAndCaps {...chrome} />
      <CoverageAnalytics {...chrome} />
      <Roadmap {...chrome} />
      <Security {...chrome} />
      <Faq {...chrome} />
      <FinalCta {...chrome} />
      <Footer {...chrome} />
    </div>
  );
};

export default LandingPage;
