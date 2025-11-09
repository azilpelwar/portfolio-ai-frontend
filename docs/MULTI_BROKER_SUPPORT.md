# Multi-Broker Support Guide

## Overview

The CapitalPulse frontend supports multiple broker integrations. The architecture is designed to be extensible, allowing you to easily add new brokers as they are implemented in the backend.

## Current Broker Support

| Broker | Status | Country | Features |
|--------|--------|---------|----------|
| **Kite (Zerodha)** | ✅ Active | India | Holdings sync, Real-time data |
| **Questrade** | 🚧 Coming Soon | Canada | Holdings sync, Portfolio analytics |
| **Wealthsimple** | 🚧 Coming Soon | Canada | Holdings sync, Tax-free accounts |

---

## Architecture

### 1. Broker Configuration (`src/config/brokers.js`)

All broker metadata is centralized in the broker configuration file:

```javascript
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
      primaryHover: 'from-orange-600 to-blue-700'
    },
    features: ['Holdings Sync', 'Real-time Data'],
    status: 'active' // active, beta, coming_soon
  }
};
```

### 2. Broker Connection Component (`src/components/Broker/BrokerConnection.js`)

The component is broker-agnostic and accepts a `brokerId` prop:

```javascript
<BrokerConnection
  brokerId="kite"
  onHoldingsSynced={handleSync}
  onConnectionChange={handleStatusChange}
/>
```

### 3. Broker Service (`src/services/broker.js`)

Service methods follow a naming convention:
- `initiate{Broker}Auth()` - Start OAuth flow
- `handle{Broker}Callback()` - Process OAuth callback
- `sync{Broker}Holdings()` - Sync holdings
- `disconnect{Broker}()` - Disconnect broker

---

## How to Add a New Broker

### Step 1: Add Broker Configuration

Edit `src/config/brokers.js`:

```javascript
export const BROKER_CONFIGS = {
  // ... existing brokers
  
  robinhood: {
    id: 'robinhood',
    name: 'Robinhood',
    displayName: 'Robinhood',
    provider: 'US Trading Platform',
    country: 'United States',
    logo: 'R',  // Or use a custom icon component
    colors: {
      primary: 'from-green-500 to-emerald-600',
      primaryHover: 'from-green-600 to-emerald-700',
      statusBg: 'bg-green-50',
      statusBorder: 'border-green-200',
      statusText: 'text-green-600'
    },
    features: ['Holdings Sync', 'Crypto Trading', 'Options'],
    status: 'coming_soon'  // Change to 'active' when ready
  }
};
```

### Step 2: Add Service Methods

Edit `src/services/broker.js`:

```javascript
export const brokerService = {
  // ... existing methods
  
  // Initiate Robinhood OAuth
  async initiateRobinhoodAuth() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/broker/robinhood/auth'), {
        method: 'POST',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to initiate Robinhood auth`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to initiate Robinhood auth:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to initiate Robinhood authentication.');
    }
  },

  // Sync Robinhood holdings
  async syncRobinhoodHoldings() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/broker/robinhood/holdings'), {
        method: 'GET',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to sync Robinhood holdings`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to sync Robinhood holdings:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to sync Robinhood holdings.');
    }
  },

  // Disconnect Robinhood
  async disconnectRobinhood() {
    const makeRequest = async () => {
      const headers = await getAuthHeaders();
      const response = await fetch(getApiUrl('/broker/robinhood/disconnect'), {
        method: 'DELETE',
        headers
      });
      
      if (!response.ok) {
        const error = new Error(`Failed to disconnect Robinhood`);
        error.status = response.status;
        throw error;
      }
      
      return await response.json();
    };

    try {
      return await makeRequest();
    } catch (error) {
      console.error('Failed to disconnect Robinhood:', error);
      if (error.status) {
        return await handleApiError(error, makeRequest);
      }
      throw new Error('Failed to disconnect Robinhood.');
    }
  }
};
```

### Step 3: Update BrokerConnection Component

The `BrokerConnection` component automatically handles new brokers through the switch statements. No changes needed unless you have broker-specific UI requirements.

### Step 4: Add OAuth Callback Route (if needed)

If the broker uses a different callback URL, add a route in `src/App.js`:

```javascript
<Route path="/auth/robinhood/callback" element={<OAuthCallback brokerId="robinhood" />} />
```

### Step 5: Create OAuth Callback Handler (if needed)

If broker-specific callback handling is needed, create `src/components/Broker/RobinhoodOAuthCallback.js` or extend the existing `OAuthCallback.js` component.

### Step 6: Update Portfolio Page (Optional)

