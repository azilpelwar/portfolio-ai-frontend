# Agent build log

Frontend work on `feat/ai-agent` after the 2026-10-20 Cursor handover. Notion was read-only.

## Merge of PR #25

- Step: merge `feat/agent-19-tech-debt` into `feat/ai-agent` with `git merge --no-ff`.
- Commit: `356af00` (parents include `5091381` on the tech-debt branch).
- Pushed to `origin/feat/ai-agent`. Pushing includes the PR #25 commits on the base branch, which closes the PR as merged.
- Acceptance: the branch was already approved with CI green. No new product behaviour in the merge itself.
- Page 5: no new edge cases; chart-axis and chart-fallback fixes came in with the branch.

## M6 — conversations sidebar

- Commit: `feat(m6): conversations sidebar` on `feat/ai-agent` (hash filled in after the commit).
- UI: desktop sidebar and mobile drawer. List (server page size 20, `nextCursor`), open, rename (1–80 characters), soft delete, new chat.
- Opening a conversation loads `GET /conversations/{id}/messages` and re-renders text, charts, tool trace, and a confirm card whose `expiresAt` is still in the future.
- Runtime calls the real endpoints. `?mockChat=` (DEV only) serves an in-memory conversation API for tests and screenshots. `/dev/chat` is a DEV-only preview that skips Clerk so those screenshots can be taken without a session.
- No new npm dependency.

### Acceptance checklist

- [x] List, cursor page, open, rename, delete, new chat
- [x] Mobile drawer (Escape closes, backdrop closes)
- [x] Restored chart, tool trace, and unexpired confirm card
- [x] Expired confirm card is not restored
- [x] Empty list, list error + Retry, invalid rename

Tests:

- `src/services/conversations.test.ts` — title length, cursor query, PATCH body, 404 delete, no request for an invalid title
- `src/features/chat/conversations/history.test.ts` — `messagesFromHistory` restores chart, trace, save-style summary; drops expired card; chart fallback
- `src/features/chat/conversations/ConversationSidebar.test.tsx` — open, new chat, load more, empty rename, delete confirm, empty state, error retry, Escape
- `src/features/chat/conversations/openConversation.test.tsx` — open loads chart, trace, confirm; expired history omits the card

### Page 5 edge cases covered

- Writes: page reload / open restores an undecided card only when it has not expired. Several cards in one live turn are unchanged (still one card each). Deciding one does not affect others (existing confirm cards).
- Conversation id for another user is the existing 404 `CONVERSATION_NOT_FOUND` notice; opening that id clears the active conversation.
- Streaming Stop / connection lost behaviour is unchanged.

### Screenshots

- `docs/screenshots/m6/desktop-conversations.png` — sidebar plus a restored chart and confirm card
- `docs/screenshots/m6/mobile-375-conversation.png` — 375px thread with the conversations button
- `docs/screenshots/m6/mobile-375-drawer.png` — 375px drawer

### Skipped

Nothing in M6. Citations are M7 and are not on this step.

## Questions for Ankur

- Page 3 does not define citation fields. M7 will render assistant text as-is and add no citation UI unless you say otherwise.
- Page 2 says suggested follow-up chips are chosen by rules from the tools used, but it does not list the chip text. M10 will use a deterministic map (logged with that step) so you can change the wording.
- Backend `src/agent/contract.ts` does not yet publish the M6/M8 list types. Frontend types follow page 3.

## Flagged for Ankur

- Textarea stays enabled while streaming; only submit is blocked.
- Client unions for event types and error codes stay open. Unknown values are handled without throwing. Backend publishes closed enums.
- The "selling" starter question stays removed.
