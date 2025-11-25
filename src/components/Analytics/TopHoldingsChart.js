import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];

const TopHoldingsChart = ({ holdings }) => {
  if (!holdings || holdings.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h2 className="text-xl font-semibold text-neutral-900 mb-6">Top Holdings by Value</h2>
      
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={holdings} layout="vertical" margin={{ left: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis type="category" dataKey="symbol" width={60} />
          <Tooltip 
            formatter={(value, name) => {
              if (name === 'value') return [`$${value.toLocaleString()}`, 'Value'];
              return value;
            }}
          />
          <Bar dataKey="value" fill="#3b82f6">
            {holdings.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopHoldingsChart;

