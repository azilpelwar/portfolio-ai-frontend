import React, { useState, useEffect, useRef } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { portfolioService } from '../../services/portfolio';
import PortfolioSummary from './PortfolioSummary';
import HoldingsTable from './HoldingsTable';
import AddHoldingForm from './AddHoldingForm';
import PortfolioSelector from './PortfolioSelector';
import HoldingsFilters from './HoldingsFilters';

const PortfolioPage = () => {
  const [portfolioData, setPortfolioData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHolding, setEditingHolding] = useState(null);
  const [error, setError] = useState(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    assetType: 'All',
    currency: 'All',
    sortBy: 'value-desc'
  });
  
  const hasLoadedPortfolio = useRef(false);
  const isLoadingRef = useRef(false);

  useEffect(() => {
    if (!hasLoadedPortfolio.current) {
      hasLoadedPortfolio.current = true;
      loadPortfolio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPortfolio = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      return;
    }
    
    isLoadingRef.current = true;
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await portfolioService.getPortfolio();
      
      // Transform API response to expected format
      const holdings = response.success ? response.data : [];
      
      // Calculate totals by currency
      const totalValue = { USD: 0, CAD: 0, INR: 0 };
      holdings.forEach(holding => {
        const currency = holding.currency;
        const currentValue = holding.currentValue || holding.totalInvested; // Use current value if available, otherwise use invested amount
        totalValue[currency] = (totalValue[currency] || 0) + currentValue;
      });
      
      // Create the portfolio data structure the UI expects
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
      setError(null);
    } catch (error) {
      console.error('❌ Failed to load portfolio:', error);
      const errorMessage = error.message || 'Failed to load portfolio data';
      setError(errorMessage);
      
      // Set default empty portfolio structure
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

  const handleAddHolding = async (holdingData) => {
    try {
      await portfolioService.addHolding(holdingData);
      await loadPortfolio(); // Reload portfolio data
      setShowAddForm(false);
    } catch (error) {
      alert('Failed to add holding: ' + error.message);
    }
  };

  const handleUpdateHolding = async (holdingData) => {
    try {
      await portfolioService.updateHolding(editingHolding.symbol, holdingData);
      await loadPortfolio(); // Reload portfolio data
      setEditingHolding(null);
    } catch (error) {
      alert('Failed to update holding: ' + error.message);
    }
  };

  const handleDeleteHolding = async (symbol) => {
    if (window.confirm(`Are you sure you want to delete ${symbol}?`)) {
      try {
        await portfolioService.deleteHolding(symbol);
        await loadPortfolio(); // Reload portfolio data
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
    <div className="min-h-screen bg-neutral-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold text-neutral-900">Portfolio</h1>
                <p className="mt-1 text-sm text-neutral-600 font-medium">
                  Manage your investment holdings
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <PortfolioSelector
                selectedId={selectedPortfolio}
                onChange={setSelectedPortfolio}
              />
              <button
                onClick={loadPortfolio}
                disabled={isLoading}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 hover:border-neutral-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 shadow-sm font-medium"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow-md font-medium"
              >
                <Plus size={16} />
                Add Holding
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">{error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">{error}</p>
          </div>
        )}

        {/* Portfolio Summary */}
        <div className="mb-6">
          <PortfolioSummary portfolioData={portfolioData} isLoading={isLoading} />
        </div>

        {/* Filters */}
        <div className="mb-6">
          <HoldingsFilters
            filters={filters}
            onFilterChange={setFilters}
            totalHoldings={filteredHoldings.length}
          />
        </div>

        {/* Holdings Table */}
        <div>
          <HoldingsTable
            holdings={filteredHoldings}
            onEdit={handleEditHolding}
            onDelete={handleDeleteHolding}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Add/Edit Holding Form */}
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
    </div>
  );
};

export default PortfolioPage;
