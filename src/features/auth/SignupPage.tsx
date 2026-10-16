import { SignUp } from '@clerk/clerk-react';
import { getPalette } from '@/design/tokens';
import { useSystemTheme } from '@/hooks/useSystemTheme';
import { getClerkAppearance } from '@/design/clerkAppearance';
import { AuthLayout } from '@/features/auth/AuthLayout';

const SignupPage = () => {
  const [theme] = useSystemTheme();
  const p = getPalette(theme);

  return (
    <AuthLayout
      title="Create account"
      subtitle="Start tracking your household portfolio in one place."
      highlightsMarginBottom={20}
      footer={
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
      }
    >
      <SignUp
        appearance={getClerkAppearance(p)}
        forceRedirectUrl="/portfolio"
        signInUrl="/login"
      />
    </AuthLayout>
  );
};

export default SignupPage;
