import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  interactive?: boolean;
}

export const Card = ({
  children,
  hover = false,
  interactive = false,
  className = '',
  ...props
}: CardProps) => {
  const baseStyles = 'bg-cp-card rounded-cp-md border border-cp-border p-6';
  const hoverStyles = hover
    ? 'transition-colors duration-200 hover:border-primary-300'
    : '';
  const interactiveStyles = interactive
    ? 'cursor-pointer transition-colors duration-200 hover:border-primary-300'
    : '';

  return (
    <div className={`${baseStyles} ${hoverStyles} ${interactiveStyles} ${className}`} {...props}>
      {children}
    </div>
  );
};

interface StatsCardProps {
  title: ReactNode;
  value: ReactNode;
  change?: ReactNode;
  icon?: ReactNode;
  trend?: 'up' | 'down';
}

export const StatsCard = ({ title, value, change, icon, trend = 'up' }: StatsCardProps) => {
  return (
    <Card className="group">
      <div className="flex items-center justify-between mb-4">
        <div className="text-[13px] font-medium text-cp-muted">{title}</div>
        {icon && (
          <div className="w-9 h-9 rounded-[9px] border border-cp-accent-border bg-cp-accent-soft flex items-center justify-center text-cp-accent">
            {icon}
          </div>
        )}
      </div>
      <div className="text-3xl font-medium text-cp-text mb-1 tabular-nums tracking-tight">
        {value}
      </div>
      {change && (
        <div
          className={`text-sm font-medium tabular-nums ${
            trend === 'up' ? 'text-cp-gain' : 'text-cp-loss'
          }`}
        >
          {change}
        </div>
      )}
    </Card>
  );
};

export default Card;
