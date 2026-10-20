# CapitalPulse — Portfolio Management Frontend

AI-powered portfolio tracking: multi-currency holdings, broker sync (Kite + Plaid), bank cash via Gmail, and an AI chat assistant.

## Tech stack

- **React 19** + **TypeScript** (strict)
- **Vite 8** (dev server + production build)
- **React Router v7**
- **Tailwind CSS 3** + design tokens (`src/design/`)
- **Clerk** (`@clerk/clerk-react`) — JWT `Authorization: Bearer` on API calls
- **Charts:** TradingView `lightweight-charts` (via `src/design/charts/`)
- **Icons:** Icons8 Line Awesome via `react-icons/lia` (`AppIcon` in `src/design/Icons.tsx`)

## Prerequisites

- **Node.js** `^20.19.0` or `^22.12.0` or `>=24` (Vite 8 / toolchain engines; local smoke used Node 22)
- npm (lockfile is `package-lock.json`; do not use yarn)
- Backend API (`portfolio-ai-backend`) reachable from the browser
- Clerk application (publishable key)

## Setup

```bash
git clone <repository-url>
cd portfolio-ai-frontend
npm ci
cp .env.example .env.local
# Edit .env.local with real values — never commit it
npm run dev
```

App: [http://localhost:3000](http://localhost:3000) (port is fixed — OAuth redirect URIs are typically registered for `:3000`).

Full env docs: [docs/CONFIGURATION.md](docs/CONFIGURATION.md).

## Scripts

| Script | Command | Notes |
|--------|---------|--------|
| Dev | `npm run dev` or `npm start` | Vite on port **3000** (`strictPort`) |
| Typecheck | `npm run typecheck` | `tsc -b --noEmit` |
| Lint | `npm run lint` | ESLint flat config |
| Test | `npm test` | Vitest (`--passWithNoTests`) |
| Build | `npm run build` | `tsc -b && vite build` → **`build/`** |
| Preview | `npm run preview` | Serve production build on port 3000 |
| CI gate | `npm run ci` | `typecheck && lint && test && build` |

## Project structure (post–TS migration)

```
index.html
vite.config.ts
src/
  main.tsx
  app/                 # App shell, routes, layout, ProtectedRoute
  config/              # env.ts (only import.meta.env), brokers.ts
  lib/api/             # auth (Clerk JWT), client, errors, jwt
  services/            # portfolio, analytics, bank, currency, ai, broker/*
  contexts/  hooks/  types/  utils/
  design/              # tokens, Icons, charts, PageShell, …
  components/ui/       # shared primitives (Button, Card, Modal, …)
  features/            # auth, marketing, overview, portfolio, brokers,
                       # bank, family, chat, settings
  styles/index.css
```

Import alias: `@/*` → `src/*`. Features must not import other features (see `docs/TS_MIGRATION_PLAN.md` §4).

## Environment variables

Names keep the CRA-era `REACT_APP_*` prefix. Vite loads them via `envPrefix: 'REACT_APP_'`. Only `src/config/env.ts` reads `import.meta.env`.

| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_CLERK_PUBLISHABLE_KEY` | yes | Clerk publishable key (`pk_test_…` / `pk_live_…`) |
| `REACT_APP_API_BASE_URL` | yes | Backend API Gateway base (no trailing path for resources) |
| `REACT_APP_AI_API_URL` | yes | Still required by startup validation. Agent chat uses `REACT_APP_API_BASE_URL` (see CONFIGURATION) |
| `REACT_APP_PLAID_ENV` | no | `sandbox` \| `development` \| `production` (sandbox badge when `sandbox`) |

Template: [`.env.example`](.env.example).

## Auth

- Sign-in / sign-up use Clerk (`/login`, `/signup`).
- API requests send `Authorization: Bearer <Clerk session JWT>` from `src/lib/api/auth.ts`.
- There is **no** `X-User-ID` header.

## Deployment (S3 / static host)

1. Set production env vars at **build time** (Vite inlines `REACT_APP_*`).
2. `npm run build` — artifacts land in **`build/`** (not `dist/`).
3. Sync `build/` to S3 (or equivalent) + configure SPA fallback to `index.html`.
4. Update Clerk / Kite / Google OAuth redirect URLs for the production origin.

## Documentation

| Doc | Topic |
|-----|--------|
| [docs/CONFIGURATION.md](docs/CONFIGURATION.md) | Env vars, Vite, Clerk auth, BUG-09 |
| [docs/DESIGN_SYSTEM_GUIDE.md](docs/DESIGN_SYSTEM_GUIDE.md) | Pointer + UI primitives (tokens live in root guide) |
| [design_system.md](design_system.md) | Visual system source of truth |
| [docs/KITE_INTEGRATION.md](docs/KITE_INTEGRATION.md) | Kite OAuth + sync |
| [docs/MULTI_BROKER_SUPPORT.md](docs/MULTI_BROKER_SUPPORT.md) | Broker config / Plaid + Kite |
| [docs/DATA_FORMATS.md](docs/DATA_FORMATS.md) | API payload shapes |
| [docs/TS_MIGRATION_PLAN.md](docs/TS_MIGRATION_PLAN.md) | JS→TS migration plan (do not edit casually) |

## License

Proprietary — all rights reserved.
