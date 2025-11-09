import React from 'react';

export const Button = ({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  loading,
  className = '',
  ...props
}) => {
  const baseStyles = "font-semibold rounded-xl transition-all duration-200 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";

  const variants = {
    primary: "bg-primary-500 hover:bg-primary-600 text-white shadow-md hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]",
    secondary: "bg-white hover:bg-neutral-50 text-neutral-800 border-2 border-neutral-300 hover:border-neutral-400 shadow-sm hover:shadow-md transform hover:scale-[1.02] active:scale-[0.98]",
    ghost: "text-neutral-700 hover:text-primary-600 hover:bg-neutral-50 transform hover:scale-[1.02] active:scale-[0.98]",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-md hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]",
    accent: "bg-accent-500 hover:bg-accent-600 text-white shadow-md hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  const showShine = variant === 'primary' || variant === 'accent' || variant === 'danger';

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={loading}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {loading ? (
          <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            {icon && <span>{icon}</span>}
            {children}
          </>
        )}
      </span>
      {/* Shine effect on hover */}
      {showShine && !loading && (
        <span className="
          absolute inset-0 
          bg-gradient-to-r from-transparent via-white/20 to-transparent
          translate-x-[-100%] group-hover:translate-x-[100%]
          transition-transform duration-700 ease-in-out
        " />
      )}
    </button>
  );
};

export default Button;
