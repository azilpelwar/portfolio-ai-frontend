import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import OverviewPage from '@/features/overview/OverviewPage';
import PortfolioPage from '@/features/portfolio/PortfolioPage';
import BrokersPage from '@/features/brokers/BrokersPage';
import FamilyPage from '@/features/family/FamilyPage';
import { ChatPage } from '@/features/chat/ChatPage';
import SettingsPage from '@/features/settings/SettingsPage';
import BankAccountsPage from '@/features/bank/BankAccountsPage';
import GmailOAuthCallback from '@/features/bank/GmailOAuthCallback';
import LandingPage from '@/features/marketing/LandingPage';
import WaitlistPage from '@/features/marketing/WaitlistPage';
import LoginPage from '@/features/auth/LoginPage';
import SignupPage from '@/features/auth/SignupPage';
import OAuthCallback from '@/features/brokers/KiteOAuthCallback';
import { AppLayout } from '@/app/AppLayout';

function PublicApp() {
  const [currentPage, setCurrentPage] = useState('landing');

  const handleNavigate = (page: string) => {
    if (page === 'waitlist') {
      setCurrentPage('waitlist');
    }
  };

  if (currentPage === 'waitlist') {
    return <WaitlistPage onBack={() => setCurrentPage('landing')} />;
  }

  return <LandingPage onNavigate={handleNavigate} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicApp />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<AppLayout />}>
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/brokers" element={<BrokersPage />} />
        <Route path="/family" element={<FamilyPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/bank-accounts" element={<BankAccountsPage />} />
      </Route>

      <Route path="/dashboard" element={<Navigate to="/overview" replace />} />
      <Route path="/analytics" element={<Navigate to="/overview" replace />} />

      <Route path="/auth/broker/callback" element={<OAuthCallback />} />
      <Route path="/auth/gmail/callback" element={<GmailOAuthCallback />} />
    </Routes>
  );
}
