import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoriesSection } from '@/features/settings/MemoriesSection';
import { createMemoryMockFetch } from '@/features/settings/memoryMock';

vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>();
  return {
    ...actual,
    getApiUrl: (endpoint: string) => `https://api.example.com${endpoint}`,
  };
});

function renderSection(mode: 'list' | 'empty' | 'error') {
  return render(
    <MemoriesSection
      transport={{
        fetchImpl: createMemoryMockFetch(mode),
        getToken: async () => 'test-token',
      }}
    />,
  );
}

describe('MemoriesSection', () => {
  it('lists saved memories and removes one', async () => {
    renderSection('list');
    expect(
      await screen.findByText('You prefer totals in CAD.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('You care more about dividend income than growth.'),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Delete memory: You prefer totals in CAD.' }),
    );

    await waitFor(() => {
      expect(screen.queryByText('You prefer totals in CAD.')).toBeNull();
    });
    expect(
      screen.getByText('You care more about dividend income than growth.'),
    ).toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    renderSection('empty');
    expect(await screen.findByText('Nothing saved yet.')).toBeInTheDocument();
  });

  it('shows an error and retries into the list', async () => {
    const fetchImpl = vi.fn<typeof fetch>(createMemoryMockFetch('error'));
    const { rerender } = render(
      <MemoriesSection
        transport={{ fetchImpl, getToken: async () => 'test-token' }}
      />,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Try again.',
    );

    fetchImpl.mockImplementation(createMemoryMockFetch('list'));
    rerender(
      <MemoriesSection
        transport={{ fetchImpl, getToken: async () => 'test-token' }}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('You prefer totals in CAD.')).toBeInTheDocument();
  });
});
