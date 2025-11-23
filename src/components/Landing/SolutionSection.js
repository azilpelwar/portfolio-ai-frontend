import React from 'react';
import { Link2, RefreshCw, Bot } from 'lucide-react';

const SolutionSection = () => {
  const steps = [
    {
      number: 1,
      icon: Link2,
      title: "Connect Your Brokers",
      description: "Link TD Ameritrade, Questrade, Zerodha, and 15,000+ other brokers in seconds with secure OAuth. No passwords needed."
    },
    {
      number: 2,
      icon: RefreshCw,
      title: "Auto-Sync Holdings",
      description: "Your entire portfolio updates automatically. Every stock, every price, every currency. Real-time. Always accurate."
    },
    {
      number: 3,
      icon: Bot,
      title: "Get AI Insights",
      description: 'Ask your AI portfolio manager anything: "What\'s my best stock?" "Should I rebalance?" "How\'s my family doing?"'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-white to-neutral-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-50/30 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-xs font-semibold mb-4 border border-primary-100">
            How It Works
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 mb-4 leading-tight">
            One Platform for Your Global Portfolio
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Connect all your investments, track across currencies, and manage everything from a single dashboard
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="
                  bg-white rounded-xl border border-neutral-200 p-6
                  hover:shadow-lg hover:border-primary-300
                  transform hover:-translate-y-1
                  transition-all duration-300 ease-out
                  group
                  relative
                  animate-fade-in
                "
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Top accent bar */}
                <div className="absolute top-0 left-6 right-6 h-1 bg-gradient-to-r from-primary-400 to-accent-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                {/* Icon and Header in same row */}
                <div className="flex items-center gap-3 mb-4">
                  {/* Icon */}
                  <div className="
                    w-12 h-12 bg-gradient-to-br from-primary-50 to-accent-50
                    rounded-lg flex items-center justify-center
                    group-hover:from-primary-100 group-hover:to-accent-100
                    transition-all duration-300
                    border border-primary-100 group-hover:border-primary-200
                    flex-shrink-0
                  ">
                    <Icon className="
                      w-6 h-6 text-primary-600
                      transform group-hover:scale-110
                      transition-transform duration-300
                    " />
                  </div>
                  
                  <h3 className="
                    text-lg font-bold text-neutral-900
                    group-hover:text-primary-700
                    transition-colors duration-300
                  ">
                    {step.title}
                  </h3>
                </div>
                
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;

