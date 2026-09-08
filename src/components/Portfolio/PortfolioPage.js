import React, { useState, useEffect, useRef } from 'react';
import { portfolioService } from '../../services/portfolio';
import { usePortfolio } from '../../contexts/PortfolioContext';
import HoldingsTable from './HoldingsTable';
import AddHoldingForm from './AddHoldingForm';
import PortfolioSelector from './PortfolioSelector';
import HoldingsFilters from './HoldingsFilters';
import CurrencySwitch from '../Common/CurrencySwitch';
import { Button } from '../Common/Button';
import { PageShell } from '../../design/PageShell';
import { AppIcon } from '../../design/Icons';

const PortfolioPage = () => {
  const { portfolioData, isLoading, error, loadPortfolio, refreshPortfolio } = usePortfolio();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHolding, setEditingHolding] = useState(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState(1);
  const [filters, setFilters] = useState({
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

  const handleAddHolding = async (holdingData) => {
    try {
      await portfolioService.addHolding(holdingData);
      await refreshPortfolio(); // Reload portfolio data
      setShowAddForm(false);
    } catch (error) {
      alert('Failed to add holding: ' + error.message);
    }
  };

  const handleUpdateHolding = async (holdingData) => {
    try {
      await portfolioService.updateHolding(editingHolding.symbol, holdingData);
      await refreshPortfolio(); // Reload portfolio data
      setEditingHolding(null);
    } catch (error) {
      alert('Failed to update holding: ' + error.message);
    }
  };

  const handleDeleteHolding = async (symbol) => {
    if (window.confirm(`Are you sure you want to delete ${symbol}?`)) {
      try {
        await portfolioService.deleteHolding(symbol);
        await refreshPortfolio(); // Reload portfolio data
      } catch (error) {
        alert('Failed to delete holding: ' + error.message);
      }
    }
  };

  const handleEditHolding = (holding) => {
    setEditingHolding(holding);
  };

  // Filter and sort holdings based on current filters
  const getFilteredHoldings = () => {
    if (!portfolioData?.holdings) return [];
    
    let filtered = [...portfolioData.holdings];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(h => 
        h.symbol?.toLowerCase().includes(searchLower) ||
        h.name?.toLowerCase().includes(searchLower)
      );
    }

    // Asset type filter
    if (filters.assetType && filters.assetType !== 'All') {
      filtered = filtered.filter(h => 
        h.assetType?.toLowerCase() === filters.assetType.toLowerCase() ||
        (filters.assetType === 'Stocks' && !h.assetType) // Default to stocks if no type
      );
    }

    // Currency filter
    if (filters.currency && filters.currency !== 'All') {
      filtered = filtered.filter(h => h.currency === filters.currency);
    }

    // Sort
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'value-desc':
          filtered.sort((a, b) => (b.currentValue || 0) - (a.currentValue || 0));
          break;
        case 'value-asc':
          filtered.sort((a, b) => (a.currentValue || 0) - (b.currentValue || 0));
          break;
        case 'symbol-asc':
          filtered.sort((a, b) => (a.symbol || '').localeCompare(b.symbol || ''));
          break;
        case 'symbol-desc':
          filtered.sort((a, b) => (b.symbol || '').localeCompare(a.symbol || ''));
          break;
        case 'gain-desc':
          filtered.sort((a, b) => {
            const gainA = (a.currentValue || 0) - (a.totalInvested || 0);
            const gainB = (b.currentValue || 0) - (b.totalInvested || 0);
            return gainB - gainA;
          });
          break;
        default:
          break;
      }
    }

    return filtered;
  };

  const filteredHoldings = getFilteredHoldings();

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
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-cp-md">
            <p className="text-cp-loss font-medium">{error}</p>
          </div>
        )}

        <div className="mb-6">
          <HoldingsFilters
            filters={filters}
            onFilterChange={setFilters}
            totalHoldings={filteredHoldings.length}
          />
        </div>

        <div>
          <HoldingsTable
            holdings={filteredHoldings}
            onEdit={handleEditHolding}
            onDelete={handleDeleteHolding}
            isLoading={isLoading}
          />
        </div>
      </PageShell>

      {(showAddForm || editingHolding) && (
        <AddHoldingForm
          isOpen={showAddForm || !!editingHolding}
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
