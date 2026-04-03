import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { UserButton } from '@clerk/clerk-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PortfolioProvider } from './contexts/PortfolioContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import OverviewPage from './components/Overview/OverviewPage';
import PortfolioPage from './components/Portfolio/PortfolioPage';
import BrokersPage from './components/Broker/BrokersPage';
import FamilyPage from './components/Family/FamilyPage';
import ChatInterface from './components/Chat/ChatInterface';
import SettingsPage from './components/Settings/SettingsPage';
import BankAccountsPage from './components/Bank/BankAccountsPage';
import GmailOAuthCallback from './components/Bank/GmailOAuthCallback';
import LandingPage from './components/LandingPage';
import WaitlistPage from './components/WaitlistPage';
import LoginPage from './components/Auth/LoginPage';
import SignupPage from './components/Auth/SignupPage';
import OAuthCallback from './components/Broker/OAuthCallback';
import { LayoutDashboard, TrendingUp, Link2, Users, MessageSquare, Settings, Loader2, Wallet } from 'lucide-react';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-4" />
          <p className="text-neutral-600 font-medium">Loading CapitalPulse...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

// Authenticated App Component with Navigation (wraps page content)
function AuthenticatedApp({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Determine current page from URL
  const getCurrentPage = useCallback(() => {
    const path = location.pathname;
    if (path === '/overview' || path === '/dashboard' || path === '/analytics') return 'overview';
    if (path === '/portfolio') return 'portfolio';
    if (path === '/brokers') return 'brokers';
    if (path === '/bank-accounts') return 'bank-accounts';
    if (path === '/family') return 'family';
    if (path === '/chat') return 'chat';
    if (path === '/settings') return 'settings';
    return 'overview';
  }, [location.pathname]);

  const [currentPage, setCurrentPage] = useState(getCurrentPage());

  // Update currentPage when URL changes
  useEffect(() => {
    setCurrentPage(getCurrentPage());
  }, [getCurrentPage]);

  const handleNavigate = (page) => {
    navigate(`/${page}`);
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'portfolio', label: 'Holdings', icon: TrendingUp },
    { id: 'brokers', label: 'Brokers', icon: Link2 },
    { id: 'bank-accounts', label: 'Bank Accounts', icon: Wallet },
    { id: 'family', label: 'Family', icon: Users },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="App">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-neutral-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavigate('overview')}>
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-sm">C</span>
              </div>
              <span className="text-xl font-bold text-neutral-900">CapitalPulse</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
                      currentPage === item.id
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="hidden lg:inline">{item.label}</span>
                  </button>
                );
              })}

              {/* User Profile Button */}
              <div className="flex items-center pl-4 ml-4 border-l border-neutral-200">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "w-9 h-9",
                      userButtonPopoverCard: "shadow-lg",
                      userButtonPopoverActionButton: "hover:bg-neutral-50"
                    }
                  }}
                  afterSignOutUrl="/"
                />
              </div>
            </div>

            {/* Mobile User Button */}
            <div className="flex md:hidden items-center">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-9 h-9"
                  }
                }}
                afterSignOutUrl="/"
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 shadow-lg z-50">
        <div className="grid grid-cols-7 gap-1 px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center py-2 rounded-lg transition-colors ${
                  currentPage === item.id
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-neutral-600'
                }`}
              >
                <Icon size={20} />
                <span className="text-xs mt-1">{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Page Content */}
      <div className="pb-20 md:pb-0">
        {children}
      </div>
    </div>
  );
}

// Public Landing Page Component
function PublicApp() {
  const [currentPage, setCurrentPage] = useState('landing');

  const handleNavigate = (page) => {
    // Only allow waitlist navigation for public users
    if (page === 'waitlist') {
      setCurrentPage('waitlist');
    }
  };

  // Show waitlist page
  if (currentPage === 'waitlist') {
    return <WaitlistPage onBack={() => setCurrentPage('landing')} />;
  }

  // Show landing page (default)
  return <LandingPage onNavigate={handleNavigate} />;
}

// Wrapper component that includes navigation
function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <AuthenticatedApp>
        {children}
      </AuthenticatedApp>
    </ProtectedRoute>
  );
}

// Main App Component with Router
function App() {
  return (
    <Router>
      <AuthProvider>
        <CurrencyProvider>
          <PortfolioProvider>
            <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicApp />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          {/* Protected routes with navigation */}
          <Route path="/overview" element={
            <ProtectedLayout>
              <OverviewPage />
            </ProtectedLayout>
          } />
          <Route path="/portfolio" element={
            <ProtectedLayout>
              <PortfolioPage />
            </ProtectedLayout>
          } />
          
          {/* Redirects for old routes */}
          <Route path="/dashboard" element={<Navigate to="/overview" replace />} />
          <Route path="/analytics" element={<Navigate to="/overview" replace />} />
          <Route path="/brokers" element={
            <ProtectedLayout>
              <BrokersPage />
            </ProtectedLayout>
          } />
          <Route path="/family" element={
            <ProtectedLayout>
              <FamilyPage />
            </ProtectedLayout>
          } />
          <Route path="/chat" element={
            <ProtectedLayout>
              <ChatInterface />
            </ProtectedLayout>
          } />
          <Route path="/settings" element={
            <ProtectedLayout>
              <SettingsPage />
            </ProtectedLayout>
          } />
          <Route path="/bank-accounts" element={
            <ProtectedLayout>
              <BankAccountsPage />
            </ProtectedLayout>
          } />
          
          {/* Broker OAuth callback */}
          <Route path="/auth/broker/callback" element={<OAuthCallback />} />
          {/* Gmail OAuth callback */}
          <Route path="/auth/gmail/callback" element={<GmailOAuthCallback />} />
        </Routes>
          </PortfolioProvider>
        </CurrencyProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;