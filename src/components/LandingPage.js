import React from 'react';
import { 
  TrendingUp, 
  MessageSquare, 
  Shield, 
  BarChart3, 
  Zap, 
  Users, 
  ArrowRight,
  CheckCircle,
  Star,
  DollarSign,
  PieChart,
  Bot,
  Globe,
  Wallet,
  UserPlus,
  Calculator
} from 'lucide-react';

const LandingPage = ({ onNavigate }) => {
  const features = [
    {
      icon: <TrendingUp className="w-8 h-8 text-blue-600" />,
      title: "Portfolio Management",
      description: "Track and manage your investments with real-time data and comprehensive analytics."
    },
    {
      icon: <Bot className="w-8 h-8 text-green-600" />,
      title: "Smart Insights",
      description: "Get personalized investment advice and market analysis powered by advanced AI algorithms. (Coming Soon)"
    },
    {
      icon: <Shield className="w-8 h-8 text-purple-600" />,
      title: "Secure Integration",
      description: "Connect your broker accounts securely with bank-level encryption and OAuth 2.0."
    },
    {
      icon: <Globe className="w-8 h-8 text-cyan-600" />,
      title: "Multi-Currency Support",
      description: "Manage portfolios across different currencies with real-time exchange rates and conversions."
    },
    {
      icon: <Wallet className="w-8 h-8 text-emerald-600" />,
      title: "Net Worth Tracking",
      description: "Monitor your total net worth across all assets, liabilities, and investments in one place."
    },
    {
      icon: <UserPlus className="w-8 h-8 text-rose-600" />,
      title: "Family Tracking",
      description: "Track and manage family portfolios with shared access and individual account management."
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-orange-600" />,
      title: "Advanced Analytics",
      description: "Deep dive into your portfolio performance with detailed charts and metrics."
    },
    {
      icon: <Zap className="w-8 h-8 text-yellow-600" />,
      title: "Real-time Updates",
      description: "Stay updated with live market data and instant portfolio value changes."
    },
    {
      icon: <Users className="w-8 h-8 text-indigo-600" />,
      title: "Multi-Country Support",
      description: "Access global markets and brokers from different countries with localized support."
    }
  ];

  const stats = [
    { value: "Multi-Currency", label: "Support" },
    { value: "Global", label: "Markets" },
    { value: "Family", label: "Tracking" },
    { value: "Net Worth", label: "Monitoring" }
  ];


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-start items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">CapitalPulse</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-8">
              <Star className="w-4 h-4 mr-2" />
              Smart Portfolio Management
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4 leading-tight">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">CapitalPulse</span>
              <br />
              Smart Portfolio Management
            </h1>
            <p className="text-lg text-gray-500 mb-6 font-medium">
              Powered by AI • Multi-Currency • Global Markets • Family Tracking
            </p>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Transform your investment strategy with AI-powered smart insights, multi-currency support, 
              global market access, and comprehensive net worth tracking. Manage family portfolios 
              and make smarter decisions with confidence.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <button
                onClick={() => onNavigate('waitlist')}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center"
              >
                Join the Waitlist
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              <button
                onClick={() => onNavigate('waitlist')}
                className="bg-white text-gray-900 px-8 py-4 rounded-xl text-lg font-semibold border-2 border-gray-200 hover:border-gray-300 transition-all duration-200 flex items-center"
              >
                <Star className="w-5 h-5 mr-2" />
                Get Early Access
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center group">
                  <div className="w-16 h-16 bg-white/80 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    {index === 0 && <Globe className="w-8 h-8 text-cyan-600" />}
                    {index === 1 && <Users className="w-8 h-8 text-indigo-600" />}
                    {index === 2 && <UserPlus className="w-8 h-8 text-rose-600" />}
                    {index === 3 && <Wallet className="w-8 h-8 text-emerald-600" />}
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-4000"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to manage your portfolio
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our comprehensive platform combines AI-powered smart technology with powerful 
              portfolio management tools, multi-currency support, global market access, 
              and family portfolio management to help you achieve your financial goals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose CapitalPulse Section */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose CapitalPulse?
            </h2>
            <p className="text-xl text-gray-600">
              Built for modern investors who want intelligent, data-driven portfolio management
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-cyan-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Multi-Currency</h3>
              <p className="text-gray-600">Support for 50+ currencies with real-time exchange rates</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Net Worth Tracking</h3>
              <p className="text-gray-600">Complete financial picture across all assets and liabilities</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Family Management</h3>
              <p className="text-gray-600">Track and manage family portfolios with shared access</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Global Markets</h3>
              <p className="text-gray-600">Access brokers and markets from multiple countries</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to transform your investment strategy?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Start managing your portfolio with AI-powered smart insights, multi-currency support, 
            global market access, and comprehensive net worth tracking.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('waitlist')}
              className="bg-white text-blue-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-200 transform hover:scale-105 flex items-center justify-center"
            >
              <PieChart className="w-5 h-5 mr-2" />
              Join the Waitlist
            </button>
            <button
              onClick={() => onNavigate('waitlist')}
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-200 flex items-center justify-center"
            >
              <Star className="w-5 h-5 mr-2" />
              Get Early Access
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">CapitalPulse</span>
            </div>
            <div className="text-gray-400 text-sm">
              © 2025 CapitalPulse. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

