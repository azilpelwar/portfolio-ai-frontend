# Data Format Documentation

This document describes the expected data formats for API responses used throughout the application.

## Table of Contents
- [Family Data](#family-data)
- [Recent Activity](#recent-activity)
- [Portfolio Data](#portfolio-data)

---

## Family Data

**Endpoint:** `/family` (to be implemented)  
**Component:** `src/features/family/FamilyPage.tsx`

### Response Format

```typescript
{
  totalNetWorth: {
    USD: number,  // Total net worth in USD
    CAD: number,  // Total net worth in CAD
    INR: number   // Total net worth in INR
  },
  monthlyChange: number,  // Percentage change this month (e.g., 2.3 for 2.3%)
  yearlyChange: number,   // Percentage change this year (e.g., 12.5 for 12.5%)
  members: [
    {
      id: number | string,
      name: string,              // Full name (e.g., "John Doe")
      relation: string,          // Relation: 'self', 'spouse', 'child', 'parent', 'sibling', 'other'
      email: string,             // Email address
      totalValue: {
        USD: number,
        CAD: number,
        INR: number
      },
      portfolios: number,        // Number of portfolios
      holdings: number,          // Total number of holdings
      joinedDate: string,        // ISO date string (e.g., "2025-01-15")
      lastActive: string         // ISO datetime string (e.g., "2025-10-27T10:30:00Z")
    }
  ],
  allocation: {
    byCurrency: [
      { currency: string, value: number, percentage: number }  // e.g., { currency: 'USD', value: 127450, percentage: 60 }
    ],
    bySector: [
      { sector: string, percentage: number }  // e.g., { sector: 'Technology', percentage: 35 }
    ],
    byRisk: [
      { level: string, percentage: number }   // e.g., { level: 'Low', percentage: 30 }
    ]
  }
}
```

### Example

```json
{
  "totalNetWorth": {
    "USD": 127450,
    "CAD": 35000,
    "INR": 500000
  },
  "monthlyChange": 2.3,
  "yearlyChange": 12.5,
  "members": [
    {
      "id": 1,
      "name": "John Doe",
      "relation": "self",
      "email": "john@example.com",
      "totalValue": {
        "USD": 75200,
        "CAD": 20000,
        "INR": 300000
      },
      "portfolios": 2,
      "holdings": 23,
      "joinedDate": "2025-01-15",
      "lastActive": "2025-10-27T10:30:00Z"
    }
  ],
  "allocation": {
    "byCurrency": [
      { "currency": "USD", "value": 127450, "percentage": 60 },
      { "currency": "CAD", "value": 35000, "percentage": 25 },
      { "currency": "INR", "value": 500000, "percentage": 15 }
    ],
    "bySector": [
      { "sector": "Technology", "percentage": 35 },
      { "sector": "Finance", "percentage": 25 },
      { "sector": "Healthcare", "percentage": 20 }
    ],
    "byRisk": [
      { "level": "Low", "percentage": 30 },
      { "level": "Medium", "percentage": 50 },
      { "level": "High", "percentage": 20 }
    ]
  }
}
```

---

## Recent Activity

**Endpoint:** `/activity/recent` (to be implemented)  
**Component:** Recent activity UI not present in the current tree (endpoint still to be implemented)

### Response Format

```typescript
[
  {
    id: number | string,           // Unique identifier
    type: string,                   // Activity type: 'sync', 'add', 'connect', 'update', 'delete'
    user: string,                   // User who performed the action (e.g., "John", "You")
    broker?: string,                // Broker name (for 'sync' and 'connect' types)
    symbol?: string,                // Stock symbol (for 'add', 'update', 'delete' types)
    shares?: number,                // Number of shares (for 'add', 'update' types)
    timestamp: string,              // ISO datetime string (e.g., "2025-10-27T10:30:00Z")
    description: string             // Human-readable description (e.g., "Synced TD Ameritrade holdings")
  }
]
```

### Activity Types

- `sync` - Broker holdings were synced
- `add` - A new holding was added
- `connect` - A broker account was connected
- `update` - An existing holding was updated
- `delete` - A holding was removed

### Example

```json
[
  {
    "id": 1,
    "type": "sync",
    "user": "John",
    "broker": "TD Ameritrade",
    "timestamp": "2025-10-27T10:30:00Z",
    "description": "Synced TD Ameritrade holdings"
  },
  {
    "id": 2,
    "type": "add",
    "user": "You",
    "symbol": "AAPL",
    "shares": 10,
    "timestamp": "2025-10-27T09:30:00Z",
    "description": "Added 10 shares of AAPL"
  },
  {
    "id": 3,
    "type": "connect",
    "user": "Sarah",
    "broker": "Questrade",
    "timestamp": "2025-10-27T08:15:00Z",
    "description": "Connected Questrade account"
  }
]
```

---

## Portfolio Data

**Endpoint:** `/portfolio`  
**Component:** `src/features/portfolio/PortfolioPage.tsx`, `src/features/overview/OverviewPage.tsx`, `src/features/chat/ChatPage.tsx`

### Response Format

```typescript
{
  success: boolean,
  data: [
    {
      symbol: string,              // Stock symbol (e.g., "AAPL")
      name?: string,               // Company name
      shares: number,              // Number of shares
      currency: string,            // Currency code: 'USD', 'CAD', 'INR'
      totalInvested: number,       // Total amount invested
      currentValue: number,        // Current market value
      averagePurchasePrice: number, // Average purchase price per share
      assetType?: string           // Asset type: 'Stock', 'ETF', 'Mutual Fund', etc.
    }
  ],
  timestamp?: string               // ISO datetime string of last update
}
```

### Example

```json
{
  "success": true,
  "data": [
    {
      "symbol": "AAPL",
      "name": "Apple Inc.",
      "shares": 10,
      "currency": "USD",
      "totalInvested": 1500.00,
      "currentValue": 1750.00,
      "averagePurchasePrice": 150.00,
      "assetType": "Stock"
    }
  ],
  "timestamp": "2025-10-27T10:30:00Z"
}
```

---

## Notes

- All monetary values should be numbers (not strings)
- All timestamps should be ISO 8601 format strings
- Currency codes should follow ISO 4217 standard (USD, CAD, INR, etc.)
- Percentages should be numbers (e.g., 2.3 for 2.3%, not "2.3%")
- Empty arrays should be returned as `[]`, not `null`
- Missing optional fields should be omitted rather than set to `null`

