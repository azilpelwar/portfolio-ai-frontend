/**
 * Shared API-boundary types.
 * Runtime error helpers live in `src/lib/api/errors.ts` (§5.1).
 */
export type AuthHeaders = {
  Authorization: string;
  'Content-Type': 'application/json';
};
