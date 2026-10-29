import type { ReactNode } from 'react';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children?: ReactNode;
  className?: string;
}

export const Badge = ({ variant = 'neutral', children, className = '' }: BadgeProps) => {
  const variants: Record<BadgeVariant, string> = {
    success: 'bg-accent-50 text-accent-700 border-accent-200',
    warning: 'bg-neutral-100 text-cp-muted border-cp-border',
    error: 'bg-cp-loss-soft text-cp-loss border-cp-loss-border',
    info: 'bg-cp-accent-soft text-cp-accent border-cp-accent-border',
    neutral: 'bg-cp-canvas text-cp-muted border-cp-border',
  };

  return (
    <span
      className={`
      inline-flex items-center gap-1
      px-2.5 py-1
      rounded-md
      border
      text-[11px] font-medium tracking-wide
      ${variants[variant] || variants.neutral}
      ${className}
    `}
    >
      {children}
    </span>
  );
};

export default Badge;
