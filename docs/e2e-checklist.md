# Agent chat — manual check against dev

Run this signed in, against the real backend, with mock query params off (`/chat`, not `/dev/chat` and not `?mockChat=`).

Clerk tokens last about 60 seconds. The app requests a fresh token before each chat, chart, confirm, conversation, and memory call.

## Setup

- Frontend `REACT_APP_API_BASE_URL` points at the dev API.
- `REACT_APP_CLERK_PUBLISHABLE_KEY` is a real Clerk key.
- `REACT_APP_AI_API_URL` is still required to boot, and is not called by chat.
- Display currency is whatever Settings / the currency control is using. Every `POST /chat` body includes `displayCurrency`.

## Checks

- [ ] Ask a read question (for example “What’s my net worth?”). The answer streams in. Stop is available while it streams. The textarea stays editable; Send is blocked until the turn finishes.
- [ ] A chart renders inside the answer. Switch currency. Click a range button (1W / 1M / 3M / 6M / 1Y). The chart updates. Gains and losses show a sign or an arrow.
- [ ] A `net_worth_vs_benchmark` chart draws two lines, uses percent values, and shows: “Net worth change includes deposits and withdrawals; not a like-for-like return.” The badge is not `(+0.00%)`.
- [ ] Three suggested follow-up chips appear under a finished answer. Clicking one sends that text.
- [ ] Ask to add a symbol to the watchlist. A confirm card shows the server summary. Confirm. The card shows the result. Cancel on a second card does not apply the change.
- [ ] Ask something the assistant should refuse. The reply refuses in text. No confirm card.
- [ ] Start a longer answer and press Stop. Streaming ends. There is no `done` after Stop.
- [ ] Hit the usage limit (or use a test account that is limited). The notice shows the local reset time from `resetAt`.
- [ ] Drop the network mid-stream (offline, then back). The thread shows “Connection lost” and Retry. Retry sends the same question again.
- [ ] Sidebar: list loads, open a chat restores text, charts, tool trace, and a confirm card that has not expired. Rename (1–80 characters). Delete. New chat. On a phone, the list is a drawer.
- [ ] Settings → “What the assistant remembers”: the list loads. Delete one. Empty state when none are saved. If the request fails, Retry is shown.

## Not in this pass

DEV-only `/dev/chat` and `/dev/settings` skip Clerk and are for screenshots. Do not use them for this checklist.
