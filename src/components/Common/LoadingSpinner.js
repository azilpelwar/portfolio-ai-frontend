import React from 'react';

export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-[3px]',
    xl: 'w-12 h-12 border-4',
  };

  return (
    <div
      className={`${sizes[size]} border-cp-border border-t-cp-accent rounded-full animate-spin ${className}`}
    />
  );
};

export const PageLoader = ({ message = 'Loading...' }) => {
  return (
    <div className="min-h-screen bg-cp-canvas flex items-center justify-center">
      <div className="text-center">
        <LoadingSpinner size="xl" className="mx-auto mb-4" />
        <p className="text-cp-muted font-medium text-[15px]">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
