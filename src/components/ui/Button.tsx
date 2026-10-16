import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  loading?: boolean;
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  loading,
  className = '',
  ...props
}: ButtonProps) => {
  const baseStyles =
    'font-medium rounded-cp transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-cp-accent text-white hover:opacity-90',
    secondary:
      'bg-transparent text-cp-text border border-cp-border hover:border-primary-300',
    ghost: 'text-cp-muted hover:text-cp-text hover:bg-cp-canvas',
    danger: 'bg-cp-loss text-white hover:opacity-90',
    accent: 'bg-cp-gain text-white hover:opacity-90',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-5 py-2.5 text-[15px]',
    lg: 'px-6 py-3.5 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
};

export default Button;
