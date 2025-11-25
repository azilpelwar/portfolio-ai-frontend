import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PerformanceCharts = ({ performance }) => {
  if (!performance) return null;

  const { winners = [], losers = [] } = performance;

  const renderBarChart = (data, title, color) => {
    if (!data || data.length === 0) return null;

    return (
      <div>
        <h3 className={`text-sm font-medium mb-4 ${
          color === '#10b981' ? 'text-accent-700' : 'text-red-700'
        }`}>
          {title}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis type="category" dataKey="symbol" width={60} />
            <Tooltip 
              formatter={(value) => [`$${value.toLocaleString()}`, 'P&L']}
              labelStyle={{ color: '#374151' }}
            />
            <Bar dataKey="pnl" fill={color} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h2 className="text-xl font-semibold text-neutral-900 mb-6">Performance Analysis</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {renderBarChart(winners, 'Top Winners', '#10b981')}
        {renderBarChart(losers, 'Top Losers', '#ef4444')}
      </div>
    </div>
  );
};

export default PerformanceCharts;

