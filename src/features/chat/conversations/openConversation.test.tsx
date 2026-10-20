import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ChatView } from '@/features/chat/ChatView';
import { useChat } from '@/features/chat/useChat';
import { createMockFetch } from '@/features/chat/mocks/mockFetch';

vi.mock('@/hooks/useDisplayCurrency', () => ({
  useDisplayCurrency: () => ({
    displayCurrency: 'USD',
    convertAmount: (n: number) => n,
  }),
}));

vi.mock('@/hooks/useSystemTheme', () => ({
  useSystemTheme: () => ['light', vi.fn()],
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
  getFreshAuthHeaders: async () => ({
    Authorization: 'Bearer test-token',
    'Content-Type': 'application/json',
  }),
}));

vi.mock('@/design/charts/TimeSeriesChart', () => ({
  TimeSeriesChart: () => <div data-testid="time-series" />,
}));

function Harness({ fetchImpl }: { fetchImpl: typeof fetch }) {
  const chat = useChat({
    fetchImpl,
    getToken: async () => 'test-token',
  });
  return (
    <>
      <button type="button" onClick={() => void chat.openConversation('conv-net-worth')}>
        Open saved chat
      </button>
      <ChatView
        messages={chat.messages}
        inputMessage={chat.inputMessage}
        setInputMessage={chat.setInputMessage}
        isStreaming={chat.isStreaming}
        messagesEndRef={chat.messagesEndRef}
        sendMessage={chat.sendMessage}
        stop={chat.stop}
        retry={chat.retry}
        inputError={chat.inputError}
        notice={chat.notice}
        decideAction={chat.decideAction}
        isOpeningConversation={chat.isOpeningConversation}
      />
    </>
  );
}

describe('openConversation', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('loads charts, tool trace, and a still-valid confirm card', async () => {
    const fetchImpl = createMockFetch('chart');
    render(
      <MemoryRouter>
        <Harness fetchImpl={fetchImpl} />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open saved chat' }));

    expect(await screen.findByText('Net worth (mock)')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Used 2 tools/ }));
    expect(screen.getByText('Loading net worth history')).toBeInTheDocument();
    expect(screen.getByText('Add ACME to your watchlist')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
  });
});

function ExpiredHarness({ fetchImpl }: { fetchImpl: typeof fetch }) {
  const chat = useChat({
    fetchImpl,
    getToken: async () => 'test-token',
  });
  return (
    <>
      <button type="button" onClick={() => void chat.openConversation('conv-expired')}>
        Open expired chat
      </button>
      <ChatView
        messages={chat.messages}
        inputMessage={chat.inputMessage}
        setInputMessage={chat.setInputMessage}
        isStreaming={chat.isStreaming}
        messagesEndRef={chat.messagesEndRef}
        sendMessage={chat.sendMessage}
        stop={chat.stop}
        retry={chat.retry}
        inputError={chat.inputError}
        notice={chat.notice}
        decideAction={chat.decideAction}
      />
    </>
  );
}

describe('expired history card', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('keeps the answer and omits the confirm buttons', async () => {
    const fetchImpl = createMockFetch('text');
    render(
      <MemoryRouter>
        <ExpiredHarness fetchImpl={fetchImpl} />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open expired chat' }));
    await waitFor(() => {
      expect(screen.getByText(/net worth over the last three months/i)).toBeInTheDocument();
    });
    expect(screen.queryByText('Add ACME to your watchlist')).not.toBeInTheDocument();
  });
});
