import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = {
  USD: '#3b82f6',
  CAD: '#ef4444',
  INR: '#f59e0b',
  default: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']
};

const AllocationCharts = ({ allocation }) => {
  if (!allocation) return null;

  const { byCurrency, byBroker, byAccountType } = allocation;

  const renderPieChart = (data, dataKey, nameKey, title) => {
    if (!data || data.length === 0) return null;

    // Calculate percentages for labels
    const total = data.reduce((sum, item) => sum + (item[dataKey] || 0), 0);
    const dataWithPercentages = data.map(item => ({
      ...item,
      percentage: total > 0 ? ((item[dataKey] || 0) / total * 100).toFixed(1) : 0
    }));

    return (
      <div>
        <h3 className="text-sm font-medium text-neutral-700 mb-4 text-center">{title}</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={dataWithPercentages}
              dataKey={dataKey}
              nameKey={nameKey}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({ percentage }) => `${percentage}%`}
            >
              {dataWithPercentages.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry[nameKey]] || COLORS.default[index % COLORS.default.length]} 
                />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h2 className="text-xl font-semibold text-neutral-900 mb-6">Allocation Breakdown</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {renderPieChart(byCurrency, 'value', 'currency', 'By Currency')}
        {renderPieChart(byBroker, 'value', 'broker', 'By Broker')}
        {renderPieChart(byAccountType, 'value', 'type', 'By Account Type')}
      </div>
    </div>
  );
};

export default AllocationCharts;

