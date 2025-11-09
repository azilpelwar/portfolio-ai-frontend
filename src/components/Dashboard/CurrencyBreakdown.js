import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const CurrencyBreakdown = ({ portfolioData }) => {
  if (!portfolioData?.totalValue) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 animate-fade-in">
        <h2 className="text-xl font-bold text-neutral-900 mb-4">Currency Breakdown</h2>
        <p className="text-neutral-500 text-center py-8">No data available</p>
      </div>
    );
  }

  const { totalValue } = portfolioData;

  // Prepare data for pie chart with design system colors
  const data = [
    { name: 'USD', value: totalValue.USD || 0, color: '#007AFF' },
    { name: 'CAD', value: totalValue.CAD || 0, color: '#00BFA5' },
    { name: 'INR', value: totalValue.INR || 0, color: '#FF9500' }
  ].filter(item => item.value > 0);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 animate-fade-in hover:shadow-md transition-shadow duration-300">
      <h2 className="text-xl font-bold text-neutral-900 mb-6">Currency Breakdown</h2>
      
      {data.length === 0 ? (
        <p className="text-neutral-500 text-center py-8">No holdings to display</p>
      ) : (
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Pie Chart */}
          <div className="w-full lg:w-1/2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  fill="#8884d8"
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={800}
                  animationEasing="ease-out"
                >
                  {data.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      className="
                        hover:opacity-80
                        transition-opacity duration-200
                        cursor-pointer
                      "
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '2px solid #E9ECEF',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    padding: '12px',
                  }}
                  itemStyle={{
                    color: '#1C1E26',
                    fontWeight: 600,
                  }}
                  formatter={(value) => `$${value.toLocaleString()}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend with Values */}
          <div className="w-full lg:w-1/2 space-y-3">
            {data.map((item) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;
              return (
                <div 
                  key={item.name} 
                  className="
                    flex items-center justify-between 
                    p-4 bg-neutral-50 rounded-xl 
                    hover:bg-neutral-100 
                    transition-colors duration-200
                    border border-neutral-200
                  "
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-5 h-5 rounded-lg shadow-sm"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-neutral-900">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-neutral-900">
                      ${item.value.toLocaleString()}
                    </p>
                    <p className="text-sm text-neutral-600 font-medium">{percentage.toFixed(1)}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CurrencyBreakdown;

