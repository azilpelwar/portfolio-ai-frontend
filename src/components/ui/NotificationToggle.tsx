import type { ChangeEvent } from 'react';

interface NotificationToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (e?: ChangeEvent<HTMLInputElement>) => void;
}

/** Extracted from NotificationsSection (R12) — exact class strings preserved. */
export function NotificationToggle({
  label,
  description,
  checked,
  onChange,
}: NotificationToggleProps) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex-1 pr-4">
        <label className="text-sm font-medium text-cp-text">{label}</label>
        {description && <p className="text-xs text-cp-muted mt-1">{description}</p>}
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" checked={checked} onChange={onChange} className="sr-only peer" />
        <div className="w-11 h-6 bg-cp-border-strong peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-cp-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cp-accent" />
      </label>
    </div>
  );
}
