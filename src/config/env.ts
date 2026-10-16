// The ONLY place that reads import.meta.env.
// Keep `|| ''` to match current semantics exactly.
export const env = {
  apiBaseUrl: import.meta.env.REACT_APP_API_BASE_URL || '',
  aiApiUrl: import.meta.env.REACT_APP_AI_API_URL || '',
  clerkPublishableKey: import.meta.env.REACT_APP_CLERK_PUBLISHABLE_KEY || '',
  plaidEnv: import.meta.env.REACT_APP_PLAID_ENV,
} as const;
