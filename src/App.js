import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { UserButton } from '@clerk/clerk-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ChatInterface from './components/Chat/ChatInterface';
import PortfolioPage from './components/Portfolio/PortfolioPage';
import LandingPage from './components/LandingPage';
import WaitlistPage from './components/WaitlistPage';
import LoginPage from './components/Auth/LoginPage';
import SignupPage from './components/Auth/SignupPage';
import OAuthCallback from './components/Broker/OAuthCallback';
import { MessageSquare, TrendingUp, Loader2 } from 'lucide-react';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading CapitalPulse...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

// Authenticated App Component with Router-based Navigation
function AuthenticatedApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Determine current page from URL
  const getCurrentPage = useCallback(() => {
    if (location.pathname === '/chat') return 'chat';
    return 'portfolio';
  }, [location.pathname]);

  const [currentPage, setCurrentPage] = useState(getCurrentPage());

  // Update currentPage when URL changes
  useEffect(() => {
    setCurrentPage(getCurrentPage());
  }, [getCurrentPage]);

  const handleNavigate = (page) => {
    navigate(`/${page}`);
  };

  return (
    <div className="App">
      {/* Navigation */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">C</span>
              </div>
              <span className="text-xl font-bold text-gray-900">CapitalPulse</span>
            </div>
            
            <div className="flex items-center space-x-8">
              <button
                onClick={() => handleNavigate('portfolio')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  currentPage === 'portfolio'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <TrendingUp size={20} />
                  Portfolio
                </div>
              </button>
              <button
                onClick={() => handleNavigate('chat')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  currentPage === 'chat'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <MessageSquare size={20} />
                  AI Chat
                </div>
              </button>
              
              {/* User Profile Button */}
              <div className="flex items-center pl-4 border-l border-gray-200">
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-10 h-10",
                      userButtonPopoverCard: "shadow-lg",
                      userButtonPopoverActionButton: "hover:bg-gray-50"
                    }
                  }}
                  afterSignOutUrl="/"
                  showName={true}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Page Content - render based on route */}
      {currentPage === 'portfolio' ? <PortfolioPage /> : <ChatInterface />}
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

// Main App Component with Router
function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicApp />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          {/* Protected routes */}
          <Route path="/portfolio" element={
            <ProtectedRoute>
              <AuthenticatedApp />
            </ProtectedRoute>
          } />
          <Route path="/chat" element={
            <ProtectedRoute>
              <AuthenticatedApp />
            </ProtectedRoute>
          } />
          
          {/* Broker OAuth callback */}
          <Route path="/auth/broker/callback" element={<OAuthCallback />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;