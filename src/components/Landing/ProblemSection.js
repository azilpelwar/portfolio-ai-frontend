import React from 'react';
import { Link2, FileSpreadsheet, TrendingDown, Users } from 'lucide-react';

const ProblemSection = () => {
  const problems = [
    {
      icon: Link2,
      title: "Multiple broker accounts scattered everywhere",
      description: "TD Ameritrade here, Questrade there, Zerodha somewhere else..."
    },
    {
      icon: FileSpreadsheet,
      title: "Manual tracking in spreadsheets",
      description: "Hours wasted updating prices and calculating totals"
    },
    {
      icon: TrendingDown,
      title: "No idea if you're actually winning",
      description: "Hard to know if your strategy is working across currencies"
    },
    {
      icon: Users,
      title: "Family wealth is fragmented",
      description: "Can't see the complete financial picture for your household"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-neutral-50 via-neutral-100 to-neutral-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 right-20 w-72 h-72 bg-red-200 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-xs font-semibold mb-4 border border-red-100">
            The Problem
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 mb-4 leading-tight">
            The Challenge of Modern Investing
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            As global investors, we face unique challenges that traditional tools can't solve
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {problems.map((problem, index) => {
            const Icon = problem.icon;
            return (
              <div
                key={index}
                className="
                  bg-white rounded-xl border border-neutral-200
                  p-6
                  hover:shadow-lg hover:border-red-300
                  transform hover:-translate-y-1
                  transition-all duration-300 ease-out
                  group
                  relative overflow-hidden
                  animate-fade-in
                "
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Left border accent */}
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-red-400 to-orange-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="flex items-start gap-4 relative">
                  <div className="flex-shrink-0">
                    <div className="
                      w-10 h-10 rounded-lg
                      bg-gradient-to-br from-red-100 to-orange-100
                      flex items-center justify-center
                      group-hover:from-red-500 group-hover:to-orange-500
                      transition-all duration-300
                    ">
                      <Icon className="
                        w-5 h-5 text-red-600
                        group-hover:text-white
                        transition-colors duration-300
                      " />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="
                      text-base font-bold text-neutral-900 mb-2
                      group-hover:text-red-700
                      transition-colors duration-300
                    ">
                      {problem.title}
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {problem.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center">
          <div className="
            inline-flex items-center gap-3 
            px-6 py-3 
            bg-gradient-to-r from-primary-600 to-accent-600 
            rounded-xl shadow-lg
            transform hover:scale-[1.02]
            transition-all duration-300
            group
            cursor-pointer
            animate-fade-in
          ">
            <span className="text-lg font-bold text-white">We built CapitalPulse to solve this</span>
            <span className="text-white text-xl transform group-hover:translate-x-1 transition-transform duration-300">→</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;

