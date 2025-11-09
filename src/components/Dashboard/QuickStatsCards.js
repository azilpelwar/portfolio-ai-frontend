import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Users, Activity } from 'lucide-react';

const QuickStatsCards = ({ portfolioData }) => {
  // Calculate total portfolio value across all currencies (in USD equivalent)
  const getTotalValue = () => {
    if (!portfolioData?.totalValue) return 0;
    // Simple conversion: assume 1 CAD = 0.75 USD, 1 INR = 0.012 USD
    const usd = portfolioData.totalValue.USD || 0;
    const cad = (portfolioData.totalValue.CAD || 0) * 0.75;
    const inr = (portfolioData.totalValue.INR || 0) * 0.012;
    return usd + cad + inr;
  };

  // Calculate today's change from performance data
  const todaysChange = portfolioData?.performance?.dailyChange?.USD || 0;
  const todaysChangePercent = portfolioData?.performance?.dailyChange?.USD 
    ? ((todaysChange / (getTotalValue() - todaysChange)) * 100) || 0
    : 0;
  const isPositive = todaysChange >= 0;

  const totalValue = getTotalValue();
  const holdingsCount = portfolioData?.holdings?.length || 0;

  const stats = [
    {
      id: 1,
      label: 'Total Portfolio',
      value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: 'Across all currencies',
      icon: DollarSign,
      bgColor: 'bg-primary-50',
      iconColor: 'text-primary-600'
    },
    {
      id: 2,
      label: 'Total Holdings',
      value: holdingsCount,
      subtext: 'Across all portfolios',
      icon: Users,
      bgColor: 'bg-accent-50',
      iconColor: 'text-accent-600'
    },
    {
      id: 3,
      label: "Today's Change",
      value: `${isPositive ? '+' : ''}$${Math.abs(todaysChange).toLocaleString()}`,
      subtext: `${isPositive ? '+' : ''}${todaysChangePercent.toFixed(2)}%`,
      icon: isPositive ? TrendingUp : TrendingDown,
      bgColor: isPositive ? 'bg-accent-50' : 'bg-red-50',
      iconColor: isPositive ? 'text-accent-600' : 'text-red-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.id}
            className="
              bg-gradient-to-br from-white to-neutral-50
              rounded-xl
              border border-neutral-200
              p-6
              shadow-sm hover:shadow-xl
              transform hover:-translate-y-2
              transition-all duration-300
              group
              relative overflow-hidden
              animate-fade-in
            "
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Animated background gradient */}
            <div className="
              absolute inset-0 
              bg-gradient-to-br from-primary-50/50 to-accent-50/50
              opacity-0 group-hover:opacity-100
              transition-opacity duration-500
            " />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">
                  {stat.label}
                </div>
                {/* Icon with animation */}
                <div className={`
                  w-12 h-12
                  rounded-xl bg-gradient-to-br ${stat.bgColor === 'bg-primary-50' ? 'from-primary-100 to-accent-100' : stat.bgColor === 'bg-accent-50' ? 'from-accent-100 to-primary-100' : 'from-red-100 to-orange-100'}
                  flex items-center justify-center
                  transform group-hover:scale-110 group-hover:rotate-6
                  transition-all duration-300
                  shadow-sm group-hover:shadow-md
                `}>
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
              
              {/* Animated number */}
              <div className="
                text-3xl font-bold text-neutral-900 mb-3
                group-hover:text-primary-600
                transition-colors duration-300
              ">
                {stat.value}
              </div>
              
              {/* Change indicator with animation */}
              <div className="
                inline-flex items-center gap-1
                px-3 py-1 rounded-full
                bg-accent-50 text-accent-700 border border-accent-200
                text-xs font-semibold
                transform group-hover:scale-105
                transition-transform duration-200
              ">
                <span>{stat.label === "Today's Change" ? (stat.value.startsWith('+') ? '↗' : '↘') : '•'}</span>
                <span>{stat.subtext}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default QuickStatsCards;

