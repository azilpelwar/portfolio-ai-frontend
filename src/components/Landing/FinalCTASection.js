import React from 'react';
import { ArrowRight, CheckCircle } from 'lucide-react';

const FinalCTASection = ({ onJoinWaitlist }) => {
  return (
    <section className="py-20 bg-gradient-to-br from-neutral-900 via-primary-900 to-accent-900 relative overflow-hidden">
      {/* Animated background with physics */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-10 w-96 h-96 bg-primary-500 rounded-full filter blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-500 rounded-full filter blur-3xl animate-float-delayed"></div>
          <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-primary-400 rounded-full filter blur-3xl animate-float-slow"></div>
        </div>
      </div>
      
      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900/50 via-transparent to-accent-900/50 animate-gradient bg-[length:200%_200%]"></div>
      
      {/* Particle effect simulation */}
      <div className="absolute inset-0 opacity-10">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${4 + Math.random() * 4}s`,
            }}
          ></div>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to simplify your investment tracking?
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join the waitlist and be among the first to experience intelligent portfolio management
            across multiple currencies and brokers.
          </p>

          <button
            onClick={onJoinWaitlist}
            className="
              inline-flex items-center justify-center 
              px-6 sm:px-10 py-4 sm:py-5 min-h-[44px]
              bg-white text-primary-600 font-bold 
              rounded-xl 
              hover:bg-neutral-100 
              transition-all duration-300
              transform hover:scale-110 hover:-translate-y-1
              shadow-2xl hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)]
              text-base sm:text-lg mb-6
              relative overflow-hidden
              group
              animate-bounce-slow
            "
          >
            <span className="relative z-10 flex items-center">
              Join the Waitlist - It's Free
              <ArrowRight className="w-6 h-6 ml-3 transform group-hover:translate-x-1 transition-transform duration-300" />
            </span>
            {/* Shine effect */}
            <span className="
              absolute inset-0 
              bg-gradient-to-r from-transparent via-white/30 to-transparent
              translate-x-[-100%] group-hover:translate-x-[100%]
              transition-transform duration-1000
            "></span>
          </button>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 text-primary-100 text-sm sm:text-base">
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0" />
              <span>Early access priority</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0" />
              <span>Launch updates</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;

