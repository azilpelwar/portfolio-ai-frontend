import type { ComponentProps } from 'react';
import { SignIn } from '@clerk/clerk-react';
import { withAlpha, type Palette } from '@/design/tokens';

type ClerkAppearance = NonNullable<ComponentProps<typeof SignIn>['appearance']>;

/**
 * App-wide Clerk variables (UserButton popover, modals) for the active theme.
 * Passed to <ClerkProvider appearance>; SignIn/SignUp layer getClerkAppearance on top.
 */
export function getClerkThemeVariables(p: Palette): ClerkAppearance {
  return {
    variables: {
      colorPrimary: p.accent,
      colorDanger: p.loss,
      colorSuccess: p.gain,
      colorNeutral: p.textPrimary,
      colorForeground: p.textPrimary,
      colorPrimaryForeground: '#ffffff',
      colorMutedForeground: p.textSecondary,
      colorMuted: p.canvas,
      colorBackground: p.card,
      colorInput: p.canvas,
      colorInputForeground: p.textPrimary,
      colorBorder: p.border,
      colorRing: p.accent,
      colorShadow: 'transparent',
      borderRadius: '10px',
      fontFamily: "'Inter', system-ui, sans-serif",
    },
  };
}

/** Clerk SignIn/SignUp appearance mapped to CapitalPulse palette tokens. */
export function getClerkAppearance(p: Palette): ClerkAppearance {
  return {
    variables: {
      colorPrimary: p.accent,
      colorDanger: p.loss,
      colorSuccess: p.gain,
      colorNeutral: p.textPrimary,
      colorForeground: p.textPrimary,
      colorPrimaryForeground: '#ffffff',
      colorMutedForeground: p.textSecondary,
      colorMuted: p.canvas,
      colorBackground: p.card,
      colorInput: p.canvas,
      colorInputForeground: p.textPrimary,
      colorBorder: p.border,
      colorRing: p.accent,
      colorShadow: 'transparent',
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
      cardBox: {
        boxShadow: 'none',
        backgroundColor: 'transparent',
      },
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
      socialButtonsBlockButton: {
        backgroundColor: p.canvas,
        border: `1px solid ${p.border}`,
        color: p.textPrimary,
        boxShadow: 'none',
      },
      socialButtonsBlockButtonText: {
        color: p.textPrimary,
        fontWeight: 500,
      },
      dividerLine: {
        backgroundColor: p.border,
      },
      dividerText: {
        color: p.textSecondary,
      },
      formFieldLabel: {
        color: p.textPrimary,
      },
      formFieldHintText: {
        color: p.textSecondary,
      },
      formFieldInput: {
        border: `1px solid ${p.border}`,
        backgroundColor: p.canvas,
        color: p.textPrimary,
        boxShadow: 'none',
      },
      formButtonPrimary: {
        backgroundColor: p.accent,
        color: '#ffffff',
        fontWeight: 500,
        boxShadow: 'none',
        '&:hover': {
          backgroundColor: p.accent,
          opacity: 0.92,
        },
      },
      footerActionLink: {
        color: p.accent,
      },
      footerActionText: {
        color: p.textSecondary,
      },
      identityPreviewEditButton: {
        color: p.accent,
      },
      identityPreviewText: {
        color: p.textPrimary,
      },
      formFieldInputShowPasswordButton: {
        color: p.textSecondary,
      },
      badge: {
        backgroundColor: p.canvas,
        color: p.textSecondary,
        boxShadow: `0 0 0 1px ${p.border}`,
      },
      alternativeMethodsBlockButton: {
        backgroundColor: p.canvas,
        border: `1px solid ${p.border}`,
        color: p.textPrimary,
        boxShadow: 'none',
      },
      otpCodeFieldInput: {
        backgroundColor: p.canvas,
        border: `1px solid ${p.border}`,
        color: p.textPrimary,
        boxShadow: 'none',
      },
      selectButton: {
        backgroundColor: p.canvas,
        borderColor: p.border,
        color: p.textPrimary,
      },
      formFieldSuccessText: {
        color: p.gain,
      },
      formFieldErrorText: {
        color: p.loss,
      },
      alert: {
        backgroundColor: withAlpha(p.loss, 0.1),
        border: `1px solid ${withAlpha(p.loss, 0.28)}`,
        color: p.textPrimary,
      },
    },
  };
}
