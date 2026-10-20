import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import GmailConnectionCard from '@/features/bank/GmailConnectionCard';
import type { GmailStatus } from '@/types/bank';

const getGmailStatus = vi.fn();

vi.mock('@/services/bank', () => ({
  bankService: {
    getGmailStatus: (...args: unknown[]) => getGmailStatus(...args),
    getGmailAuthUrl: vi.fn(),
    disconnectGmail: vi.fn(),
  },
}));

describe('GmailConnectionCard', () => {
  beforeEach(() => {
    getGmailStatus.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('uses initialStatus without fetching and reports connection', async () => {
    const onConnectionChange = vi.fn();
    const initialStatus: GmailStatus = {
      connected: true,
      isActive: true,
      email: 'me@example.com',
      lastSync: '2026-01-01T00:00:00.000Z',
    };

    render(
      <GmailConnectionCard
        initialStatus={initialStatus}
        onConnectionChange={onConnectionChange}
      />,
    );

    expect(await screen.findByText(/Connected: me@example.com/)).toBeInTheDocument();
    expect(getGmailStatus).not.toHaveBeenCalled();
    expect(onConnectionChange).toHaveBeenCalledWith(true);
  });

  it('fetches status when initialStatus is not provided', async () => {
    getGmailStatus.mockResolvedValue({
      connected: false,
      isActive: false,
    } satisfies GmailStatus);

    render(<GmailConnectionCard />);

    expect(await screen.findByText('Not connected')).toBeInTheDocument();
    expect(getGmailStatus).toHaveBeenCalled();
  });
});
