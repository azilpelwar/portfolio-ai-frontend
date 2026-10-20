import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ChatView } from '@/features/chat/ChatView';
import { useChat } from '@/features/chat/useChat';
import { createMockFetch } from '@/features/chat/mocks/mockFetch';

vi.mock('@/hooks/useDisplayCurrency', () => ({
  useDisplayCurrency: () => ({
    displayCurrency: 'USD',
    convertAmount: (n: number) => n,
  }),
}));

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

vi.mock('@/lib/api/auth', () => ({
  getAuthHeaders: async () => ({
    Authorization: 'Bearer test-token',
    'Content-Type': 'application/json',
  }),
}));

function Harness({ fetchImpl }: { fetchImpl: typeof fetch }) {
  const chat = useChat({ fetchImpl });
  return <ChatView {...chat} />;
}

function renderChat(fetchImpl: typeof fetch) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter>{children}</MemoryRouter>
  );
  return render(<Harness fetchImpl={fetchImpl} />, { wrapper });
}

describe('ChatView streaming UI', () => {
  beforeEach(() => {
    vi.useRealTimers();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sets aria-live=polite on the streaming assistant message', async () => {
    const fetchImpl = createMockFetch('text', { chunking: 'lines', delayMs: 20 });
    renderChat(fetchImpl);

    await userEvent.type(
      screen.getByPlaceholderText(/ask me about your portfolio/i),
      'hello live',
    );
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(document.querySelector('[aria-live="polite"]')).toBeTruthy();
    });

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /stop generating/i })).toBeNull();
    });
  });

  it('exposes a keyboard-reachable Stop button while streaming', async () => {
    const fetchImpl = createMockFetch('text', { chunking: 'lines', delayMs: 40 });
    renderChat(fetchImpl);

    const input = screen.getByPlaceholderText(/ask me about your portfolio/i);
    await userEvent.type(input, 'stop please');
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    const stop = await screen.findByRole('button', { name: /stop generating/i });
    expect(stop).toBeEnabled();

    stop.focus();
    expect(document.activeElement).toBe(stop);

    await userEvent.click(stop);

    await waitFor(() => {
      expect(screen.getByText('Stopped')).toBeInTheDocument();
    });
  });

  it('renders markdown from a completed text stream', async () => {
    const fetchImpl = createMockFetch('text', { chunking: 'burst' });
    renderChat(fetchImpl);

    await userEvent.type(
      screen.getByPlaceholderText(/ask me about your portfolio/i),
      'markdown',
    );
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /portfolio snapshot/i })).toBeInTheDocument();
    });
  });

  it('shows Connection lost with Retry for connectionDrop', async () => {
    const fetchImpl = createMockFetch('connectionDrop', { chunking: 'burst' });
    renderChat(fetchImpl);

    await userEvent.type(
      screen.getByPlaceholderText(/ask me about your portfolio/i),
      'drop',
    );
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByText(/connection lost/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('shows 429 reset notice', async () => {
    const fetchImpl = createMockFetch({
      kind: 'error',
      status: 429,
      code: 'USAGE_LIMIT',
      resetAt: '2026-10-20T20:00:00.000Z',
    });
    renderChat(fetchImpl);

    await userEvent.type(
      screen.getByPlaceholderText(/ask me about your portfolio/i),
      'limit',
    );
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByText(/chat limit/i)).toBeInTheDocument();
    });
  });

  it('shows 503 paused message', async () => {
    const fetchImpl = createMockFetch({
      kind: 'error',
      status: 503,
      code: 'CHAT_DISABLED',
    });
    renderChat(fetchImpl);

    await userEvent.type(
      screen.getByPlaceholderText(/ask me about your portfolio/i),
      'paused',
    );
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByText('Assistant paused for today')).toBeInTheDocument();
    });
  });
});
