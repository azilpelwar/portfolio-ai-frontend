# CapitalPulse - Portfolio Management Frontend

A modern, AI-powered portfolio management application built with React. Track your investments, connect broker accounts, and get smart insights powered by AI.

## 🚀 Features

- **Portfolio Management**: Track holdings across multiple currencies (USD, CAD, INR)
- **Broker Integration**: Connect with Kite (Zerodha) to automatically sync holdings
- **AI Chat**: Get intelligent insights about your portfolio (Coming Soon)
- **Multi-Currency Support**: Manage investments in different currencies
- **Real-time Updates**: Live portfolio value updates and performance tracking
- **Secure Authentication**: Powered by Clerk authentication

## 🛠️ Tech Stack

- **Frontend**: React 19, React Router v7
- **Styling**: TailwindCSS, Lucide Icons
- **Authentication**: Clerk
- **Charts**: Recharts
- **Build Tool**: Create React App

## 📋 Prerequisites

- Node.js 16+ and npm/yarn
- Backend API running (portfolio-ai-backend)
- Clerk account for authentication
- (Optional) Kite Connect API credentials for broker integration

## 🔧 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd portfolio-ai-frontend
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
```

3. **Set up environment variables**

Create a `.env.local` file in the project root:

```bash
# Copy from the example
cp env.example .env.local
```

Edit `.env.local` with your actual values:
```bash
# Clerk Authentication (REQUIRED)
REACT_APP_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here

# Portfolio API Base URL (REQUIRED)
REACT_APP_API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/dev

# AI Analysis API Gateway URL (REQUIRED)
REACT_APP_AI_API_URL=https://your-ai-api-id.execute-api.us-east-1.amazonaws.com/dev/analyze
```

⚠️ **IMPORTANT**: Never commit `.env.local` to version control!

4. **Start the development server**
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Auth/           # Login and authentication
│   ├── Broker/         # Broker integration (Kite)
│   ├── Chat/           # AI chat interface
│   ├── Portfolio/      # Portfolio management
│   ├── LandingPage.js  # Public landing page
│   └── WaitlistPage.js # Waitlist signup
├── config/             # Configuration files
│   └── api.js          # API configuration
├── contexts/           # React contexts
│   └── AuthContext.js  # Authentication context
├── services/           # API services
│   ├── broker.js       # Broker API calls
│   └── portfolio.js    # Portfolio API calls
├── App.js              # Main app component
└── index.js            # App entry point
```

## 🔑 Environment Variables

All environment variables are **REQUIRED** for the app to function:

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_CLERK_PUBLISHABLE_KEY` | Clerk authentication key | `pk_test_...` |
| `REACT_APP_API_BASE_URL` | Backend API base URL | `https://api.yourdomain.com` |
| `REACT_APP_AI_API_URL` | AI analysis endpoint | `https://api.yourdomain.com/analyze` |

See `env.example` for template.

## 🔒 Security

- ✅ No API keys or secrets in code
- ✅ Environment variables for all sensitive data
- ✅ `.env.local` in `.gitignore`
- ✅ No hardcoded URLs or credentials
- ✅ Secure OAuth flow for broker connections

**Before committing:**
1. Verify no `.env.local` or sensitive data in commits
2. Check that all API URLs use environment variables
3. Review changes for accidentally committed secrets

## 📚 Available Scripts

- `npm start` - Run development server on http://localhost:3000
- `npm run build` - Build production bundle to `/build`
- `npm test` - Run test suite

## 🔗 Broker Integration

### Kite (Zerodha)

The app supports automatic holdings synchronization from Kite:

1. Navigate to Portfolio page
2. Click "Connect Kite Account"
3. Authorize on Kite OAuth page
4. Holdings automatically sync

See `docs/KITE_INTEGRATION.md` for detailed integration guide.

## 📖 Documentation

- [Configuration Guide](docs/CONFIGURATION.md) - Environment setup and configuration
- [Kite Integration](docs/KITE_INTEGRATION.md) - Broker integration details

## 🚀 Deployment

1. **Build production bundle**
```bash
npm run build
```

2. **Deploy `/build` folder to hosting**
   - Vercel, Netlify, AWS S3 + CloudFront, etc.

3. **Configure environment variables**
   - Set production environment variables in hosting platform
   - Update OAuth callback URLs in Kite dashboard

4. **Test production deployment**
   - Verify authentication works
   - Test broker connections
   - Check API connectivity

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📝 License

Proprietary - All rights reserved

## 🆘 Support

For issues or questions:
1. Check browser console for errors
2. Verify environment variables are set
3. Check backend API status
4. Review documentation in `/docs`

---

**Built with ❤️ for modern portfolio management**
