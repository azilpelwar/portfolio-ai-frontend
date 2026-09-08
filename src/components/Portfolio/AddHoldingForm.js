import React, { useState } from 'react';
import { Button } from '../Common/Button';
import { AppIcon } from '../../design/Icons';
import { lightPalette } from '../../design/tokens';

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
  const p = lightPalette;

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

  const inputClass = (hasError) =>
    `w-full px-3 py-2 bg-cp-canvas border rounded-cp text-cp-text placeholder:text-cp-muted focus:outline-none focus:border-cp-accent transition-colors ${
      hasError ? 'border-cp-loss' : 'border-cp-border hover:border-neutral-400'
    }`;

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-neutral-900/50 animate-fade-in"
        onClick={onClose}
      />
      
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-scale-in">
        <div className="bg-cp-card rounded-cp-lg border border-cp-border max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-cp-border">
            <h2 className="text-xl font-medium text-cp-text tracking-tight">Add New Holding</h2>
            <button
              onClick={handleClose}
              className="text-cp-muted hover:text-cp-text transition-colors"
            >
              <AppIcon name="close" size={22} color={p.textSecondary} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-cp-muted mb-1">
                Symbol *
              </label>
              <input
                type="text"
                value={formData.symbol}
                onChange={(e) => handleInputChange('symbol', e.target.value)}
                className={inputClass(!!errors.symbol)}
                placeholder="AAPL"
                maxLength={10}
              />
              {errors.symbol && (
                <div className="flex items-center mt-1 text-sm text-cp-loss">
                  <AppIcon name="alert" size={14} color={p.loss} className="mr-1" />
                  {errors.symbol}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-cp-muted mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                className={inputClass(false)}
                placeholder="Apple Inc."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-cp-muted mb-1">
                  Shares *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.shares}
                  onChange={(e) => handleInputChange('shares', e.target.value)}
                  className={`${inputClass(!!errors.shares)} tabular-nums`}
                  placeholder="100"
                  min="0.01"
                />
                {errors.shares && (
                  <div className="flex items-center mt-1 text-sm text-cp-loss">
                    <AppIcon name="alert" size={14} color={p.loss} className="mr-1" />
                    {errors.shares}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-cp-muted mb-1">
                  Avg Purchase Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.averagePurchasePrice}
                  onChange={(e) => handleInputChange('averagePurchasePrice', e.target.value)}
                  className={`${inputClass(!!errors.averagePurchasePrice)} tabular-nums`}
                  placeholder="150.00"
                  min="0.01"
                />
                {errors.averagePurchasePrice && (
                  <div className="flex items-center mt-1 text-sm text-cp-loss">
                    <AppIcon name="alert" size={14} color={p.loss} className="mr-1" />
                    {errors.averagePurchasePrice}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-cp-muted mb-1">
                  Currency
                </label>
                <select
                  value={formData.currency}
                  onChange={(e) => handleInputChange('currency', e.target.value)}
                  className={inputClass(false)}
                >
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-cp-muted mb-1">
                  Broker
                </label>
                <select
                  value={formData.broker}
                  onChange={(e) => handleInputChange('broker', e.target.value)}
                  className={inputClass(false)}
                >
                  {brokers.map(broker => (
                    <option key={broker} value={broker}>{broker}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-cp-muted mb-1">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className={inputClass(false)}
                placeholder="Optional notes about this holding..."
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={isLoading}
                loading={isLoading}
                className="flex-1"
                icon={!isLoading ? <AppIcon name="plus" size={16} color="currentColor" /> : undefined}
              >
                {isLoading ? 'Adding...' : 'Add Holding'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddHoldingForm;
