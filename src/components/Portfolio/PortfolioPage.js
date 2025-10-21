import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { portfolioService } from '../../services/portfolio';
import { useAuth } from '../../contexts/AuthContext';
import PortfolioSummary from './PortfolioSummary';
import HoldingsTable from './HoldingsTable';
import AddHoldingForm from './AddHoldingForm';
import BrokerConnection from '../Broker/BrokerConnection';

const PortfolioPage = () => {
  const [portfolioData, setPortfolioData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHolding, setEditingHolding] = useState(null);
  const [error, setError] = useState(null);

  // Load portfolio data on component mount
  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = async () => {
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
      console.error('Failed to load portfolio:', error);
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

  const handleBrokerHoldingsSynced = (holdings) => {
    // Refresh portfolio data after broker sync
    loadPortfolio();
  };

  const handleBrokerConnectionChange = (isConnected) => {
    // Handle broker connection status change
    console.log('Broker connection status changed:', isConnected);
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
        {/* Broker Connection */}
        <div className="mb-8">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Broker Integration</h2>
            <p className="text-sm text-gray-600">Connect your trading account to automatically sync holdings</p>
          </div>
          <BrokerConnection
            onHoldingsSynced={handleBrokerHoldingsSynced}
            onConnectionChange={handleBrokerConnectionChange}
          />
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
