import React from 'react';
import { Globe, Bot, Link2, Users, BarChart3, Shield } from 'lucide-react';

const BenefitsSection = () => {
  const benefits = [
    {
      icon: Globe,
      iconColor: "text-blue-600",
      bgColor: "bg-blue-100",
      title: "Invest Globally, Track Locally",
      description: "US stocks, Canadian ETFs, Indian holdings—all in one view. Automatic currency conversion shows your true net worth.",
      detail: "USD • CAD • INR • 50+ currencies"
    },
    {
      icon: Bot,
      iconColor: "text-purple-600",
      bgColor: "bg-purple-100",
      title: "Your Personal AI Investment Advisor",
      description: "Chat with an AI that knows your entire portfolio. Get instant analysis, buy/sell suggestions, risk assessments, and market insights.",
      detail: "Coming Soon",
      badge: "🔥 Coming Soon",
      highlighted: true,
      example: {
        you: "Which stock is underperforming?",
        ai: "GOOGL is down 12% this quarter. Tech sector weakness. Consider rebalancing to defensive stocks."
      }
    },
    {
      icon: Link2,
      iconColor: "text-green-600",
      bgColor: "bg-green-100",
      title: "Never Manual Update Again",
      description: "Connect once, stay synced forever. Support for TD Ameritrade, Questrade, Zerodha, and 15,000+ brokers via Plaid and Kite.",
      detail: "15,000+ brokers supported"
    },
    {
      icon: Users,
      iconColor: "text-rose-600",
      bgColor: "bg-rose-100",
      title: "Manage Family Wealth Together",
      description: "Track portfolios for you, your spouse, and your kids. See consolidated net worth, individual performance, and teach children about investing.",
      detail: "Perfect for households with multiple investors"
    },
    {
      icon: BarChart3,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Know Exactly Where You Stand",
      description: "Performance tracking, gains/losses, currency breakdowns, sector allocation. Beautiful charts that actually make sense.",
      detail: "Real-time analytics"
    },
    {
      icon: Shield,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-100",
      title: "Bank-Level Security",
      description: "OAuth 2.0, encrypted data, read-only access. We never see your passwords or have permission to trade. You're always in control.",
      detail: "256-bit encryption • 2FA"
    }
  ];

  return (
    <section className="py-20 bg-white relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }}></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1.5 bg-accent-50 text-accent-700 rounded-full text-xs font-semibold mb-4 border border-accent-100">
            Features
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 mb-4 leading-tight">
            Everything you need to invest smarter
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Powerful tools designed for modern investors
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            // Map old colors to new design system
            const colorMap = {
              "text-blue-600": "text-primary-600",
              "bg-blue-100": "bg-primary-100",
              "text-purple-600": "text-accent-600",
              "bg-purple-100": "bg-accent-100",
              "text-green-600": "text-accent-600",
              "bg-green-100": "bg-accent-100",
            };
            const newIconColor = colorMap[benefit.iconColor] || benefit.iconColor;
            const newBgColor = colorMap[benefit.bgColor] || benefit.bgColor;
            
            return (
              <div
                key={index}
                className={`
                  bg-white rounded-xl border border-neutral-200 p-6
                  transition-all duration-300 ease-out
                  transform hover:-translate-y-1 hover:shadow-lg
                  group
                  relative overflow-hidden
                  animate-fade-in
                  ${
                    benefit.highlighted
                      ? 'border-accent-300 bg-gradient-to-br from-accent-50/50 to-primary-50/50 hover:border-accent-400'
                      : 'hover:border-primary-300'
                  }
                `}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Badge */}
                {benefit.badge && (
                  <div className="
                    inline-block px-2.5 py-1 
                    bg-accent-600 text-white text-xs font-semibold rounded-md mb-4
                    transform group-hover:scale-105
                    transition-transform duration-300
                  ">
                    {benefit.badge}
                  </div>
                )}
                
                {/* Icon and Header in same row */}
                <div className="flex items-center gap-3 mb-4">
                  {/* Icon */}
                  <div className={`
                    flex w-12 h-12 ${newBgColor} 
                    rounded-lg items-center justify-center
                    group-hover:scale-110
                    transition-transform duration-300
                    border border-neutral-100
                    flex-shrink-0
                  `}>
                    <Icon className={`
                      w-6 h-6 ${newIconColor}
                      transition-transform duration-300
                    `} />
                  </div>
                  
                  <h3 className={`
                    text-lg font-bold text-neutral-900
                    group-hover:text-primary-700
                    transition-colors duration-300
                  `}>
                    {benefit.title}
                  </h3>
                </div>
                
                <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                  {benefit.description}
                </p>
                
                {benefit.example && (
                  <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200 mb-4">
                    <div className="mb-3 flex items-start gap-2">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-neutral-300 flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-neutral-700">U</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-neutral-500 mb-1">You</div>
                        <p className="text-xs text-neutral-700 leading-relaxed">{benefit.example.you}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center">
                        <span className="text-xs font-bold text-white">AI</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-accent-600 mb-1">AI</div>
                        <p className="text-xs text-neutral-700 leading-relaxed">{benefit.example.ai}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-50 rounded-md text-xs font-semibold text-neutral-600 border border-neutral-200">
                  <div className="w-1.5 h-1.5 bg-accent-500 rounded-full"></div>
                  {benefit.detail}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;

