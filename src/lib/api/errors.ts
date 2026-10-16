export interface ApiErrorDetails {
  requiresReconnection?: boolean;
  [key: string]: unknown;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly details?: ApiErrorDetails | null;
  readonly body?: unknown;
  constructor(
    message: string,
    opts: { status?: number; details?: ApiErrorDetails | null; body?: unknown } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = opts.status;
    this.details = opts.details;
    this.body = opts.body;
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

export const isAbortError = (e: unknown): boolean =>
  (e instanceof DOMException || e instanceof Error) && e.name === 'AbortError';

export const getErrorMessage = (e: unknown, fallback: string): string =>
  e instanceof Error && e.message ? e.message : fallback;

/** The ONLY allowed unchecked cast: trust API JSON at the boundary. Runtime validation is backlog. */
export const readJson = <T>(res: Response): Promise<T> => res.json() as Promise<T>;