The `PortfolioPage` automatically shows all active and coming soon brokers. No changes needed unless you want to customize the display.

### Step 7: Change Status to Active

Once backend implementation is complete and tested:

1. Update broker config status: `status: 'active'`
2. Test OAuth flow end-to-end
3. Verify holdings sync works
4. Test disconnect functionality

---

## Component Props

### BrokerConnection

```typescript
interface BrokerConnectionProps {
  brokerId: string;           // Required: 'kite', 'questrade', etc.
  onHoldingsSynced?: (holdings: any[], brokerId: string) => void;
  onConnectionChange?: (isConnected: boolean, brokerId: string) => void;
}
```

### Usage Example

```javascript
import { BrokerConnection } from '../components/Broker/BrokerConnection';
import { getActiveBrokers } from '../config/brokers';

function MyComponent() {
  const handleSync = (holdings, brokerId) => {
    console.log(`Synced ${holdings.length} from ${brokerId}`);
  };

  const handleConnection = (isConnected, brokerId) => {
    console.log(`${brokerId} ${isConnected ? 'connected' : 'disconnected'}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {getActiveBrokers().map(broker => (
        <BrokerConnection
          key={broker.id}
          brokerId={broker.id}
          onHoldingsSynced={handleSync}
          onConnectionChange={handleConnection}
        />
      ))}
    </div>
  );
}
```

---

## API Response Format

The broker status API should return:

```json
{
  "success": true,
  "userId": "user_xxx",
  "totalConnections": 2,
  "activeConnections": 2,
  "brokers": {
    "kite": {
      "connected": true,
      "connectedAt": "2025-10-21T21:55:39.592Z",
      "disconnectedAt": null,
      "lastSyncAt": "2025-10-21T22:00:00.000Z",
      "userName": "John Doe",
      "email": "john@example.com"
    },
    "robinhood": {
      "connected": true,
      "connectedAt": "2025-10-21T20:00:00.000Z",
      "disconnectedAt": null,
      "lastSyncAt": "2025-10-21T21:30:00.000Z",
      "userName": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

---

## Styling Guidelines

### Broker Colors

Choose brand-appropriate colors:
- **Kite (Zerodha)**: Orange to Blue gradient
- **Questrade**: Red to Blue gradient
- **Wealthsimple**: Yellow to Green gradient
- **Robinhood**: Green to Emerald gradient

Use Tailwind CSS gradient classes: `from-{color}-{shade} to-{color}-{shade}`

### Logo Display

Options for broker logos:
1. **Single Letter**: Simple text logo (e.g., "K" for Kite)
2. **Custom Icon**: Import SVG or icon component
3. **Image**: Use broker's official logo

```javascript
// Option 1: Letter
logo: 'K'

// Option 2: Icon component
import { KiteIcon } from '../icons';
logo: <KiteIcon />

// Option 3: Image
logo: <img src="/logos/broker.svg" alt="Broker" />
```

---

## Testing Checklist

When adding a new broker:

- [ ] Configuration added to `brokers.js`
- [ ] Service methods implemented
- [ ] OAuth flow tested
- [ ] Holdings sync working
- [ ] Disconnect functionality working
- [ ] UI displays correctly
- [ ] Error handling works
- [ ] Mobile responsive
- [ ] Status indicators accurate
- [ ] User info displays correctly

---

## Troubleshooting

### Broker Not Showing

1. Check `status` field in broker config
2. Verify broker is returned by `getActiveBrokers()` or `getAllBrokers()`
3. Check console for errors

### Connection Status Not Updating

1. Verify API response format matches expected structure
2. Check `status?.brokers?.[brokerId]` path
3. Ensure `onConnectionChange` callback is working

### OAuth Redirect Not Working

1. Verify callback URL registered with broker
2. Check OAuth route in `App.js`
3. Verify `authUrl` returned from API

---

## Future Enhancements

Planned improvements for multi-broker support:

1. **Broker Priority**: Set primary broker for default operations
2. **Batch Sync**: Sync all connected brokers at once
3. **Conflict Resolution**: Handle duplicate holdings across brokers
4. **Broker Health**: Monitor broker API status
5. **Usage Analytics**: Track sync frequency and errors per broker

---

## References

- [Broker Configuration](../config/brokers.js)
- [Broker Service](../services/broker.js)
- [Broker Connection Component](../components/Broker/BrokerConnection.js)
- [Kite Integration Guide](./KITE_INTEGRATION.md)

---

**Last Updated**: October 21, 2025  
**Version**: 2.0.0  
**Status**: Production Ready

