import { useEffect, useId, useRef, useState } from 'react';
import type { MemoryItem } from '@/features/chat/contract';
import type { ChatTransportValue } from '@/features/chat/useChatTransport';
import { mapChatError } from '@/features/chat/chatErrors';
import { AppIcon } from '@/design/Icons';
import { Button } from '@/components/ui/Button';
import { isAbortError } from '@/lib/api/errors';
import { deleteMemory, listMemories } from '@/services/memories';

type LoadStatus = 'loading' | 'ready' | 'error';

function formatSavedAt(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) {
    return createdAt;
  }
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function MemoriesSection({
  transport = {},
}: {
  transport?: ChatTransportValue;
}) {
  const headingId = useId();
  const transportRef = useRef(transport);
  const requestRef = useRef(0);
  const [items, setItems] = useState<MemoryItem[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    transportRef.current = transport;
  }, [transport]);

  useEffect(() => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    let active = true;

    listMemories(transportRef.current)
      .then((page) => {
        if (!active || requestRef.current !== requestId) {
          return;
        }
        setItems(page.items);
        setError(null);
        setStatus('ready');
      })
      .catch((caught: unknown) => {
        if (!active || requestRef.current !== requestId || isAbortError(caught)) {
          return;
        }
        setStatus('error');
        setError(mapChatError(caught)?.text ?? 'Something went wrong. Try again.');
      });

    return () => {
      active = false;
    };
  }, [reloadToken, transport.fetchImpl]);

  async function remove(id: string): Promise<void> {
    setDeletingId(id);
    setDeleteError(null);
    try {
      await deleteMemory(id, transportRef.current);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (caught: unknown) {
      if (isAbortError(caught)) {
        return;
      }
      setDeleteError(mapChatError(caught)?.text ?? 'Something went wrong. Try again.');
    } finally {
      setDeletingId((current) => (current === id ? null : current));
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="bg-cp-card border border-cp-border rounded-cp-md p-6"
    >
      <h2
        id={headingId}
        className="text-xl font-medium text-cp-text tracking-tight"
      >
        What the assistant remembers
      </h2>
      <p className="mt-1 text-sm text-cp-muted">
        Facts you confirmed. Deleting one removes it from future chats.
      </p>

      {status === 'loading' ? (
        <p className="mt-6 text-sm text-cp-muted" role="status">
          Loading memories…
        </p>
      ) : null}

      {status === 'error' ? (
        <div className="mt-6 space-y-3" role="alert">
          <p className="text-sm text-cp-text">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setStatus('loading');
              setReloadToken((value) => value + 1);
            }}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {status === 'ready' && items.length === 0 ? (
        <p className="mt-6 text-sm text-cp-muted">
          Nothing saved yet. When you tell AI Chat something worth keeping, like the currency you
          prefer, it asks before saving it here.
        </p>
      ) : null}

      {status === 'ready' && items.length > 0 ? (
        <ul className="mt-6 divide-y divide-cp-border border border-cp-border rounded-cp">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm text-cp-text">{item.text}</p>
                <p className="mt-1 text-xs text-cp-muted">
                  Saved {formatSavedAt(item.createdAt)}
                </p>
              </div>
              <Button
                variant="danger"
                size="sm"
                className="shrink-0"
                disabled={deletingId === item.id}
                onClick={() => remove(item.id)}
                icon={<AppIcon name="trash" size={16} color="currentColor" />}
                aria-label={`Delete memory: ${item.text}`}
              >
                {deletingId === item.id ? 'Deleting…' : 'Delete'}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {deleteError ? (
        <p className="mt-3 text-sm text-cp-loss" role="alert">
          {deleteError}
        </p>
      ) : null}
    </section>
  );
}
