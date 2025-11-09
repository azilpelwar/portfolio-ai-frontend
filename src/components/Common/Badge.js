import React from 'react';

export const Badge = ({ variant = 'neutral', children, className = '' }) => {
  const variants = {
    success: 'bg-accent-50 text-accent-700 border-accent-200',
    warning: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    error: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-primary-50 text-primary-700 border-primary-200',
    neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  };

  return (
    <span className={`
      inline-flex items-center gap-1
      px-3 py-1
      rounded-full
      border
      text-xs font-semibold
      ${variants[variant] || variants.neutral}
      ${className}
    `}>
      {children}
    </span>
  );
};

export default Badge;
