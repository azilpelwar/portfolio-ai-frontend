import React from 'react';
import { AppIcon } from '../../design/Icons';
import { lightPalette } from '../../design/tokens';

const PortfolioSelector = ({ portfolios, selectedId, onChange }) => {
  // For now, use a simple default portfolio until multi-portfolio support is added
  const defaultPortfolios = portfolios || [
    { id: 1, name: 'My Growth Portfolio', isDefault: true }
  ];

  const selected = defaultPortfolios.find(p => p.id === selectedId) || defaultPortfolios[0];
  const p = lightPalette;

  return (
    <div className="relative inline-block">
      <select
        value={selected.id}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="appearance-none bg-cp-card border border-cp-border rounded-cp px-4 py-2 pr-10 text-cp-text font-medium focus:outline-none focus:border-cp-accent cursor-pointer text-sm"
      >
        {defaultPortfolios.map(portfolio => (
          <option key={portfolio.id} value={portfolio.id}>
            {portfolio.name}
          </option>
        ))}
      </select>
      <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <AppIcon name="chevronDown" size={18} color={p.textSecondary} />
      </span>
    </div>
  );
};

export default PortfolioSelector;
