import React from 'react';
import { CheckCircle, Globe, Users, Target } from 'lucide-react';

const PersonasSection = () => {
  const personas = [
    {
      icon: Globe,
      iconColor: "text-primary-600",
      bgColor: "bg-primary-100",
      title: "Global Investors",
      description: "Managing investments across US, Canada, and India? We consolidate everything in one dashboard with real-time currency conversion.",
      checkmarks: [
        "Multi-country portfolios",
        "Currency hedging",
        "Tax optimization"
      ]
    },
    {
      icon: Users,
      iconColor: "text-accent-600",
      bgColor: "bg-accent-100",
      title: "Growing Families",
      description: "Track investments for parents, kids' education funds, and joint accounts. See your complete household net worth at a glance.",
      checkmarks: [
        "Family wealth overview",
        "Individual portfolios",
        "Financial education"
      ]
    },
    {
      icon: Target,
      iconColor: "text-accent-600",
      bgColor: "bg-accent-100",
      title: "Active Traders",
      description: "Multiple broker accounts? We sync them all automatically so you always know your real-time position across platforms.",
      checkmarks: [
        "Multi-broker support",
        "Real-time updates",
        "Performance analytics"
      ]
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-primary-50 via-accent-50/30 to-neutral-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-300 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1.5 bg-primary-100 text-primary-700 rounded-full text-xs font-semibold mb-4 border border-primary-200">
            Who It's For
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 mb-4 leading-tight">
            Perfect for...
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Designed for investors who need more than basic tools
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {personas.map((persona, index) => {
            const Icon = persona.icon;
            return (
              <div
                key={index}
                className="
                  bg-white rounded-xl p-6 
                  border border-neutral-200 
                  hover:border-primary-300 
                  hover:shadow-lg 
                  transform hover:-translate-y-1
                  transition-all duration-300 ease-out
                  group
                  relative
                  animate-fade-in
                "
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Top accent on hover */}
                <div className="absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-primary-400 to-accent-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10">
                  {/* Icon and Header in same row */}
                  <div className="flex items-center gap-3 mb-4">
                    {/* Icon */}
                    <div className={`
                      flex w-12 h-12 ${persona.bgColor} 
                      rounded-lg items-center justify-center 
                      transform group-hover:scale-110
                      transition-transform duration-300
                      border border-neutral-100
                      flex-shrink-0
                    `}>
                      <Icon className={`w-6 h-6 ${persona.iconColor} transition-transform duration-300`} />
                    </div>
                    
                    <h3 className="
                      text-lg font-bold text-neutral-900
                      group-hover:text-primary-700
                      transition-colors duration-300
                    ">
                      {persona.title}
                    </h3>
                  </div>
                  
                  <p className="text-sm text-neutral-600 leading-relaxed mb-4 text-left md:text-center">
                    {persona.description}
                  </p>
                  
                  <div className="space-y-2">
                    {persona.checkmarks.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="
                          flex items-start
                          transform group-hover:translate-x-0.5
                          transition-transform duration-200
                        "
                      >
                        <CheckCircle className="
                          w-4 h-4 text-accent-600 mr-2 flex-shrink-0 mt-0.5
                          transform group-hover:scale-110
                          transition-transform duration-200
                        " />
                        <span className="text-sm text-neutral-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PersonasSection;

