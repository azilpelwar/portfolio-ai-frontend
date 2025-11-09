import React from 'react';

export const Input = ({ label, error, icon, className = '', ...props }) => {
  return (
    <div className="space-y-2 relative group">
      {label && (
        <label className="text-sm font-medium text-neutral-700">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="
            absolute left-4 top-1/2 -translate-y-1/2
            text-neutral-400 group-focus-within:text-primary-500
            transition-colors duration-200
            z-10
          ">
            {icon}
          </div>
        )}
        <input
          className={`
            w-full px-4 py-3 ${icon ? 'pl-11' : ''}
            bg-white
            border-2 rounded-xl
            text-neutral-900 placeholder:text-neutral-400
            font-medium
            transition-all duration-200
            focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500
            ${error
              ? 'border-red-500 focus:ring-red-100 focus:border-red-500'
              : 'border-neutral-300 hover:border-neutral-400'
            }
            ${className}
          `}
          {...props}
        />
        {/* Focus glow effect */}
        {!error && (
          <div className="
            absolute inset-0 rounded-xl
            bg-primary-500/10 opacity-0
            group-focus-within:opacity-100
            transition-opacity duration-300
            pointer-events-none
            -z-0
          " />
        )}
      </div>
      {error && (
        <p className="text-sm text-red-500 font-medium">{error}</p>
      )}
    </div>
  );
};

export const Select = ({ options, label, className = '', ...props }) => {
  return (
    <div className="space-y-2 relative group">
      {label && (
        <label className="text-sm font-medium text-neutral-700">
          {label}
        </label>
      )}
      <select
        className={`
          w-full px-4 py-3
          bg-white
          border-2 border-neutral-300 hover:border-neutral-400
          rounded-xl
          text-neutral-900
          font-medium
          transition-all duration-200
          focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500
          cursor-pointer
          ${className}
        `}
        {...props}
      >
        {options?.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {/* Focus glow effect */}
      <div className="
        absolute inset-0 rounded-xl
        bg-primary-500/10 opacity-0
        group-focus-within:opacity-100
        transition-opacity duration-300
        pointer-events-none
        -z-0
      " />
    </div>
  );
};

export const Toggle = ({ enabled, onChange, label }) => {
  return (
    <div className="flex items-center gap-3">
      {label && (
        <label className="text-sm font-medium text-neutral-700">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`
          relative inline-flex h-6 w-11 items-center rounded-full
          transition-colors duration-200 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
          ${enabled ? 'bg-primary-500' : 'bg-neutral-300'}
        `}
      >
        <span
          className={`
            inline-block h-4 w-4 transform rounded-full bg-white
            transition-transform duration-200 ease-in-out
            shadow-sm
            ${enabled ? 'translate-x-6' : 'translate-x-1'}
          `}
        />
      </button>
    </div>
  );
};

export default Input;
