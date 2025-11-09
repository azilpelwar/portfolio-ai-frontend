import React, { useState } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';

const AddHoldingForm = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    symbol: '',
    companyName: '',
    shares: '',
    averagePurchasePrice: '',
    currency: 'USD',
    broker: 'Manual',
    notes: ''
  });
  const [errors, setErrors] = useState({});

  const currencies = ['USD', 'CAD', 'INR'];
  const brokers = ['Zerodha', 'Wealthsimple', 'Questrade', 'Manual'];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.symbol.trim()) {
      newErrors.symbol = 'Symbol is required';
    } else if (formData.symbol.length > 10) {
      newErrors.symbol = 'Symbol must be 10 characters or less';
    }
    
    if (!formData.shares || parseFloat(formData.shares) <= 0) {
      newErrors.shares = 'Shares must be greater than 0';
    }
    
    if (!formData.averagePurchasePrice || parseFloat(formData.averagePurchasePrice) <= 0) {
      newErrors.averagePurchasePrice = 'Average purchase price must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      const holdingData = {
        symbol: formData.symbol.toUpperCase().trim(),
        shares: parseFloat(formData.shares),
        averagePurchasePrice: parseFloat(formData.averagePurchasePrice), // Changed key name
        currency: formData.currency,
        broker: formData.broker,
        totalInvested: parseFloat(formData.shares) * parseFloat(formData.averagePurchasePrice), // Calculate total invested
        notes: formData.notes || undefined
      };
      
      onSubmit(holdingData);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const resetForm = () => {
    setFormData({
      symbol: '',
      companyName: '',
      shares: '',
      averagePurchasePrice: '',
      currency: 'USD',
      broker: 'Manual',
      notes: ''
    });
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with blur */}
      <div 
        className="
          fixed inset-0 z-40
          bg-neutral-900/60 backdrop-blur-sm
          animate-fade-in
        "
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="
        fixed inset-0 z-50
        flex items-center justify-center
        p-4
        animate-scale-in
      ">
        <div className="
          bg-white
          rounded-2xl
          shadow-2xl
          max-w-md w-full
          max-h-[90vh] overflow-y-auto
          border border-neutral-200
          animate-scale-in
        ">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-neutral-900">Add New Holding</h2>
          <button
            onClick={handleClose}
            className="text-neutral-400 hover:text-neutral-600 transition-colors click-scale"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Symbol */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Symbol *
            </label>
            <input
              type="text"
              value={formData.symbol}
              onChange={(e) => handleInputChange('symbol', e.target.value)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                errors.symbol ? 'border-red-300 focus:ring-red-500' : 'border-neutral-300 hover:border-neutral-400'
              }`}
              placeholder="AAPL"
              maxLength={10}
            />
            {errors.symbol && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle size={14} className="mr-1" />
                {errors.symbol}
              </div>
            )}
          </div>

          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={formData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 hover:border-neutral-400 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200"
              placeholder="Apple Inc."
            />
          </div>

          {/* Shares and Price Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Shares *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.shares}
                onChange={(e) => handleInputChange('shares', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.shares ? 'border-red-300 focus:ring-red-500' : 'border-neutral-300 hover:border-neutral-400'
                }`}
                placeholder="100"
                min="0.01"
              />
              {errors.shares && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle size={14} className="mr-1" />
                  {errors.shares}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Avg Purchase Price *
              </label>
                              <input
                  type="number"
                  step="0.01"
                  value={formData.averagePurchasePrice}
                  onChange={(e) => handleInputChange('averagePurchasePrice', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.averagePurchasePrice ? 'border-red-300 focus:ring-red-500' : 'border-neutral-300 hover:border-neutral-400'
                  }`}
                  placeholder="150.00"
                  min="0.01"
                />
                {errors.averagePurchasePrice && (
                  <div className="flex items-center mt-1 text-sm text-red-600">
                    <AlertCircle size={14} className="mr-1" />
                    {errors.averagePurchasePrice}
                  </div>
                )}
            </div>
          </div>

          {/* Currency and Broker Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 hover:border-neutral-400 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200"
              >
                {currencies.map(currency => (
                  <option key={currency} value={currency}>{currency}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Broker
              </label>
              <select
                value={formData.broker}
                onChange={(e) => handleInputChange('broker', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 hover:border-neutral-400 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200"
              >
                {brokers.map(broker => (
                  <option key={broker} value={broker}>{broker}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 hover:border-neutral-400 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200"
              placeholder="Optional notes about this holding..."
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 click-scale shadow-sm hover:shadow-md"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Adding...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Add Holding
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-md hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors click-scale"
            >
              Cancel
            </button>
          </div>
        </form>
        </div>
      </div>
    </>
  );
};

export default AddHoldingForm;
