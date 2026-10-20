import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import GmailOAuthCallback from '@/features/bank/GmailOAuthCallback';

const completeGmailOAuth = vi.fn();

vi.mock('@/services/bank', () => ({
  bankService: {
    completeGmailOAuth: (...args: unknown[]) => completeGmailOAuth(...args),
  },
}));

describe('GmailOAuthCallback', () => {
  const originalLocation = window.location;
  const originalOpener = window.opener;
  let postMessage: ReturnType<typeof vi.fn>;
  let close: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    completeGmailOAuth.mockReset();
    postMessage = vi.fn();
    close = vi.fn();
    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: { postMessage },
    });
    vi.spyOn(window, 'close').mockImplementation(close);
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
    Object.defineProperty(window, 'opener', {
      configurable: true,
      value: originalOpener,
    });
  });

  function setSearch(search: string) {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        ...originalLocation,
        search,
        origin: 'http://localhost:3000',
      },
    });
  }

  it('completes OAuth once and notifies the opener on success', async () => {
    setSearch('?code=abc&state=xyz');
    completeGmailOAuth.mockResolvedValue({ success: true, email: 'a@b.com' });

    render(<GmailOAuthCallback />);

    await waitFor(() => {
      expect(completeGmailOAuth).toHaveBeenCalledTimes(1);
    });
    expect(completeGmailOAuth).toHaveBeenCalledWith('abc', 'xyz');
    expect(postMessage).toHaveBeenCalledWith(
      { type: 'GMAIL_OAUTH_CALLBACK', success: true, email: 'a@b.com' },
      'http://localhost:3000',
    );

    await vi.advanceTimersByTimeAsync(1500);
    expect(close).toHaveBeenCalled();
  });

  it('notifies the opener when OAuth params are missing', async () => {
    setSearch('');

    render(<GmailOAuthCallback />);

    await waitFor(() => {
      expect(postMessage).toHaveBeenCalledWith(
        {
          type: 'GMAIL_OAUTH_CALLBACK',
          success: false,
          error: 'Missing OAuth parameters',
        },
        'http://localhost:3000',
      );
    });
    expect(completeGmailOAuth).not.toHaveBeenCalled();
  });
});
