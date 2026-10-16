import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { PortfolioProvider } from '@/contexts/PortfolioContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { AppRoutes } from '@/app/routes';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CurrencyProvider>
          <PortfolioProvider>
            <AppRoutes />
          </PortfolioProvider>
        </CurrencyProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
