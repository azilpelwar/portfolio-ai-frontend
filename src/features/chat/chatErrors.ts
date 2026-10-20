import {
  ChatApiError,
  ChatParseError,
  isChatApiError,
  isChatParseError,
} from '@/services/chat';
import { isAbortError } from '@/lib/api/errors';

export type ChatNoticeAction = 'none' | 'retry' | 'sign_in' | 'clear_conversation';

export type ChatNotice = {
  text: string;
  action: ChatNoticeAction;
  /** When true, clear stored conversationId (404 CONVERSATION_NOT_FOUND). */
  clearConversationId?: boolean;
};

export type FormatResetAtOptions = {
  now?: Date;
  timeZone?: string;
  locale?: string;
};

/**
 * Format resetAt for the 429 notice in the user's local time.
 * Time only if the reset is on the same local calendar day as `now`;
 * otherwise date + time.
 */
export function formatResetAt(
  resetAt: string,
  options: FormatResetAtOptions = {},
): string | null {
  const date = new Date(resetAt);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const now = options.now ?? new Date();
  const timeZone = options.timeZone;
  const locale = options.locale;

  const dayFmt = new Intl.DateTimeFormat(locale, {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  const sameDay = dayFmt.format(date) === dayFmt.format(now);

  if (sameDay) {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }

  return new Intl.DateTimeFormat(locale, {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function usageLimitNotice(
  resetAt: string | undefined,
  options?: FormatResetAtOptions,
): ChatNotice {
  const formatted = resetAt ? formatResetAt(resetAt, options) : null;
  if (formatted) {
    return {
      text: `You've reached your chat limit. You can chat again at ${formatted}`,
      action: 'none',
    };
  }
  return {
    text: "You've reached your chat limit. You can chat again later.",
    action: 'none',
  };
}

/**
 * Map thrown errors / pre-stream failures to a UI notice.
 */
export function mapChatError(
  error: unknown,
  options?: FormatResetAtOptions,
): ChatNotice | null {
  if (isAbortError(error)) {
    return null;
  }

  if (isChatApiError(error)) {
    return mapChatApiError(error, options);
  }

  if (isChatParseError(error) || error instanceof ChatParseError) {
    return {
      text: 'Connection lost',
      action: 'retry',
    };
  }

  if (error instanceof TypeError) {
    return {
      text: 'Connection lost',
      action: 'retry',
    };
  }

  return {
    text: 'Something went wrong. Try again.',
    action: 'retry',
  };
}

export function mapChatApiError(
  error: ChatApiError,
  options?: FormatResetAtOptions,
): ChatNotice {
  switch (error.code) {
    case 'USAGE_LIMIT':
      return usageLimitNotice(error.resetAt, options);
    case 'CHAT_DISABLED':
      return {
        text: 'Assistant paused for today',
        action: 'none',
      };
    case 'UNAUTHORIZED':
      return {
        text: 'Your session has expired.',
        action: 'sign_in',
      };
    case 'CONVERSATION_NOT_FOUND':
      return {
        text: 'This conversation is no longer available. Your next message starts a new one.',
        action: 'clear_conversation',
        clearConversationId: true,
      };
    case 'INVALID_INPUT':
      return {
        text: error.message || 'Invalid input',
        action: 'none',
      };
    case 'EMPTY_BODY':
    case 'UNKNOWN':
      return {
        text: 'Something went wrong. Try again.',
        action: 'retry',
      };
    default:
      if (error.status >= 500 || error.status === 0) {
        return {
          text: 'Something went wrong. Try again.',
          action: 'retry',
        };
      }
      if (error.status >= 400) {
        return {
          text: 'Something went wrong. Try again.',
          action: 'retry',
        };
      }
      return {
        text: 'Something went wrong. Try again.',
        action: 'retry',
      };
  }
}
