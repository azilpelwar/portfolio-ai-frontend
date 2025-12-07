import React, { useState, useEffect } from 'react';
import { User, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCurrency } from '../../contexts/CurrencyContext';
import { formatCurrency } from '../../utils/formatters';

const FamilyMemberCard = ({ member }) => {
  const navigate = useNavigate();
  const { displayCurrency, convertAmount } = useCurrency();
  const [convertedTotal, setConvertedTotal] = useState(0);

  // Convert total to display currency
  useEffect(() => {
    if (!member.totalValue) {
      setConvertedTotal(0);
      return;
    }
    
    let total = 0;
    for (const [currency, amount] of Object.entries(member.totalValue)) {
      if (amount > 0) {
        total += convertAmount(amount, currency, displayCurrency);
      }
    }
    setConvertedTotal(total);
  }, [member.totalValue, displayCurrency, convertAmount]);

  const getRelationLabel = (relation) => {
    const labels = {
      self: 'You',
      spouse: 'Spouse',
      child: 'Child',
      parent: 'Parent',
      sibling: 'Sibling',
      other: 'Family Member'
    };
    return labels[relation] || relation;
  };

  const getRelationColor = (relation) => {
    const colors = {
      self: 'bg-blue-100 text-blue-700',
      spouse: 'bg-purple-100 text-purple-700',
      child: 'bg-green-100 text-green-700',
      parent: 'bg-orange-100 text-orange-700',
      sibling: 'bg-pink-100 text-pink-700',
      other: 'bg-gray-100 text-gray-700'
    };
    return colors[relation] || colors.other;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
            <span className={`text-xs px-2 py-1 rounded-full ${getRelationColor(member.relation)}`}>
              {getRelationLabel(member.relation)}
            </span>
          </div>
        </div>
      </div>

      {/* Portfolio Value */}
      <div className="mb-4">
        <p className="text-3xl font-bold text-gray-900">
          {formatCurrency(convertedTotal, displayCurrency)}
        </p>
        <p className="text-sm text-gray-500">Total portfolio value ({displayCurrency})</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-2xl font-semibold text-gray-900">{member.portfolios}</p>
          <p className="text-xs text-gray-500">Portfolio{member.portfolios !== 1 ? 's' : ''}</p>
        </div>
        <div>
          <p className="text-2xl font-semibold text-gray-900">{member.holdings}</p>
          <p className="text-xs text-gray-500">Holding{member.holdings !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* View Details Button */}
      <button
        onClick={() => navigate('/portfolio')}
        className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
      >
        View Details
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default FamilyMemberCard;

