import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SummaryStatsCards from '../Analytics/SummaryStatsCards';
import NetWorthTrendChart from '../Analytics/NetWorthTrendChart';
import AllocationCharts from '../Analytics/AllocationCharts';
import PerformanceCharts from '../Analytics/PerformanceCharts';
import TopHoldingsChart from '../Analytics/TopHoldingsChart';
import ExportButtons from '../Analytics/ExportButtons';
import LoadingSkeleton, { SkeletonCard } from '../Common/LoadingSkeleton';
import CurrencySwitch from '../Common/CurrencySwitch';
import { Button } from '../Common/Button';
import { PageShell } from '../../design/PageShell';
import { AppIcon } from '../../design/Icons';
import { fetchAllAnalytics } from '../../services/analytics';

const OverviewPage = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [overviewCurrency, setOverviewCurrency] = useState('USD');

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
    <PageShell
      title="Overview"
      description="Your complete portfolio snapshot with insights and analytics"
      actions={
        <>
          <CurrencySwitch value={overviewCurrency} onChange={setOverviewCurrency} />
          <Button
            variant="secondary"
            size="sm"
            onClick={loadAnalytics}
            disabled={isLoading}
            title="Reload latest holdings, prices, and analytics from the server"
            icon={<AppIcon name="sync" size={16} className={isLoading ? 'animate-spin' : ''} />}
          >
            Refresh
          </Button>
        </>
      }
    >
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-cp-md">
          <p className="text-cp-loss font-medium">{error}</p>
          <button
            onClick={loadAnalytics}
            className="mt-2 text-cp-accent hover:opacity-80 font-medium text-sm"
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
          <div className="mb-8">
            <SummaryStatsCards
              summary={analyticsData.summary}
              allocation={analyticsData.allocation}
              currency={overviewCurrency}
            />
          </div>

          <div className="mb-8">
            <NetWorthTrendChart
              summary={analyticsData.summary}
              allocation={analyticsData.allocation}
              currency={overviewCurrency}
            />
          </div>

          <div className="mb-8">
            <div className="flex gap-3 justify-between items-center flex-wrap">
              <h2 className="text-lg font-medium text-cp-text tracking-tight">Quick Actions</h2>
              <div className="flex gap-3 flex-wrap">
                <Button
                  size="sm"
                  onClick={() => navigate('/portfolio')}
                  icon={<AppIcon name="plus" size={16} color="currentColor" />}
                >
                  Add Holding
                </Button>
                {analyticsData.allocation && (
                  <ExportButtons analyticsData={analyticsData} currency={overviewCurrency} />
                )}
              </div>
            </div>
          </div>

          <div className="mb-8">
            <AllocationCharts allocation={analyticsData.allocation} currency={overviewCurrency} />
          </div>

          <div className="mb-8">
            <PerformanceCharts performance={analyticsData.performance} currency={overviewCurrency} />
          </div>

          {analyticsData.allocation?.topHoldings?.length > 0 && (
            <div className="mb-8">
              <TopHoldingsChart
                holdings={analyticsData.allocation.topHoldings}
                allocation={analyticsData.allocation}
                currency={overviewCurrency}
              />
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-cp-muted">No data available</p>
          <Button className="mt-4" size="sm" onClick={loadAnalytics}>
            Load Data
          </Button>
        </div>
      )}
    </PageShell>
  );
};

export default OverviewPage;
