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
import { BrandMark } from './design/BrandMark';
import { AppIcon } from './design/Icons';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-cp-canvas flex items-center justify-center">
        <div className="text-center">
          <AppIcon name="spinner" color="var(--cp-accent)" size={28} className="animate-spin mx-auto mb-4" />
          <p className="text-cp-muted font-medium text-[15px]">Loading CapitalPulse...</p>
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

  useEffect(() => {
    setCurrentPage(getCurrentPage());
  }, [getCurrentPage]);

  const handleNavigate = (page) => {
    navigate(`/${page}`);
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'overview' },
    { id: 'portfolio', label: 'Holdings', icon: 'holdings' },
    { id: 'brokers', label: 'Brokers', icon: 'brokers' },
    { id: 'bank-accounts', label: 'Bank Accounts', icon: 'bank' },
    { id: 'family', label: 'Family', icon: 'family' },
    { id: 'chat', label: 'AI Chat', icon: 'chat' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <div className="App min-h-screen bg-cp-canvas">
      <nav className="bg-cp-card border-b border-cp-border sticky top-0 z-50">
        <div className="max-w-cp mx-auto px-6">
          <div className="flex justify-between items-center h-16">
            <button
              type="button"
              className="flex items-center gap-2.5 cursor-pointer bg-transparent border-0 p-0"
              onClick={() => handleNavigate('overview')}
            >
              <BrandMark accent="var(--cp-accent)" size={32} />
              <span className="text-[19px] font-medium text-cp-text tracking-tight">CapitalPulse</span>
            </button>

            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`px-3 py-2 rounded-cp font-medium text-sm transition-colors duration-200 flex items-center gap-2 ${
                      active
                        ? 'bg-primary-50 text-cp-accent'
                        : 'text-cp-muted hover:bg-cp-canvas hover:text-cp-text'
                    }`}
                  >
                    <AppIcon
                      name={item.icon}
                      size={18}
                      color={active ? 'var(--cp-accent)' : 'currentColor'}
                    />
                    <span className="hidden lg:inline">{item.label}</span>
                  </button>
                );
              })}

              <div className="flex items-center pl-4 ml-4 border-l border-cp-border">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: 'w-8 h-8',
                      userButtonPopoverCard: 'border border-cp-border shadow-none',
                      userButtonPopoverActionButton: 'hover:bg-cp-canvas',
                    },
                  }}
                  afterSignOutUrl="/"
                />
              </div>
            </div>

            <div className="flex md:hidden items-center">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'w-8 h-8',
                  },
                }}
                afterSignOutUrl="/"
              />
            </div>
          </div>
        </div>
      </nav>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-cp-card border-t border-cp-border z-50">
        <div className="grid grid-cols-7 gap-0.5 px-1 py-1.5">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center py-2 rounded-cp transition-colors ${
                  active ? 'text-cp-accent bg-primary-50' : 'text-cp-muted'
                }`}
              >
                <AppIcon
                  name={item.icon}
                  size={18}
                  color={active ? 'var(--cp-accent)' : 'currentColor'}
                />
                <span className="text-[10px] mt-1 font-medium">{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pb-20 md:pb-0">{children}</div>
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