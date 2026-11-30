import type { ReactNode } from 'react';
import { AppIcon } from '@/design/Icons';

type AlertVariant = 'error' | 'success' | 'info';

interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  /** Optional action (e.g. Try again link) rendered below message. */
  action?: ReactNode;
  className?: string;
  /** When true, use cp-card + cp-border style (BankAccountsPage). */
  muted?: boolean;
  withIcon?: boolean;
}

const variantClasses: Record<AlertVariant, string> = {
  error: 'bg-cp-loss-soft border border-cp-loss-border rounded-cp-md',
  success: 'bg-cp-canvas border border-cp-border rounded-cp-md',
  info: 'bg-cp-canvas border border-cp-border rounded-cp-md',
};

const textClasses: Record<AlertVariant, string> = {
  error: 'text-cp-loss font-medium',
  success: 'text-cp-text font-medium',
  info: 'text-cp-muted font-medium',
};

/** Error/success/info boxes — class strings match pre-R12 call sites. */
export function Alert({
  variant = 'error',
  children,
  action,
  className = '',
  muted = false,
  withIcon = false,
}: AlertProps) {
  const box = muted
    ? 'bg-cp-card border border-cp-border rounded-cp-md'
    : variantClasses[variant];

  if (withIcon || muted) {
    return (
      <div className={`p-4 flex items-start gap-3 ${box} ${className}`}>
        <AppIcon name="comment" size={18} className="text-cp-loss flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className={muted ? 'text-sm text-cp-loss' : textClasses[variant]}>{children}</div>
          {action}
        </div>
      </div>
    );
  }

  return (
    <div className={`mb-6 p-4 ${box} ${className}`}>
      <div className={textClasses[variant]}>{children}</div>
      {action}
    </div>
  );
}
