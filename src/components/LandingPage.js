import React from 'react';
import { DollarSign } from 'lucide-react';
import HeroSection from './Landing/HeroSection';
import ProblemSection from './Landing/ProblemSection';
import SolutionSection from './Landing/SolutionSection';
import BenefitsSection from './Landing/BenefitsSection';
import PersonasSection from './Landing/PersonasSection';
import FAQSection from './Landing/FAQSection';
import FinalCTASection from './Landing/FinalCTASection';

const LandingPage = ({ onNavigate }) => {
  const handleJoinWaitlist = () => {
    onNavigate('waitlist');
  };

  return (
    <div className="min-h-screen">
      {/* Navigation with enhanced styling */}
      <nav className="bg-white/90 backdrop-blur-lg border-b border-neutral-200/50 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex justify-start items-center h-14 sm:h-16">
            <div className="flex items-center gap-2 sm:gap-3 group cursor-pointer">
              <div className="
                w-8 h-8 sm:w-9 sm:h-9 rounded-lg 
                bg-gradient-to-br from-primary-500 to-accent-500 
                flex items-center justify-center 
                shadow-md
                transform group-hover:scale-110 group-hover:rotate-6
                transition-all duration-300
                relative overflow-hidden
              ">
                <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-white relative z-10" />
                <div className="
                  absolute inset-0
                  bg-gradient-to-r from-transparent via-white/30 to-transparent
                  translate-x-[-100%] group-hover:translate-x-[100%]
                  transition-transform duration-700
                "></div>
              </div>
              <span className="
                text-lg sm:text-xl font-bold text-neutral-900
                bg-gradient-to-r from-neutral-900 to-neutral-700
                bg-clip-text
                group-hover:from-primary-600 group-hover:to-accent-600
                transition-all duration-300
              ">CapitalPulse</span>
            </div>
          </div>
        </div>
      </nav>

      {/* All Sections */}
      <HeroSection onJoinWaitlist={handleJoinWaitlist} />
      <ProblemSection />
      <SolutionSection />
      <BenefitsSection />
      <PersonasSection />
      <FAQSection />
      <FinalCTASection onJoinWaitlist={handleJoinWaitlist} />

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-sm">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">CapitalPulse</span>
            </div>
            <div className="text-neutral-400 text-sm font-medium">
              © 2025 CapitalPulse. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
