import React from 'react';
import { ChevronDown } from 'lucide-react';

const PortfolioSelector = ({ portfolios, selectedId, onChange }) => {
  // For now, use a simple default portfolio until multi-portfolio support is added
  const defaultPortfolios = portfolios || [
    { id: 1, name: 'My Growth Portfolio', isDefault: true }
  ];

  const selected = defaultPortfolios.find(p => p.id === selectedId) || defaultPortfolios[0];

  return (
    <div className="relative inline-block">
      <select
        value={selected.id}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="appearance-none bg-white border border-neutral-300 rounded-lg px-4 py-2 pr-10 text-neutral-900 font-medium focus:ring-2 focus:ring-primary-500 focus:border-primary-500 cursor-pointer"
      >
        {defaultPortfolios.map(portfolio => (
          <option key={portfolio.id} value={portfolio.id}>
            {portfolio.name}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400 pointer-events-none" />
    </div>
  );
};

export default PortfolioSelector;

