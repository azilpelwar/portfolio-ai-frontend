import React from 'react';
import { ArrowRight, Play, CheckCircle, Shield, Globe } from 'lucide-react';

const HeroSection = ({ onJoinWaitlist }) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-neutral-50 via-primary-50 to-accent-50 pt-20 pb-32">
      {/* Animated background gradient */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-100/50 via-accent-100/30 to-neutral-100/50 animate-gradient bg-[length:200%_200%]"></div>
        <div className="absolute top-20 left-10 w-96 h-96 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-float"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-accent-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-float-delayed"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float-slow"></div>
        
        {/* Animated grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="relative z-10">
            {/* Badge - Enhanced */}
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-primary-500/10 to-accent-500/10 border border-primary-200/50 text-primary-700 text-sm font-bold mb-8 shadow-sm backdrop-blur-sm animate-fade-in">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-500"></span>
              </span>
              <span>Trusted by Smart Investors</span>
            </div>

            {/* Headline - Enhanced */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-neutral-900 mb-6 leading-tight tracking-tight animate-fade-in">
              Your AI-Powered
              <br />
              <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-accent-600 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
                Portfolio Manager
              </span>
            </h1>

            {/* Subheadline - Enhanced */}
            <p className="text-base sm:text-lg md:text-xl text-neutral-600 mb-8 leading-relaxed max-w-2xl animate-fade-in" style={{ animationDelay: '100ms' }}>
              Track investments across <span className="font-semibold text-primary-600">USD</span>, <span className="font-semibold text-accent-600">CAD</span> & <span className="font-semibold text-primary-600">INR</span>. Get AI-powered insights. Sync with <span className="font-semibold text-neutral-900">15,000+ brokers</span>. All in one beautiful dashboard.
            </p>

            {/* Key Value Props - Enhanced */}
            <div className="space-y-3 mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
              {[
                { text: "Auto-sync with TD Ameritrade, Questrade, Zerodha & more", icon: CheckCircle },
                { text: "AI chat analyzes your portfolio in real-time", icon: CheckCircle },
                { text: "Multi-currency support for global investors", icon: CheckCircle },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-center group/item">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-accent-100 to-primary-100 flex items-center justify-center mr-3 shadow-sm group-hover/item:scale-110 transition-transform duration-300">
                      <Icon className="w-4 h-4 text-accent-600" />
                    </div>
                    <p className="text-base text-neutral-700">{item.text}</p>
                  </div>
                );
              })}
            </div>

            {/* CTA Buttons - Enhanced */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8 animate-fade-in" style={{ animationDelay: '300ms' }}>
              <button
                onClick={onJoinWaitlist}
                className="
                  inline-flex items-center justify-center gap-2
                  px-6 py-3.5 min-h-[44px]
                  bg-gradient-to-r from-primary-600 to-accent-600 
                  text-white font-semibold text-base
                  rounded-xl 
                  hover:from-primary-700 hover:to-accent-700 
                  transition-all duration-300
                  transform hover:scale-[1.02] hover:-translate-y-0.5
                  shadow-lg hover:shadow-xl
                  relative overflow-hidden group
                "
              >
                <span className="relative z-10 flex items-center gap-2">
                  Join the Waitlist
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
              </button>
              <button
                onClick={onJoinWaitlist}
                className="
                  inline-flex items-center justify-center gap-2
                  px-6 py-3.5 min-h-[44px]
                  bg-white text-neutral-900 font-semibold text-base
                  rounded-xl border border-neutral-300
                  hover:border-primary-400 hover:bg-neutral-50
                  hover:shadow-lg 
                  transition-all duration-300
                  transform hover:scale-[1.02]
                  group
                "
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-4 h-4 text-primary-600 ml-0.5" />
                </div>
                See How It Works
              </button>
            </div>

            {/* Trust Indicators - Enhanced */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-8 text-sm animate-fade-in" style={{ animationDelay: '400ms' }}>
              <div className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-neutral-200 shadow-sm">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-accent-600 flex-shrink-0" />
                <span className="font-semibold text-neutral-700 text-xs sm:text-sm">Bank-level security</span>
              </div>
              <div className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-neutral-200 shadow-sm">
                <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 flex-shrink-0" />
                <span className="font-semibold text-neutral-700 text-xs sm:text-sm">Multi-country support</span>
              </div>
            </div>
          </div>

          {/* Right: Visual/Mockup with Physics Animations */}
          <div className="relative hidden lg:block">
            <div className="relative">
              {/* Main Dashboard Mockup with 3D effect */}
              <div className="
                bg-white rounded-2xl shadow-2xl p-6 
                transform 
                rotate-1 hover:rotate-0 
                transition-all duration-500 ease-out
                animate-fade-in
                hover:shadow-[0_20px_60px_rgba(0,0,0,0.15)]
                hover:scale-[1.02]
              " style={{ 
                transformStyle: 'preserve-3d',
                perspective: '1000px'
              }}>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
                <div className="space-y-4">
                  {/* Animated header bar */}
                  <div className="h-8 bg-gradient-to-r from-primary-100 via-primary-50 to-accent-100 rounded animate-shimmer bg-[length:200%_100%]"></div>
                  
                  {/* Main chart area with animation */}
                  <div className="h-32 bg-gradient-to-br from-primary-50 to-accent-50 rounded-lg relative overflow-hidden">
                    <div className="absolute inset-0 flex items-end justify-around px-2 pb-2">
                      {[0.3, 0.6, 0.4, 0.8, 0.5, 0.7, 0.9].map((height, i) => (
                        <div 
                          key={i}
                          className="w-8 bg-gradient-to-t from-primary-600 to-accent-500 rounded-t animate-bounce-slow"
                          style={{ 
                            height: `${height * 100}%`,
                            animationDelay: `${i * 0.1}s`
                          }}
                        ></div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Stats cards */}
                  <div className="grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((i) => (
                      <div 
                        key={i}
                        className="h-16 bg-gradient-to-br from-neutral-50 to-neutral-100 rounded-lg border border-neutral-200 animate-fade-in"
                        style={{ animationDelay: `${0.3 + i * 0.1}s` }}
                      >
                        <div className="p-2 space-y-1">
                          <div className="h-2 bg-neutral-300 rounded w-2/3 animate-shimmer"></div>
                          <div className="h-3 bg-primary-200 rounded w-1/2 animate-shimmer" style={{ animationDelay: '0.5s' }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating Card 1: Multi-Currency with physics animation */}
              <div className="
                absolute -top-4 -right-4 
                bg-white rounded-xl shadow-xl p-4 
                transform hover:scale-110 
                transition-all duration-300
                animate-float
                hover:shadow-2xl
                border border-neutral-100
                backdrop-blur-sm
              ">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
                  <div className="text-xs font-semibold text-primary-600 uppercase tracking-wide">Multi-Currency</div>
                </div>
                <div className="text-lg font-bold text-neutral-900 mb-1">USD • CAD • INR</div>
                <div className="text-xs text-accent-600 font-semibold">Real-time tracking</div>
              </div>

              {/* Floating Card 2: AI Chat with gradient animation */}
              <div className="
                absolute -bottom-6 -left-4 
                bg-gradient-to-r from-primary-600 to-accent-600 
                text-white rounded-xl shadow-xl p-4 max-w-xs 
                transform hover:scale-105 
                transition-all duration-300
                animate-float-delayed
                hover:shadow-2xl
                group
              ">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-xl"></div>
                <div className="relative z-10">
                  <div className="text-xs font-semibold mb-2 opacity-90 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                    AI INSIGHTS
                  </div>
                  <div className="text-sm">Smart portfolio analysis coming soon</div>
                </div>
              </div>

              {/* Floating Card 3: Broker Sync with bounce */}
              <div className="
                absolute top-1/2 -right-8 
                bg-white rounded-xl shadow-xl p-4 
                transform hover:scale-110 
                transition-all duration-300
                animate-bounce-slow
                hover:shadow-2xl
                border border-neutral-100
              ">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-accent-600 animate-pulse" />
                  <div className="text-sm font-semibold text-neutral-900">Auto-Sync</div>
                </div>
                <div className="text-xs text-neutral-600">Connect your brokers</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

