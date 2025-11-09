# CapitalPulse Frontend Documentation

This directory contains comprehensive documentation for the CapitalPulse frontend application.

## Documentation Index

### Project Setup & Configuration
- **[CONFIGURATION.md](./CONFIGURATION.md)** - Environment variables, API configuration, and setup instructions

### Feature Documentation
- **[UI_RESTRUCTURE_PHASE1.md](./UI_RESTRUCTURE_PHASE1.md)** - Phase 1 UI/UX restructure implementation guide
  - Dashboard, Portfolio, Brokers, Family, Settings pages
  - Navigation structure
  - Component architecture
  - Design system

- **[LANDING_PAGE_REDESIGN.md](./LANDING_PAGE_REDESIGN.md)** - Comprehensive landing page redesign
  - Modern, conversion-focused design
  - Modular component architecture
  - Benefits-focused messaging
  - Mobile-first responsive design

- **[MULTI_BROKER_SUPPORT.md](./MULTI_BROKER_SUPPORT.md)** - Multi-broker integration architecture
  - Broker connection flow
  - Holdings sync implementation
  - Supported brokers and planned integrations

- **[KITE_INTEGRATION.md](./KITE_INTEGRATION.md)** - Zerodha Kite API integration
  - Authentication flow
  - API implementation details
  - India-specific broker integration

## Application Structure

### Public Pages
- **Landing Page** (`/`) - Marketing page with waitlist signup
- **Waitlist Page** (`/waitlist`) - Waitlist registration form

### Authenticated Pages
1. **Dashboard** (`/dashboard`) - High-level portfolio overview
2. **Portfolio** (`/portfolio`) - Detailed holdings management with filters
3. **Brokers** (`/brokers`) - Broker connection management
4. **Family** (`/family`) - Family wealth overview
5. **AI Chat** (`/chat`) - AI-powered investment assistant
6. **Settings** (`/settings`) - User preferences and account management

### Key Features
- Multi-currency support (USD, CAD, INR)
- Automated broker synchronization (Plaid, Zerodha)
- Real-time portfolio tracking
- Family wealth aggregation
- AI-powered investment insights (coming soon)

## Development

### Technology Stack
- **Framework**: React 19
- **Routing**: React Router v7
- **Styling**: Tailwind CSS
- **Authentication**: Clerk
- **Charts**: Recharts
- **Icons**: Lucide React

### Component Structure
```
src/components/
├── Landing/         # Landing page sections (7 modular components)
├── Dashboard/       # Overview and quick stats
├── Portfolio/       # Holdings management with filters
├── Broker/          # Broker integrations
├── Family/          # Family wealth features
├── Chat/            # AI chat interface
├── Settings/        # User preferences
├── Auth/            # Authentication pages
└── Common/          # Shared components
```

### Landing Page Components
```
Landing/
├── HeroSection.js           # Hero with value props and CTAs
├── ProblemSection.js        # Pain points and challenges
├── SolutionSection.js       # How it works (3 steps)
├── BenefitsSection.js       # 6 key benefits
├── PersonasSection.js       # Target user personas
├── FAQSection.js            # Frequently asked questions
└── FinalCTASection.js       # Final conversion push
```

## Design Principles

1. **Benefits Over Features** - Focus on outcomes, not technical specs
2. **Mobile First** - Design for mobile, enhance for desktop
3. **Consistent Icons** - Lucide React icons throughout
4. **Authentic Content** - No made-up numbers or fake testimonials
5. **Progressive Disclosure** - Show overview first, details on demand

## Contributing

When adding new features:
1. Update relevant documentation in this directory
2. Follow the established component structure
3. Maintain consistency with the design system
4. Add appropriate tests
5. Ensure mobile responsiveness

## Support

For questions or issues, please refer to the specific documentation files or contact the development team.
