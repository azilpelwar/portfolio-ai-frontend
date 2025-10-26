import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { portfolioService } from '../../services/portfolio';
import { brokerService } from '../../services/broker';
import { useAuth } from '../../contexts/AuthContext';
import PortfolioSummary from './PortfolioSummary';
import HoldingsTable from './HoldingsTable';
import AddHoldingForm from './AddHoldingForm';
import BrokerConnection from '../Broker/BrokerConnection';
import { getActiveBrokers, getAllBrokers } from '../../config/brokers';

const PortfolioPage = () => {
  const [portfolioData, setPortfolioData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHolding, setEditingHolding] = useState(null);
  const [error, setError] = useState(null);
  const [brokerStatus, setBrokerStatus] = useState(null); // Shared broker status for all broker components
  const [isLoadingBrokerStatus, setIsLoadingBrokerStatus] = useState(true); // Track broker status loading
  
  // Use refs to prevent duplicate calls (especially in React Strict Mode)
  const hasLoadedPortfolio = React.useRef(false);
  const hasLoadedBrokerStatus = React.useRef(false);

  // Load portfolio data on component mount
  useEffect(() => {
    const loadData = async () => {
      // Only load once, even if React Strict Mode re-runs effect
      if (!hasLoadedPortfolio.current) {
        hasLoadedPortfolio.current = true;
        await loadPortfolio();
      }
      
      // Small delay before loading broker status to avoid auth token conflicts
      if (!hasLoadedBrokerStatus.current) {
        await new Promise(resolve => setTimeout(resolve, 100));
        hasLoadedBrokerStatus.current = true;
        await loadBrokerStatus();
      }
    };
    
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPortfolio = async () => {
    // Prevent multiple simultaneous calls
    if (isLoading) {
      console.log('Portfolio already loading, skipping...');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('📊 Loading portfolio data...');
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
      console.log('✅ Portfolio loaded successfully');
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

  const loadBrokerStatus = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingBrokerStatus && brokerStatus !== null) {
      console.log('Broker status already loading, skipping...');
      return;
    }
    
    try {
      setIsLoadingBrokerStatus(true);
      console.log('🔌 Loading broker status...');
      const status = await brokerService.getBrokerStatus();
      setBrokerStatus(status);
      console.log('✅ Broker status loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load broker status:', error);
      // Don't fail the whole page, just log the error
      setBrokerStatus({ brokers: {} });
    } finally {
      setIsLoadingBrokerStatus(false);
    }
  };

  const handleBrokerHoldingsSynced = (holdings, brokerId) => {
    // Refresh portfolio data and broker status after sync
    console.log(`✅ Holdings synced from ${brokerId}:`, holdings?.length || 0);
    // Reset refs to allow refresh
    hasLoadedPortfolio.current = false;
    hasLoadedBrokerStatus.current = false;
    // Delay to avoid race conditions
    setTimeout(() => {
      loadPortfolio();
      loadBrokerStatus();
    }, 300);
  };

  const handleBrokerConnectionChange = (isConnected, brokerId) => {
    // Handle broker connection status change
    console.log(`🔌 ${brokerId} connection status changed:`, isConnected);
    // Only refresh when connected, with delay to avoid race conditions
    if (isConnected) {
      // Reset refs to allow refresh
      hasLoadedPortfolio.current = false;
      hasLoadedBrokerStatus.current = false;
      setTimeout(() => {
        loadPortfolio();
        loadBrokerStatus();
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Portfolio Management</h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage your investments across multiple currencies and brokers
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={loadPortfolio}
                disabled={isLoading}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                Add Holding
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Broker Connections */}
        <div className="mb-8">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Broker Integrations</h2>
            <p className="text-sm text-gray-600">Connect your trading accounts to automatically sync holdings from multiple brokers</p>
          </div>
          
          {/* Grid of broker connections - shows active and coming soon brokers */}
          {isLoadingBrokerStatus ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading broker status...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active brokers */}
              {getActiveBrokers().map(broker => (
                <BrokerConnection
                  key={broker.id}
                  brokerId={broker.id}
                  brokerStatus={brokerStatus} // Pass shared broker status
                  onHoldingsSynced={handleBrokerHoldingsSynced}
                  onConnectionChange={handleBrokerConnectionChange}
                />
              ))}
              
              {/* Coming soon brokers - show first 2 */}
              {getAllBrokers()
                .filter(broker => broker.status === 'coming_soon')
                .slice(0, 2)
                .map(broker => (
                  <BrokerConnection
                    key={broker.id}
                    brokerId={broker.id}
                    brokerStatus={brokerStatus} // Pass shared broker status
                    onHoldingsSynced={handleBrokerHoldingsSynced}
                    onConnectionChange={handleBrokerConnectionChange}
                  />
                ))
              }
            </div>
          )}
        </div>

        {/* Portfolio Summary */}
        <div className="mb-8">
          <PortfolioSummary portfolioData={portfolioData} isLoading={isLoading} />
        </div>

        {/* Holdings Table */}
        <div className="mb-8">
          <HoldingsTable
            holdings={portfolioData?.holdings || []}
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
