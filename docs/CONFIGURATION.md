# Configuration Guide

Vite + TypeScript frontend. Environment variables use the legacy **`REACT_APP_*`** prefix so existing `.env.local` / CI secrets keep working. Vite is configured with `envPrefix: 'REACT_APP_'` (`vite.config.ts`). Production values are **inlined at build time** into the `build/` bundle.

## Setup

1. Copy the template: `cp .env.example .env.local`
2. Fill in real values (never commit `.env.local`)
3. Restart the dev server after any env change (`npm run dev`)

Vite also loads `.env`, `.env.local`, `.env.[mode]`, `.env.[mode].local`. Prefer `.env.local` for local secrets.

## Environment variables

| Variable | Required | Used by | Description |
|----------|----------|---------|-------------|
| `REACT_APP_CLERK_PUBLISHABLE_KEY` | yes | `src/main.tsx` via `env.clerkPublishableKey` | Clerk publishable key |
| `REACT_APP_API_BASE_URL` | yes | `src/lib/api/client.ts` (`API_CONFIG.BASE_URL`) | Backend API Gateway **base** URL (e.g. `…/dev`). Resource paths are appended (`/portfolio`, `/broker/…`, etc.) |
| `REACT_APP_AI_API_URL` | yes | `validateConfig()` in `src/lib/api/client.ts` | Still required at startup. The old `/analyze` client is gone. Agent chat uses `REACT_APP_API_BASE_URL` (`/chat`, `/chart`, `/chat/confirm`, `/conversations`, `/memories`). |
| `REACT_APP_PLAID_ENV` | no | Brokers page (`env.plaidEnv`) | `sandbox` \| `development` \| `production`. When `sandbox`, UI shows a sandbox badge |

**Single reader:** only [`src/config/env.ts`](../src/config/env.ts) reads `import.meta.env`. Everything else imports `env` or `API_CONFIG`.

```ts
// src/config/env.ts (canonical)
export const env = {
  apiBaseUrl: import.meta.env.REACT_APP_API_BASE_URL || '',
  aiApiUrl: import.meta.env.REACT_APP_AI_API_URL || '',
  clerkPublishableKey: import.meta.env.REACT_APP_CLERK_PUBLISHABLE_KEY || '',
  plaidEnv: import.meta.env.REACT_APP_PLAID_ENV,
} as const;
```

### Example `.env.local`

```bash
REACT_APP_CLERK_PUBLISHABLE_KEY=pk_test_…
REACT_APP_API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/dev
REACT_APP_AI_API_URL=https://your-ai-api-id.execute-api.us-east-1.amazonaws.com/dev
REACT_APP_PLAID_ENV=sandbox
```

## Authentication (Clerk JWT)

- Users sign in with Clerk (`/login`, `/signup`).
- Authenticated API calls use [`getAuthHeaders()`](../src/lib/api/auth.ts):
  - `Authorization: Bearer <Clerk session JWT>`
  - `Content-Type: application/json`
- There is **no** `X-User-ID` header. Older docs that mention it are obsolete.
- Token cache + single 401/403 retry live in `src/lib/api/auth.ts` / `client.ts`.

## Agent chat

Chat calls the main API base (`REACT_APP_API_BASE_URL`):

| Call | Path |
|------|------|
| Stream | `POST /chat` |
| Chart | `GET /chart` |
| Confirm | `POST /chat/confirm` |
| Conversations | `GET/PATCH/DELETE /conversations` |
| Memories | `GET/DELETE /memories` |

Each of those requests asks Clerk for a fresh token (`getFreshAuthHeaders`). There is no editable API URL in the chat UI.

`REACT_APP_AI_API_URL` is no longer called. `validateConfig()` still requires it so existing environments keep booting.

## Scripts & Node

| Script | Purpose |
|--------|---------|
| `npm run dev` / `npm start` | Vite dev server, port **3000** |
| `npm run build` | Typecheck + build → **`build/`** (S3 deploy folder) |
| `npm run preview` | Preview production build on port 3000 |
| `npm run typecheck` | `tsc -b --noEmit` |
| `npm test` | Vitest |
| `npm run lint` | ESLint |
| `npm run ci` | typecheck + lint + test + build |

Node: Vite 8 requires `^20.19.0 \|\| >=22.12.0`.

## Troubleshooting

1. Config errors in chat / console → missing `REACT_APP_API_BASE_URL` or `REACT_APP_AI_API_URL` (`validateConfig()`).
2. Env change not picked up → restart Vite.
3. Auth failures → Clerk key missing/wrong; session expired (refresh); check `Authorization` header in DevTools (not `X-User-ID`).
4. Chat 404 → confirm `REACT_APP_API_BASE_URL` is the API base and the Network tab shows `…/chat`.

## Git ignore

Ensure these stay untracked:

```
.env.local
.env.*.local
```

(`.env.example` is the committed template.)
