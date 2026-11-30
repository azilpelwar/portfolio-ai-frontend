import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

export const Input = ({ label, error, icon, className = '', ...props }: InputProps) => {
  return (
    <div className="space-y-2 relative">
      {label && (
        <label className="text-[13px] font-medium text-cp-muted block">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cp-muted z-10">
            {icon}
          </div>
        )}
        <input
          className={`
            w-full px-3.5 py-3 ${icon ? 'pl-10' : ''}
            bg-cp-canvas
            border border-cp-border rounded-cp
            text-cp-text placeholder:text-cp-muted
            text-[15px] font-normal
            transition-colors duration-200
            focus:outline-none focus:border-cp-accent
            ${error ? 'border-cp-loss' : 'hover:border-cp-border-strong'}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-sm text-cp-loss font-medium">{error}</p>}
    </div>
  );
};

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options?: SelectOption[];
}

export const Select = ({ options, label, className = '', ...props }: SelectProps) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-[13px] font-medium text-cp-muted block">{label}</label>
      )}
      <select
        className={`
          w-full px-3.5 py-3
          bg-cp-canvas
          border border-cp-border hover:border-cp-border-strong
          rounded-cp
          text-cp-text text-[15px]
          transition-colors duration-200
          focus:outline-none focus:border-cp-accent
          cursor-pointer
          ${className}
        `}
        {...props}
      >
        {options?.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

interface ToggleProps {
  enabled: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}

export const Toggle = ({ enabled, onChange, label }: ToggleProps) => {
  return (
    <div className="flex items-center gap-3">
      {label && <label className="text-[13px] font-medium text-cp-muted">{label}</label>}
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`
          relative inline-flex h-6 w-11 items-center rounded-full
          transition-colors duration-200 ease-in-out
          focus:outline-none
          ${enabled ? 'bg-cp-accent' : 'bg-cp-border-strong'}
        `}
        aria-pressed={enabled}
      >
        <span
          className={`
            inline-block h-4 w-4 transform rounded-full bg-white
            transition-transform duration-200 ease-in-out
            ${enabled ? 'translate-x-6' : 'translate-x-1'}
          `}
        />
      </button>
    </div>
  );
};

export default Input;
