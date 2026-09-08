import React from 'react';

/** @deprecated Prefer PageShell from src/design/PageShell.js */
export const PageWrapper = ({ children, className = '' }) => {
  return <div className={`animate-fade-in ${className}`}>{children}</div>;
};

export default PageWrapper;
