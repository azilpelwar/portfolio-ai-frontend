import type { ChangeEvent, KeyboardEvent, RefObject } from 'react';
import { Link } from 'react-router-dom';
import type { ChatNotice } from '@/features/chat/chatErrors';
import type { AssistantMessage, ChatUiMessage } from '@/features/chat/chatState';
import { ChartCard } from '@/features/chat/charts/ChartCard';
import { ConfirmCard } from '@/features/chat/confirm/ConfirmCard';
import type { DecideAction } from '@/features/chat/confirm/useConfirmCard';
import { Markdown } from '@/features/chat/markdown/Markdown';
import { ToolTracePanel } from '@/features/chat/trace/ToolTracePanel';
import { MAX_MESSAGE_LENGTH } from '@/features/chat/useChat';
import { AppIcon } from '@/design/Icons';
import { IconWell } from '@/design/IconWell';
import { lightPalette } from '@/design/tokens';
import { Button } from '@/components/ui/Button';

const suggestedQuestions = [
  "What's my best performing stock this week?",
  'Show me my portfolio allocation by currency',
  'Which stocks should I consider selling?',
  'How is my Indian market exposure performing?',
  "What's my total portfolio value in USD?",
];

export interface ChatViewProps {
  messages: ChatUiMessage[];
  inputMessage: string;
  setInputMessage: (v: string) => void;
  isStreaming: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  sendMessage: (text?: string) => void;
  stop: () => void;
  retry: (assistantId: string) => void;
  inputError: string | null;
  notice: ChatNotice | null;
  decideAction: DecideAction;
}

function hasRenderableText(message: AssistantMessage): boolean {
  return message.segments.some(
    (segment) => segment.kind === 'text' && segment.text.length > 0,
  );
}

function AssistantBody({
  message,
  isLive,
}: {
  message: AssistantMessage;
  isLive: boolean;
}) {
  const showThinking =
    message.status === 'streaming' &&
    !hasRenderableText(message) &&
    message.toolTrace.length === 0;

  return (
    <div className="space-y-2 min-w-0 max-w-full">
      {message.segments.map((segment, index) => {
        if (segment.kind === 'text') {
          return (
            <div
              key={`${message.id}-text-${index}`}
              {...(isLive ? { 'aria-live': 'polite' as const } : {})}
            >
              <Markdown text={segment.text} />
            </div>
          );
        }
        if (segment.kind === 'chart') {
          return (
            <ChartCard
              key={`${message.id}:${message.attempt}:${segment.chart.chartId}:${index}`}
              chart={segment.chart}
            />
          );
        }
        // pending_action confirm cards render outside this body (D9 / #17).
        return null;
      })}
      {showThinking ? (
        <div className="flex items-center gap-2">
          <AppIcon
            name="spinner"
            size={16}
            color="var(--cp-accent)"
            className="animate-spin"
          />
          <span className="text-cp-muted text-[15px]">Thinking…</span>
        </div>
      ) : null}
    </div>
  );
}

function StatusLine({
  message,
  notice,
  onRetry,
}: {
  message: AssistantMessage;
  notice: ChatNotice | null;
  onRetry: () => void;
}) {
  if (message.status === 'stopped') {
    return <p className="text-xs mt-2 text-cp-muted">Stopped</p>;
  }

  if (message.status === 'connection_lost') {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <p className="text-xs text-cp-muted">
          {message.notice ?? notice?.text ?? 'Connection lost'}
        </p>
        <Button type="button" size="sm" variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      </div>
    );
  }

  if (message.status === 'error' && message.notice) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <p className="text-xs text-cp-loss">{message.notice}</p>
        {notice?.action === 'sign_in' ? (
          <Link
            to="/login"
            className="text-xs text-cp-accent underline underline-offset-2"
          >
            Sign in
          </Link>
        ) : null}
        {notice?.action === 'retry' ? (
          <Button type="button" size="sm" variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        ) : null}
      </div>
    );
  }

  // Prefer notice (already generic for unknown stream codes) over raw streamError.message.
  if (message.status === 'done' && message.notice) {
    return <p className="text-xs mt-2 text-cp-loss">{message.notice}</p>;
  }

  return null;
}

