import React from 'react';
import { AppIcon } from '../../design/Icons';
import { IconWell } from '../../design/IconWell';
import { lightPalette } from '../../design/tokens';

const EmptyState = ({
  iconName = 'wallet',
  title = 'No data available',
  description = 'Get started by adding some data',
  action = null,
  className = '',
}) => {
  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="inline-flex mb-4">
        <IconWell palette={lightPalette} tone="muted" size={56} radius={12}>
          <AppIcon name={iconName} color={lightPalette.textSecondary} size={24} />
        </IconWell>
      </div>
      <h3 className="text-lg font-medium text-cp-text mb-2 tracking-tight">{title}</h3>
      <p className="text-cp-muted mb-4 max-w-sm mx-auto text-[15px] leading-relaxed">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
