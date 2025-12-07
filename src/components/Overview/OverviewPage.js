import React, { useState, useEffect } from 'react';
import { RefreshCw, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SummaryStatsCards from '../Analytics/SummaryStatsCards';
import AllocationCharts from '../Analytics/AllocationCharts';
import PerformanceCharts from '../Analytics/PerformanceCharts';
import TopHoldingsChart from '../Analytics/TopHoldingsChart';
import ExportButtons from '../Analytics/ExportButtons';
import LoadingSkeleton, { SkeletonCard } from '../Common/LoadingSkeleton';
import CurrencySwitch from '../Common/CurrencySwitch';
import { fetchAllAnalytics } from '../../services/analytics';

const OverviewPage = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await fetchAllAnalytics();
      setAnalyticsData(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const abortController = new AbortController();
    
    const load = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const data = await fetchAllAnalytics(abortController.signal);
        setAnalyticsData(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load analytics data');
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    load();
    
    return () => {
      abortController.abort();
    };
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Overview</h1>
              <p className="mt-1 text-sm text-neutral-600 font-medium">
                Your complete portfolio snapshot with insights and analytics
              </p>
            </div>
            <div className="flex gap-3 items-center">
              <CurrencySwitch />
              <button
                onClick={loadAnalytics}
                disabled={isLoading}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 hover:border-neutral-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 shadow-sm font-medium"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">{error}</p>
            <button 
              onClick={loadAnalytics}
              className="mt-2 text-red-600 hover:text-red-700 font-medium text-sm"
            >
              Try again
            </button>
          </div>
        )}

        {isLoading ? (
          <>
            <div className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            </div>
            <div className="mb-8">
              <LoadingSkeleton />
            </div>
          </>
        ) : analyticsData ? (
          <>
            {/* Summary Stats Cards */}
            <div className="mb-8">
              <SummaryStatsCards summary={analyticsData.summary} allocation={analyticsData.allocation} />
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
              <div className="flex gap-3 justify-between items-center">
                <h2 className="text-lg font-semibold text-neutral-900">Quick Actions</h2>
                <div className="flex gap-3">
                  <button
                    onClick={() => navigate('/portfolio')}
                    className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-all duration-200 flex items-center gap-2 shadow-sm font-medium"
                  >
                    <Plus size={16} />
                    Add Holding
                  </button>
                  {analyticsData.allocation && (
                    <ExportButtons analyticsData={analyticsData} />
                  )}
                </div>
              </div>
            </div>

            {/* Allocation Charts */}
            <div className="mb-8">
              <AllocationCharts allocation={analyticsData.allocation} />
            </div>

            {/* Performance Charts */}
            <div className="mb-8">
              <PerformanceCharts performance={analyticsData.performance} />
            </div>

            {/* Top Holdings Chart */}
            {analyticsData.allocation?.topHoldings?.length > 0 && (
              <div className="mb-8">
                <TopHoldingsChart holdings={analyticsData.allocation.topHoldings} />
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-neutral-600">No data available</p>
            <button 
              onClick={loadAnalytics}
              className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            >
              Load Data
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewPage;

