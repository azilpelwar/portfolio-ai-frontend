import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const FamilyAllocation = ({ familyData }) => {
  const [activeView, setActiveView] = useState('currency'); // currency, sector, risk

  if (!familyData?.allocation) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Family Allocation</h2>
        <p className="text-gray-500 text-center py-8">No allocation data available</p>
      </div>
    );
  }

  const { allocation } = familyData;

  // Color palettes for different views
  const colors = {
    currency: ['#3b82f6', '#10b981', '#f59e0b'],
    sector: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#6b7280'],
    risk: ['#10b981', '#f59e0b', '#ef4444']
  };

  // Get data based on active view
  const getChartData = () => {
    switch (activeView) {
      case 'currency':
        return allocation.byCurrency.map((item, idx) => ({
          name: item.currency,
          value: item.percentage,
          color: colors.currency[idx]
        }));
      case 'sector':
        return allocation.bySector.map((item, idx) => ({
          name: item.sector,
          value: item.percentage,
          color: colors.sector[idx]
        }));
      case 'risk':
        return allocation.byRisk.map((item, idx) => ({
          name: item.level,
          value: item.percentage,
          color: colors.risk[idx]
        }));
      default:
        return [];
    }
  };

  const chartData = getChartData();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Family Allocation</h2>

      {/* View Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveView('currency')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeView === 'currency'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Currency
        </button>
        <button
          onClick={() => setActiveView('sector')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeView === 'sector'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Sector
        </button>
        <button
          onClick={() => setActiveView('risk')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeView === 'risk'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Risk Level
        </button>
      </div>

      {/* Chart */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="w-full lg:w-1/2 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name} ${value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="w-full lg:w-1/2 space-y-3">
          {chartData.map((item) => (
            <div key={item.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium text-gray-900">{item.name}</span>
              </div>
              <span className="font-semibold text-gray-900">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FamilyAllocation;

