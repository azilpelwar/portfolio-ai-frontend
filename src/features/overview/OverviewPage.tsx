import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SummaryStatsCards from '@/features/overview/components/SummaryStatsCards';
import NetWorthTrendChart from '@/features/overview/components/NetWorthTrendChart';
import AllocationCharts from '@/features/overview/components/AllocationCharts';
import PerformanceCharts from '@/features/overview/components/PerformanceCharts';
import TopHoldingsChart from '@/features/overview/components/TopHoldingsChart';
import ExportButtons from '@/features/overview/components/ExportButtons';
import LoadingSkeleton, { SkeletonCard } from '@/components/ui/LoadingSkeleton';
import { Alert } from '@/components/ui/Alert';
import CurrencySwitch from '@/components/ui/CurrencySwitch';
import { Button } from '@/components/ui/Button';
import { PageShell } from '@/design/PageShell';
import { AppIcon } from '@/design/Icons';
import { getErrorMessage, isAbortError } from '@/lib/api/errors';
import { fetchAllAnalytics } from '@/services/analytics';
import type { AnalyticsBundle } from '@/types/analytics';
import type { CurrencyCode } from '@/types/currency';

type AnalyticsLoadSetters = {
  setAnalyticsData: (data: AnalyticsBundle) => void;
  setError: (message: string | null) => void;
  setIsLoading: (loading: boolean) => void;
};

/**
 * Shared analytics load for mount and Refresh / Try again.
 * Aborts return silently; `setIsLoading(false)` always runs in finally.
 */
async function loadOverviewAnalytics(
  setters: AnalyticsLoadSetters,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const data = await fetchAllAnalytics(signal);
    setters.setAnalyticsData(data);
  } catch (err: unknown) {
    if (isAbortError(err)) return;
    console.error('Failed to load analytics:', err);
    setters.setError(getErrorMessage(err, 'Failed to load analytics data'));
  } finally {
    setters.setIsLoading(false);
  }
}

const OverviewPage = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsBundle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overviewCurrency, setOverviewCurrency] = useState<CurrencyCode>('USD');

  const loadAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    await loadOverviewAnalytics({ setAnalyticsData, setError, setIsLoading });
  };

  // Mount path: isLoading already starts true. Avoid sync setState in the effect;
  // updates run after fetchAllAnalytics settles via the shared helper.
  useEffect(() => {
    const abortController = new AbortController();
    void loadOverviewAnalytics(
      { setAnalyticsData, setError, setIsLoading },
      abortController.signal,
    );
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
            onClick={() => loadAnalytics()}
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
        <Alert
          variant="error"
          action={
            <button
              onClick={() => loadAnalytics()}
              className="mt-2 text-cp-accent hover:opacity-80 font-medium text-sm"
            >
              Try again
            </button>
          }
        >
          {error}
        </Alert>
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
              performance={analyticsData.performance}
              currency={overviewCurrency}
            />
          </div>

          <div className="mb-8">
            <NetWorthTrendChart
              summary={analyticsData.summary}
              allocation={analyticsData.allocation}
              performance={analyticsData.performance}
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

          {(analyticsData.allocation?.topHoldings?.length ?? 0) > 0 && (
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
          <Button className="mt-4" size="sm" onClick={() => loadAnalytics()}>
            Load Data
          </Button>
        </div>
      )}
    </PageShell>
  );
};

export default OverviewPage;
