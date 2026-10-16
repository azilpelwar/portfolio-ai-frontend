/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly REACT_APP_API_BASE_URL?: string;
  readonly REACT_APP_AI_API_URL?: string;
  readonly REACT_APP_CLERK_PUBLISHABLE_KEY?: string;
  readonly REACT_APP_PLAID_ENV?: 'sandbox' | 'development' | 'production';
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
