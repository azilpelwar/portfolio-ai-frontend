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
      primary: 'from-orange-500 to-blue-600',
      primaryHover: 'from-orange-600 to-blue-700',
      statusBg: 'bg-orange-50',
      statusBorder: 'border-orange-200',
      statusText: 'text-orange-600'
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
      primary: 'from-red-600 to-blue-600',
      primaryHover: 'from-red-700 to-blue-700',
      statusBg: 'bg-red-50',
      statusBorder: 'border-red-200',
      statusText: 'text-red-600'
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
      primary: 'from-yellow-500 to-green-600',
      primaryHover: 'from-yellow-600 to-green-700',
      statusBg: 'bg-yellow-50',
      statusBorder: 'border-yellow-200',
      statusText: 'text-yellow-600'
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
      primary: 'from-blue-500 to-teal-500',
      primaryHover: 'from-blue-600 to-teal-600',
      statusBg: 'bg-blue-50',
      statusBorder: 'border-blue-200',
      statusText: 'text-blue-600'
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

