// Broker configuration for multi-broker support
// Add new brokers here as they are implemented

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
  
  questrade: {
    id: 'questrade',
    name: 'Questrade',
    displayName: 'Questrade',
    provider: 'Canadian Online Broker',
    country: 'Canada',
    logo: 'Q',
    colors: {
      primary: 'bg-neutral-500',
      primaryHover: 'hover:opacity-90',
      statusBg: 'bg-cp-canvas',
      statusBorder: 'border-cp-border',
      statusText: 'text-cp-muted'
    },
    features: ['Holdings Sync', 'Portfolio Analytics'],
    status: 'coming_soon'
  },
  
  wealthsimple: {
    id: 'wealthsimple',
    name: 'Wealthsimple Trade',
    displayName: 'Wealthsimple',
    provider: 'Canadian Investment Platform',
    country: 'Canada',
    logo: 'W',
    colors: {
      primary: 'bg-neutral-500',
      primaryHover: 'hover:opacity-90',
      statusBg: 'bg-cp-canvas',
      statusBorder: 'border-cp-border',
      statusText: 'text-cp-muted'
    },
    features: ['Holdings Sync', 'Tax-Free Accounts'],
    status: 'coming_soon'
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
};

// Helper function to get broker config
export const getBrokerConfig = (brokerId) => {
  return BROKER_CONFIGS[brokerId] || null;
};

// Get all active brokers
export const getActiveBrokers = () => {
  return Object.values(BROKER_CONFIGS).filter(broker => broker.status === 'active');
};

// Get all brokers including coming soon
export const getAllBrokers = () => {
  return Object.values(BROKER_CONFIGS);
};
