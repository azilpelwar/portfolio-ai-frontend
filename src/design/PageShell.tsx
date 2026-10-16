import type { ReactNode } from 'react';

/**
 * Quiet authenticated page shell — canvas background, max-width content.
 */
interface PageShellProps {
  children?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function PageShell({
  children,
  title,
  description,
  actions,
  className = '',
  contentClassName = '',
}: PageShellProps) {
  return (
    <div className={`min-h-screen bg-cp-canvas animate-fade-in ${className}`}>
      {(title || actions) && (
        <header className="border-b border-cp-border bg-cp-card">
          <div className="max-w-cp mx-auto px-6 py-6 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              {title && (
                <h1 className="text-[28px] sm:text-[30px] font-medium text-cp-text tracking-tight">
                  {title}
                </h1>
              )}
              {description && (
                <p className="mt-1.5 text-[15px] text-cp-muted leading-relaxed max-w-2xl">
                  {description}
                </p>
              )}
            </div>
            {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
          </div>
        </header>
      )}
      <div className={`max-w-cp mx-auto px-6 py-8 ${contentClassName}`}>{children}</div>
    </div>
  );
}

export default PageShell;
