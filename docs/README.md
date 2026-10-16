# CapitalPulse Frontend Documentation

Index for docs under `docs/`. For product setup, start with the root [README.md](../README.md).

## Documentation index

### Setup & configuration

- **[CONFIGURATION.md](./CONFIGURATION.md)** — Vite env (`REACT_APP_*`), Clerk JWT auth, BUG-09 AI URL note, scripts
- **[DESIGN_SYSTEM_GUIDE.md](./DESIGN_SYSTEM_GUIDE.md)** — UI primitive paths; visual rules in root [`design_system.md`](../design_system.md)

### Features

- **[MULTI_BROKER_SUPPORT.md](./MULTI_BROKER_SUPPORT.md)** — Kite + Plaid architecture
- **[KITE_INTEGRATION.md](./KITE_INTEGRATION.md)** — Zerodha Kite OAuth + sync
- **[DATA_FORMATS.md](./DATA_FORMATS.md)** — Expected API payload shapes

### Migration

- **[TS_MIGRATION_PLAN.md](./TS_MIGRATION_PLAN.md)** — JS → TypeScript plan (agents: do not edit)
- **[migration/findings/](./migration/findings/)** — Per-agent findings (`P0`…`P6`, `R*`, waves)

## Application routes (high level)

| Route | Feature |
|-------|---------|
| `/` | Marketing landing + waitlist |
| `/login`, `/signup` | Clerk auth |
| `/overview` (+ redirects from `/dashboard`, `/analytics`) | Overview / analytics |
| `/portfolio` | Holdings |
| `/brokers` | Kite + Plaid |
| `/auth/broker/callback` | Kite OAuth callback |
| `/bank-accounts` | Bank / Gmail sync |
| `/auth/gmail/callback` | Gmail OAuth popup callback |
| `/family` | Family (UI stub) |
| `/chat` | AI chat |
| `/settings` | Settings (partial stubs) |

## Source layout

```
src/
├── app/                 # providers, routes, AppLayout, ProtectedRoute
├── config/              # env.ts, brokers.ts
├── lib/api/             # auth (Clerk JWT), client, errors, jwt
├── services/            # portfolio, analytics, bank, currency, ai, broker/*
├── contexts/  hooks/  types/  utils/
├── design/              # tokens, Icons, charts, PageShell, …
├── components/ui/       # Button, Card, Modal, Alert, …
├── features/
│   ├── auth/
│   ├── marketing/       # LandingPage, WaitlistPage, sections/*
│   ├── overview/
│   ├── portfolio/
│   ├── brokers/
│   ├── bank/
│   ├── family/
│   ├── chat/
│   └── settings/
└── styles/index.css
```

## Development stack

- React 19 + TypeScript (strict) + Vite 8
- React Router v7, Tailwind CSS 3, Clerk
- Charts: `lightweight-charts` via `src/design/charts/`
- Icons: `react-icons/lia` via `AppIcon`
- Tests: Vitest

```bash
npm run dev          # :3000
npm run typecheck
npm run lint
npm test
npm run build        # → build/
npm run ci           # typecheck && lint && test && build
```

## Contributing

1. Keep env secrets out of git (use `.env.example` as the template).
2. Follow `design_system.md` tokens; import UI from `@/components/ui/*`.
3. Features must not import other features.
4. Update the relevant doc when paths or auth behaviour change.
