/**
 * Conversation endpoints (page 3, M6).
 * GET list is newest-first, 20 per page, cursor via `nextCursor`.
 */
import type {
  ConversationListResponse,
  ConversationMessagesResponse,
  ConversationSummary,
  HistoryMessage,
  HistoryPendingAction,
  HistoryToolTrace,
} from '@/features/chat/contract';
import type { ChatTransportValue } from '@/features/chat/useChatTransport';
import { agentRequest, type AgentRequestOptions } from '@/services/agentRequest';
import { ChatApiError } from '@/services/chat';

export const CONVERSATION_TITLE_MAX = 80;

export function validateConversationTitle(title: string): string | null {
  const trimmed = title.trim();
  if (trimmed.length < 1 || trimmed.length > CONVERSATION_TITLE_MAX) {
    return `Title must be 1–${CONVERSATION_TITLE_MAX} characters.`;
  }
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string') {
    throw new ChatApiError(`Missing ${field}`, {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  return value;
}

function parseSummary(value: unknown): ConversationSummary {
  if (!isRecord(value)) {
    throw new ChatApiError('Unexpected conversation list', {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  return {
    id: requireString(value.id, 'id'),
    title: requireString(value.title, 'title'),
    updatedAt: requireString(value.updatedAt, 'updatedAt'),
  };
}

function parseToolTrace(value: unknown): HistoryToolTrace[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const rows: HistoryToolTrace[] = [];
  for (const item of value) {
    if (!isRecord(item)) {
      continue;
    }
    if (typeof item.name !== 'string' || typeof item.label !== 'string') {
      continue;
    }
    const status = typeof item.status === 'string' ? item.status : 'ok';
    rows.push({ name: item.name, label: item.label, status });
  }
  return rows;
}

function parsePendingAction(value: unknown): HistoryPendingAction | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  if (
    typeof value.pendingActionId !== 'string' ||
    typeof value.actionType !== 'string' ||
    typeof value.summary !== 'string' ||
    typeof value.expiresAt !== 'string'
  ) {
    return undefined;
  }
  return {
    pendingActionId: value.pendingActionId,
    actionType: value.actionType,
    summary: value.summary,
    expiresAt: value.expiresAt,
  };
}

function parseHistoryMessage(value: unknown): HistoryMessage {
  if (!isRecord(value)) {
    throw new ChatApiError('Unexpected conversation messages', {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  const role = value.role;
  if (role !== 'user' && role !== 'assistant') {
    throw new ChatApiError('Unexpected conversation messages', {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  const charts = Array.isArray(value.charts) ? value.charts : [];
  return {
    id: requireString(value.id, 'id'),
    role,
    text: typeof value.text === 'string' ? value.text : '',
    charts: charts as HistoryMessage['charts'],
    toolTrace: parseToolTrace(value.toolTrace),
    pendingAction: parsePendingAction(value.pendingAction),
    createdAt: requireString(value.createdAt, 'createdAt'),
  };
}

export function parseConversationList(value: unknown): ConversationListResponse {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new ChatApiError('Unexpected conversation list', {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  const nextCursor =
    typeof value.nextCursor === 'string' && value.nextCursor.length > 0
      ? value.nextCursor
      : null;
  return {
    items: value.items.map(parseSummary),
    nextCursor,
  };
}

export function parseConversationMessages(
  value: unknown,
): ConversationMessagesResponse {
  if (!isRecord(value) || !Array.isArray(value.messages)) {
    throw new ChatApiError('Unexpected conversation messages', {
      status: 200,
      code: 'UNKNOWN',
    });
  }
  return {
    messages: value.messages.map(parseHistoryMessage),
  };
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

export async function listConversations(
  cursor: string | undefined,
  transport: ChatTransportValue = {},
  signal?: AbortSignal,
): Promise<ConversationListResponse> {
  const body = await agentRequest('/conversations', {
    ...opts(transport, signal),
    query: { cursor },
  });
  return parseConversationList(body);
}

export async function getConversationMessages(
  id: string,
  transport: ChatTransportValue = {},
  signal?: AbortSignal,
): Promise<ConversationMessagesResponse> {
  const body = await agentRequest(
    `/conversations/${encodeURIComponent(id)}/messages`,
    opts(transport, signal),
  );
  return parseConversationMessages(body);
}

export async function renameConversation(
  id: string,
  title: string,
  transport: ChatTransportValue = {},
  signal?: AbortSignal,
): Promise<void> {
  const error = validateConversationTitle(title);
  if (error) {
    throw new ChatApiError(error, { status: 400, code: 'INVALID_INPUT' });
  }
  await agentRequest(`/conversations/${encodeURIComponent(id)}`, {
    ...opts(transport, signal),
    method: 'PATCH',
    body: { title: title.trim() },
  });
}

export async function deleteConversation(
  id: string,
  transport: ChatTransportValue = {},
  signal?: AbortSignal,
): Promise<void> {
  await agentRequest(`/conversations/${encodeURIComponent(id)}`, {
    ...opts(transport, signal),
    method: 'DELETE',
  });
}
