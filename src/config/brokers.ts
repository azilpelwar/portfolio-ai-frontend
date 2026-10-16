// Broker configuration for multi-broker support
// Add new brokers here as they are implemented

import type { BrokerConfig, BrokerId } from '@/types/broker';

export const BROKER_CONFIGS = {
  kite: {
    id: 'kite',
    name: 'Kite Connect',
    displayName: 'Kite',
    provider: 'Zerodha Trading Platform',
    country: 'India',
    logo: 'K',
    colors: {
      primary: 'bg-cp-accent',
      primaryHover: 'hover:opacity-90',
      statusBg: 'bg-cp-canvas',
      statusBorder: 'border-cp-border',
      statusText: 'text-cp-muted'
    },
    features: ['Holdings Sync', 'Real-time Data', 'Order Placement (Coming Soon)'],
    status: 'active' // active, beta, coming_soon
  },
  
  plaid: {
    id: 'plaid',
    name: 'US/Canadian Brokers',
    displayName: 'US/Canadian Broker',
    provider: 'Powered by Plaid',
    country: 'US/Canada',
    logo: 'P',
    colors: {
      primary: 'bg-cp-accent',
      primaryHover: 'hover:opacity-90',
      statusBg: 'bg-cp-canvas',
      statusBorder: 'border-cp-border',
      statusText: 'text-cp-muted'
    },
    features: ['TD Ameritrade', 'Schwab', 'Wealthsimple', 'Questrade', 'Many More'],
    status: 'active'
  },
  
  // Add more brokers here as needed
  // robinhood: { ... },
  // interactive_brokers: { ... },
  // etc.
} satisfies Record<BrokerId, BrokerConfig>;

// Helper function to get broker config
export const getBrokerConfig = (brokerId: string): BrokerConfig | null => {
  if (brokerId in BROKER_CONFIGS) {
    return BROKER_CONFIGS[brokerId as BrokerId];
  }
  return null;
};

// Get all brokers including coming soon
export const getAllBrokers = (): BrokerConfig[] => {
  return Object.values(BROKER_CONFIGS);
};
