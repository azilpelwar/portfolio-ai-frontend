import { useState, useEffect, useRef } from 'react';
import { portfolioService } from '@/services/portfolio';
import { usePortfolio } from '@/contexts/usePortfolio';
import { getErrorMessage } from '@/lib/api/errors';
import HoldingsTable from '@/features/portfolio/HoldingsTable';
import HoldingForm from '@/features/portfolio/HoldingForm';
import PortfolioSelector from '@/features/portfolio/PortfolioSelector';
import HoldingsFilters from '@/features/portfolio/HoldingsFilters';
import CurrencySwitch from '@/components/ui/CurrencySwitch';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { PageShell } from '@/design/PageShell';
import { AppIcon } from '@/design/Icons';
import type { Holding, HoldingInput, HoldingsFilterState } from '@/types/portfolio';
import { filterAndSortHoldings } from '@/features/portfolio/holdingsSelectors';

const PortfolioPage = () => {
  const { portfolioData, isLoading, error, loadPortfolio, refreshPortfolio } = usePortfolio();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHolding, setEditingHolding] = useState<Holding | null>(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState(1);
  const [filters, setFilters] = useState<HoldingsFilterState>({
    search: '',
    assetType: 'All',
    currency: 'All',
    sortBy: 'value-desc'
  });
  
  const hasLoadedPortfolio = useRef(false);

  useEffect(() => {
    if (!hasLoadedPortfolio.current) {
      hasLoadedPortfolio.current = true;
      loadPortfolio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddHolding = async (holdingData: HoldingInput) => {
    try {
      await portfolioService.addHolding(holdingData);
      await refreshPortfolio(); // Reload portfolio data
      setShowAddForm(false);
    } catch (error: unknown) {
      alert('Failed to add holding: ' + getErrorMessage(error, ''));
    }
  };

  const handleUpdateHolding = async (holdingData: HoldingInput) => {
    try {
      if (!editingHolding) return;
      await portfolioService.updateHolding(editingHolding.symbol, holdingData);
      await refreshPortfolio(); // Reload portfolio data
      setEditingHolding(null);
    } catch (error: unknown) {
      alert('Failed to update holding: ' + getErrorMessage(error, ''));
    }
  };

  const handleDeleteHolding = async (symbol: string) => {
    if (window.confirm(`Are you sure you want to delete ${symbol}?`)) {
      try {
        await portfolioService.deleteHolding(symbol);
        await refreshPortfolio(); // Reload portfolio data
      } catch (error: unknown) {
        alert('Failed to delete holding: ' + getErrorMessage(error, ''));
      }
    }
  };

  const handleEditHolding = (holding: Holding) => {
    setEditingHolding(holding);
  };

  const filteredHoldings = filterAndSortHoldings(portfolioData?.holdings, filters);

  return (
    <>
      <PageShell
        title="Portfolio"
        description="Add, edit, and manage your investment holdings"
        actions={
          <>
            <CurrencySwitch />
            <PortfolioSelector
              selectedId={selectedPortfolio}
              onChange={setSelectedPortfolio}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={refreshPortfolio}
              disabled={isLoading}
              icon={<AppIcon name="sync" size={16} className={isLoading ? 'animate-spin' : ''} />}
            >
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => setShowAddForm(true)}
              icon={<AppIcon name="plus" size={16} color="currentColor" />}
            >
              Add Holding
            </Button>
          </>
        }
      >
        {error && (
          <Alert variant="error">{error}</Alert>
        )}

        <div className="mb-6">
          <HoldingsFilters
            filters={filters}
            onFilterChange={setFilters}
            totalHoldings={filteredHoldings.length}
            isLoading={isLoading || portfolioData === null}
          />
        </div>

        <div>
          <HoldingsTable
            holdings={filteredHoldings}
            onEdit={handleEditHolding}
            onDelete={handleDeleteHolding}
            isLoading={isLoading || portfolioData === null}
            sortBy={filters.sortBy}
            onSortChange={(sortBy) => setFilters((prev) => ({ ...prev, sortBy }))}
          />
        </div>
      </PageShell>

      {(showAddForm || editingHolding) && (
        <HoldingForm
          isOpen={showAddForm || !!editingHolding}
          mode={editingHolding ? 'edit' : 'add'}
          initialValues={editingHolding}
          onClose={() => {
            setShowAddForm(false);
            setEditingHolding(null);
          }}
          onSubmit={editingHolding ? handleUpdateHolding : handleAddHolding}
          isLoading={isLoading}
        />
      )}
    </>
  );
};

export default PortfolioPage;
