import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { ConversationSidebar } from '@/features/chat/conversations/ConversationSidebar';
import type { ConversationSummary } from '@/features/chat/contract';

const items: ConversationSummary[] = [
  {
    id: 'c1',
    title: 'Net worth this month',
    updatedAt: '2026-10-18T15:00:00.000Z',
  },
  {
    id: 'c2',
    title: 'Allocation by sector',
    updatedAt: '2026-10-17T12:00:00.000Z',
  },
];

function renderSidebar(
  overrides: Partial<ComponentProps<typeof ConversationSidebar>> = {},
) {
  const props = {
    items,
    activeId: 'c1',
    status: 'ready' as const,
    error: null,
    hasMore: true,
    onRefresh: vi.fn(),
    onLoadMore: vi.fn(),
    onOpen: vi.fn(),
    onRename: vi.fn(async () => null),
    onDelete: vi.fn(async () => null),
    onNewChat: vi.fn(),
    ...overrides,
  };
  render(<ConversationSidebar {...props} />);
  return props;
}

describe('ConversationSidebar', () => {
  it('opens a conversation, starts a new chat, and loads the next page', async () => {
    const props = renderSidebar();

    await userEvent.click(
      screen.getByRole('button', {
        name: (value) => value.startsWith('Allocation by sector'),
      }),
    );
    expect(props.onOpen).toHaveBeenCalledWith('c2');

    await userEvent.click(screen.getByRole('button', { name: /new chat/i }));
    expect(props.onNewChat).toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: /load more/i }));
    expect(props.onLoadMore).toHaveBeenCalled();
  });

  it('rejects an empty rename before saving', async () => {
    const props = renderSidebar();
    await userEvent.click(screen.getByRole('button', { name: 'Rename Net worth this month' }));
    const input = screen.getByLabelText('Rename');
    await userEvent.clear(input);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(props.onRename).not.toHaveBeenCalled();
    expect(await screen.findByRole('alert')).toHaveTextContent(/1–80/);
  });

  it('soft-deletes after confirmation', async () => {
    const props = renderSidebar();
    await userEvent.click(screen.getByRole('button', { name: 'Delete Net worth this month' }));
    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    });
    await waitFor(() => {
      expect(props.onDelete).toHaveBeenCalledWith('c1');
    });
  });

  it('shows an empty state and a list error with retry', async () => {
    const { unmount } = render(
      <ConversationSidebar
        items={[]}
        status="ready"
        error={null}
        hasMore={false}
        onRefresh={vi.fn()}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
        onRename={vi.fn(async () => null)}
        onDelete={vi.fn(async () => null)}
        onNewChat={vi.fn()}
      />,
    );
    expect(screen.getByText('No conversations yet.')).toBeInTheDocument();
    unmount();

    const onRefresh = vi.fn();
    render(
      <ConversationSidebar
        items={[]}
        status="error"
        error="Could not load conversations."
        hasMore={false}
        onRefresh={onRefresh}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
        onRename={vi.fn(async () => null)}
        onDelete={vi.fn(async () => null)}
        onNewChat={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load conversations.');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRefresh).toHaveBeenCalled();
  });

  it('keeps the list and offers retry when a refresh fails', async () => {
    const onRefresh = vi.fn();
    renderSidebar({ refreshFailed: true, onRefresh });
    expect(screen.getByText("Couldn't refresh")).toBeInTheDocument();
    expect(screen.getByText('Net worth this month')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRefresh).toHaveBeenCalled();
  });

  it('offers sign-in instead of a refresh retry when the session expired', () => {
    render(
      <MemoryRouter>
        <ConversationSidebar
          items={items}
          status="ready"
          error="Your session has expired."
          sessionExpired
          hasMore={false}
          onRefresh={vi.fn()}
          onLoadMore={vi.fn()}
          onOpen={vi.fn()}
          onRename={vi.fn(async () => null)}
          onDelete={vi.fn(async () => null)}
          onNewChat={vi.fn()}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByText("Couldn't refresh")).not.toBeInTheDocument();
    expect(screen.getByText('Net worth this month')).toBeInTheDocument();
  });

  it('closes the mobile drawer on Escape', async () => {
    const onClose = vi.fn();
    renderSidebar({ onClose });
    expect(screen.getByRole('dialog', { name: 'Conversations' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});
