import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import { portfolioService } from '../../services/portfolio';
import QuickStatsCards from './QuickStatsCards';
import CurrencyBreakdown from './CurrencyBreakdown';
import RecentActivity from './RecentActivity';
import TopHoldings from './TopHoldings';
import LoadingSkeleton, { SkeletonCard } from '../Common/LoadingSkeleton';
import PageWrapper from '../Common/PageWrapper';

const DashboardPage = () => {
  const [portfolioData, setPortfolioData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasLoadedRef = useRef(false);
  const isLoadingRef = useRef(false);

  const loadDashboardData = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      return;
    }
    
    isLoadingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await portfolioService.getPortfolio();
      
      const holdings = response.success ? response.data : [];
      
      // Calculate totals by currency
      const totalValue = { USD: 0, CAD: 0, INR: 0 };
      holdings.forEach(holding => {
        const currency = holding.currency;
        const currentValue = holding.currentValue || holding.totalInvested;
        totalValue[currency] = (totalValue[currency] || 0) + currentValue;
      });
      
      const portfolioData = {
        holdings: holdings,
        totalValue: totalValue,
        performance: { 
          dailyChange: { USD: 0, CAD: 0, INR: 0 }, 
          weeklyChange: { USD: 0, CAD: 0, INR: 0 } 
        },
        lastUpdated: response.timestamp || new Date().toISOString()
      };
      
      setPortfolioData(portfolioData);
    } catch (error) {
      console.error('❌ Failed to load dashboard:', error);
      setError(error.message || 'Failed to load dashboard data');
      
      // Set default empty structure
      setPortfolioData({
        totalValue: { USD: 0, CAD: 0, INR: 0 },
        holdings: [],
        performance: { dailyChange: { USD: 0, CAD: 0, INR: 0 }, weeklyChange: { USD: 0, CAD: 0, INR: 0 } },
        lastUpdated: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  };

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
              <p className="mt-1 text-sm text-neutral-600 font-medium">
                Overview of your entire portfolio and family wealth
              </p>
            </div>
            <button
              onClick={loadDashboardData}
              disabled={isLoading}
              className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 hover:border-neutral-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 shadow-sm font-medium"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">{error}</p>
          </div>
        )}

        {/* Quick Stats */}
        <div className="mb-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <QuickStatsCards 
              portfolioData={portfolioData}
            />
          )}
        </div>

        {/* Currency Breakdown */}
        <div className="mb-8">
          {isLoading ? (
            <SkeletonCard />
          ) : (
            <CurrencyBreakdown portfolioData={portfolioData} />
          )}
        </div>

        {/* Two Column Layout for Activity and Top Holdings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div>
            {isLoading ? (
              <SkeletonCard />
            ) : (
              <RecentActivity />
            )}
          </div>

          {/* Top Holdings */}
          <div>
            {isLoading ? (
              <SkeletonCard />
            ) : (
              <TopHoldings holdings={portfolioData?.holdings || []} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

