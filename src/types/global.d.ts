export {};
declare global {
  interface Window {
    // Minimal structural type for the Clerk global used by config/api + contexts.
    // If @clerk/* already augments Window and this conflicts, delete this and use Clerk's type.
    Clerk?: {
      session?: {
        getToken(options?: { skipCache?: boolean }): Promise<string | null>;
      } | null;
    };
  }
}
