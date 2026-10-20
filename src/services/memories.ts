/**
 * Memory endpoints (page 3, M8).
 * GET /memories and DELETE /memories/{id}.
 */
import type { MemoryItem, MemoryListResponse } from '@/features/chat/contract';
import type { ChatTransportValue } from '@/features/chat/useChatTransport';
import { agentRequest, type AgentRequestOptions } from '@/services/agentRequest';
import { ChatApiError } from '@/services/chat';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new ChatApiError(`Missing ${field}`, {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  return value;
}

export function parseMemoryItem(value: unknown): MemoryItem {
  if (!isRecord(value)) {
    throw new ChatApiError('Unexpected memory', {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  return {
    id: requireString(value.id, 'id'),
    text: requireString(value.text, 'text'),
    createdAt: requireString(value.createdAt, 'createdAt'),
  };
}

export function parseMemoryList(body: unknown): MemoryListResponse {
  if (!isRecord(body) || !Array.isArray(body.items)) {
    throw new ChatApiError('Unexpected memory list', {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  return { items: body.items.map(parseMemoryItem) };
}

function opts(
  transport: ChatTransportValue,
  signal?: AbortSignal,
): AgentRequestOptions {
  return {
    fetchImpl: transport.fetchImpl,
    getToken: transport.getToken,
    signal,
  };
}

export async function listMemories(
  transport: ChatTransportValue = {},
  signal?: AbortSignal,
): Promise<MemoryListResponse> {
  const body = await agentRequest('/memories', opts(transport, signal));
  return parseMemoryList(body);
}

export async function deleteMemory(
  id: string,
  transport: ChatTransportValue = {},
  signal?: AbortSignal,
): Promise<void> {
  await agentRequest(`/memories/${encodeURIComponent(id)}`, {
    ...opts(transport, signal),
    method: 'DELETE',
  });
}
