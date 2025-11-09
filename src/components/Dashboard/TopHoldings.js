import React from 'react';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TopHoldings = ({ holdings }) => {
  const navigate = useNavigate();

  // Sort holdings by current value and take top 5
  const topHoldings = [...(holdings || [])]
    .sort((a, b) => (b.currentValue || 0) - (a.currentValue || 0))
    .slice(0, 5);

  const calculateGainLoss = (holding) => {
    if (!holding.currentValue || !holding.totalInvested) return null;
    const gain = holding.currentValue - holding.totalInvested;
    const percentage = (gain / holding.totalInvested) * 100;
    return { gain, percentage };
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Top Holdings</h2>
        <button
          onClick={() => navigate('/portfolio')}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
        >
          View All
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {topHoldings.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No holdings to display</p>
      ) : (
        <div className="space-y-3">
          {topHoldings.map((holding, index) => {
            const gainLoss = calculateGainLoss(holding);
            const isPositive = gainLoss && gainLoss.gain >= 0;

            return (
              <div
                key={holding.symbol || index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => navigate('/portfolio')}
              >
                <div className="flex items-center gap-3">
                  <div className="text-lg font-bold text-gray-400">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{holding.symbol}</p>
                    <p className="text-sm text-gray-500">
                      {holding.shares} shares @ {holding.currency}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ${holding.currentValue?.toLocaleString() || holding.totalInvested?.toLocaleString()}
                  </p>
                  {gainLoss && (
                    <div className={`flex items-center gap-1 text-sm ${
                      isPositive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {isPositive ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      <span>
                        {isPositive ? '+' : ''}{gainLoss.percentage.toFixed(2)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TopHoldings;

