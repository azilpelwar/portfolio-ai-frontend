import React from 'react';

export const Card = ({
  children,
  hover = false,
  interactive = false,
  className = '',
  ...props
}) => {
  const baseStyles = "bg-white rounded-lg border border-neutral-200 p-6";
  const hoverStyles = hover ? "shadow-sm hover:shadow-lg hover-lift transition-all duration-300" : "";
  const interactiveStyles = interactive ? "cursor-pointer hover:border-primary-300 click-scale transition-all duration-200" : "";

  return (
    <div className={`${baseStyles} ${hoverStyles} ${interactiveStyles} ${className}`} {...props}>
      {children}
    </div>
  );
};

export const StatsCard = ({ title, value, change, icon, trend = 'up' }) => {
  return (
    <Card hover className="group">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-medium text-neutral-600">
          {title}
        </div>
        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center
                      group-hover:bg-primary-100 transition-colors duration-300">
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-neutral-900 mb-1">
        {value}
      </div>
      {change && (
        <div className={`text-sm font-medium ${
          trend === 'up' ? 'text-accent-500' : 'text-red-500'
        }`}>
          {change}
        </div>
      )}
    </Card>
  );
};

export default Card;
