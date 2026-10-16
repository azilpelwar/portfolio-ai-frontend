import type { ReactNode } from 'react';
import type { BrokerConfig } from '@/types/broker';

interface BrokerCardHeaderProps {
  brokerConfig: BrokerConfig;
  logoSizeClass?: string;
  children?: ReactNode;
}

export function BrokerCardHeader({
  brokerConfig,
  logoSizeClass = 'w-10 h-10',
  children,
}: BrokerCardHeaderProps) {
  const logoTextClass = logoSizeClass.includes('w-12') ? 'text-base' : 'text-sm';
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        <div
          className={`${logoSizeClass} ${brokerConfig.colors.primary} rounded-cp flex items-center justify-center`}
        >
          <span className={`text-white font-medium ${logoTextClass}`}>{brokerConfig.logo}</span>
        </div>
        <div>
          <h3 className="text-lg font-medium text-cp-text tracking-tight">{brokerConfig.name}</h3>
          <p className="text-sm text-cp-muted">{brokerConfig.provider}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
