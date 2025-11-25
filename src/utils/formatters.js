/**
 * Formatting utilities for currency and numbers
 */

export function formatCurrency(value, currency = 'USD') {
  if (value === null || value === undefined) return '$0.00';
  
  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  
  // Currency symbols
  const symbols = {
    'USD': '$',
    'CAD': 'C$',
    'INR': '₹'
  };
  
  const symbol = symbols[currency] || '$';
  
  // Format with commas
  const formatted = absValue.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  
  return `${sign}${symbol}${formatted}`;
}

export function formatPercent(value, decimals = 2) {
  if (value === null || value === undefined) return '0.00%';
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined) return '0';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

