import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatResetAt, mapChatError } from '@/features/chat/chatErrors';
import { ChatApiError, ChatParseError } from '@/services/chat';

describe('formatResetAt', () => {
  it('formats time-only when reset is today in the given time zone', () => {
    const now = new Date('2026-10-20T15:00:00.000Z');
    const resetAt = '2026-10-20T20:00:00.000Z';
    const formatted = formatResetAt(resetAt, {
      now,
      timeZone: 'UTC',
      locale: 'en-US',
    });
    expect(formatted).toMatch(/8:00\s*PM/i);
    expect(formatted).not.toMatch(/2026/);
  });

  it('formats date + time when reset is another day', () => {
    const now = new Date('2026-10-20T15:00:00.000Z');
    const resetAt = '2026-10-21T00:00:00.000Z';
    const formatted = formatResetAt(resetAt, {
      now,
      timeZone: 'UTC',
      locale: 'en-US',
    });
    expect(formatted).toMatch(/Oct/i);
    expect(formatted).toMatch(/21/);
  });

  it('returns null for invalid resetAt', () => {
    expect(formatResetAt('not-a-date')).toBeNull();
  });
});

describe('mapChatError', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-20T15:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('maps 429 USAGE_LIMIT with local reset time', () => {
    const notice = mapChatError(
      new ChatApiError('limit', {
        status: 429,
        code: 'USAGE_LIMIT',
        resetAt: '2026-10-20T20:00:00.000Z',
      }),
      { timeZone: 'UTC', locale: 'en-US' },
    );
    expect(notice?.action).toBe('none');
    expect(notice?.text).toContain("You've reached your chat limit");
    expect(notice?.text).toMatch(/8:00\s*PM/i);
  });

  it('maps 429 without resetAt to a message with no time', () => {
    const notice = mapChatError(
      new ChatApiError('limit', { status: 429, code: 'USAGE_LIMIT' }),
    );
    expect(notice?.text).toBe(
      "You've reached your chat limit. You can chat again later.",
    );
  });

  it('maps 503 CHAT_DISABLED', () => {
    const notice = mapChatError(
      new ChatApiError('disabled', { status: 503, code: 'CHAT_DISABLED' }),
    );
    expect(notice).toEqual({
      text: 'Assistant paused for today',
      action: 'none',
    });
  });

  it('maps 401 UNAUTHORIZED to sign-in', () => {
    const notice = mapChatError(
      new ChatApiError('nope', { status: 401, code: 'UNAUTHORIZED' }),
    );
    expect(notice).toEqual({
      text: 'Your session has expired.',
      action: 'sign_in',
    });
  });

  it('maps HTTP 401 with UNKNOWN code (gateway body) to sign-in', () => {
    const notice = mapChatError(
      new ChatApiError('Unauthorized', { status: 401, code: 'UNKNOWN' }),
    );
    expect(notice).toEqual({
      text: 'Your session has expired.',
      action: 'sign_in',
    });
  });

  it('maps HTTP 401 with an arbitrary code to sign-in before the code switch', () => {
    const notice = mapChatError(
      new ChatApiError('Unauthorized', {
        status: 401,
        code: 'FUTURE_AUTH_CODE',
      }),
    );
    expect(notice).toEqual({
      text: 'Your session has expired.',
      action: 'sign_in',
    });
  });

  it('maps 404 CONVERSATION_NOT_FOUND and clears conversation', () => {
    const notice = mapChatError(
      new ChatApiError('gone', {
        status: 404,
        code: 'CONVERSATION_NOT_FOUND',
      }),
    );
    expect(notice?.text).toContain('no longer available');
    expect(notice?.action).toBe('clear_conversation');
    expect(notice?.clearConversationId).toBe(true);
  });

  it('maps 400 INVALID_INPUT to server message', () => {
    const notice = mapChatError(
      new ChatApiError('Message too long', {
        status: 400,
        code: 'INVALID_INPUT',
      }),
    );
    expect(notice).toEqual({
      text: 'Message too long',
      action: 'none',
    });
  });

  it('maps network TypeError to Connection lost + Retry', () => {
    const notice = mapChatError(new TypeError('Failed to fetch'));
    expect(notice).toEqual({ text: 'Connection lost', action: 'retry' });
  });

  it('maps ChatParseError to Connection lost + Retry', () => {
    const notice = mapChatError(new ChatParseError('bad', '{nope}'));
    expect(notice).toEqual({ text: 'Connection lost', action: 'retry' });
  });

  it('maps EMPTY_BODY / UNKNOWN to generic retry', () => {
    expect(
      mapChatError(
        new ChatApiError('empty', { status: 200, code: 'EMPTY_BODY' }),
      ),
    ).toEqual({
      text: 'Something went wrong. Try again.',
      action: 'retry',
    });
    expect(
      mapChatError(
        new ChatApiError('?', { status: 500, code: 'UNKNOWN' }),
      ),
    ).toEqual({
      text: 'Something went wrong. Try again.',
      action: 'retry',
    });
  });

  it('maps an unknown pre-stream error code with 5xx to the generic retry notice', () => {
    const notice = mapChatError(
      new ChatApiError('Brand new failure', {
        status: 502,
        code: 'FUTURE_GATEWAY_CODE',
      }),
    );
    expect(notice).toEqual({
      text: 'Something went wrong. Try again.',
      action: 'retry',
    });
  });

  it('returns null for AbortError', () => {
    expect(
      mapChatError(new DOMException('aborted', 'AbortError')),
    ).toBeNull();
  });
});