export function ChatView({
  messages,
  inputMessage,
  setInputMessage,
  isStreaming,
  messagesEndRef,
  sendMessage,
  stop,
  retry,
  inputError,
  notice,
  decideAction,
}: ChatViewProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isStreaming) {
        stop();
      } else {
        sendMessage();
      }
    }
  };

  const charCount = inputMessage.length;
  const overLimit = charCount > MAX_MESSAGE_LENGTH;

  return (
    <div className="flex flex-col h-screen bg-cp-canvas">
      <div className="bg-cp-card border-b border-cp-border px-6 py-4">
        <div className="flex items-center gap-3 max-w-4xl mx-auto">
          <IconWell palette={lightPalette} tone="accent" size={36} radius={9}>
            <AppIcon name="chat" color={lightPalette.accent} size={18} />
          </IconWell>
          <h1 className="text-[22px] sm:text-[24px] font-medium text-cp-text tracking-tight">
            Portfolio AI Assistant
          </h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages.map((message) => {
            if (message.role === 'user') {
              return (
                <div key={message.id} className="flex justify-end">
                  <div className="flex gap-3 max-w-3xl flex-row-reverse">
                    <div className="flex-shrink-0 w-8 h-8 rounded-[8px] flex items-center justify-center border bg-cp-accent border-cp-accent text-white">
                      <AppIcon name="user" size={16} color="currentColor" />
                    </div>
                    <div className="px-4 py-3 rounded-cp-md bg-cp-accent text-white">
                      <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
                        {message.text}
                      </div>
                      <div className="text-xs mt-2 tabular-nums text-white/70">
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            const isLive = message.status === 'streaming';
            const attemptKey = `${message.id}:${message.attempt}`;
            return (
              <div key={message.id} className="flex justify-start">
                <div className="flex gap-3 max-w-3xl">
                  <div className="flex-shrink-0 w-8 h-8 rounded-[8px] flex items-center justify-center border bg-cp-card border-cp-border text-cp-muted">
                    <AppIcon name="bot" size={16} color="currentColor" />
                  </div>
                  <div className="px-4 py-3 rounded-cp-md bg-cp-card border border-cp-border text-cp-text min-w-0 max-w-full">
                    <AssistantBody message={message} isLive={isLive} />
                    {/* Confirm cards sit outside aria-live text wrappers (D9), below body, above tool trace. */}
                    {message.segments
                      .filter((segment) => segment.kind === 'pending_action')
                      .map((segment) =>
                        segment.kind === 'pending_action' ? (
                          <ConfirmCard
                            key={`${message.id}:${message.attempt}:${segment.pendingActionId}`}
                            pendingActionId={segment.pendingActionId}
                            actionType={segment.actionType}
                            summary={segment.summary}
                            expiresAt={segment.expiresAt}
                            onDecide={decideAction}
                          />
                        ) : null,
                      )}
                    {message.toolTrace.length > 0 ? (
                      <ToolTracePanel
                        key={attemptKey}
                        rows={message.toolTrace}
                        messageStatus={message.status}
                        attemptKey={attemptKey}
                      />
                    ) : null}
                    <StatusLine
                      message={message}
                      notice={
                        message.id === messages[messages.length - 1]?.id
                          ? notice
                          : null
                      }
                      onRetry={() => retry(message.id)}
                    />
                    <div className="text-xs mt-2 tabular-nums text-cp-muted">
                      {new Date(message.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {notice &&
      notice.action !== 'retry' &&
      messages[messages.length - 1]?.role === 'assistant' &&
      (messages[messages.length - 1] as AssistantMessage).status !== 'error' &&
      (messages[messages.length - 1] as AssistantMessage).status !==
        'connection_lost' ? (
        <div className="px-6 pb-2">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-2 text-sm text-cp-muted">
            <span>{notice.text}</span>
            {notice.action === 'sign_in' ? (
              <Link
                to="/login"
                className="text-cp-accent underline underline-offset-2"
              >
                Sign in
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      {messages.length <= 1 && (
        <div className="px-6 py-2">
          <div className="max-w-4xl mx-auto">
            <p className="text-sm text-cp-muted mb-3">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setInputMessage(question)}
                  className="px-3 py-1.5 text-[13px] bg-cp-card border border-cp-border text-cp-muted hover:text-cp-text hover:border-primary-300 rounded-full transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-cp-card border-t border-cp-border px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <textarea
              value={inputMessage}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                setInputMessage(e.target.value)
              }
              onKeyDown={handleKeyDown}
              placeholder="Ask me about your portfolio..."
              className="flex-1 px-4 py-3 bg-cp-canvas border border-cp-border rounded-cp text-cp-text placeholder:text-cp-muted focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-cp-accent resize-none text-[15px]"
              rows={1}
              disabled={isStreaming}
              aria-invalid={Boolean(inputError) || overLimit}
            />
            {isStreaming ? (
              <Button
                type="button"
                onClick={stop}
                aria-label="Stop generating"
                icon={<AppIcon name="stop" size={16} color="currentColor" />}
              >
                Stop
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => sendMessage()}
                disabled={!inputMessage.trim() || overLimit}
                icon={<AppIcon name="send" size={16} color="currentColor" />}
              >
                Send
              </Button>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-xs text-cp-muted">
            <span>
              {inputError ? (
                <span className="text-cp-loss">{inputError}</span>
              ) : overLimit ? (
                <span className="text-cp-loss">
                  Message must be {MAX_MESSAGE_LENGTH} characters or fewer.
                </span>
              ) : null}
            </span>
            <span className={`tabular-nums ${overLimit ? 'text-cp-loss' : ''}`}>
              {charCount}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
