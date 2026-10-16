import type { ChangeEvent, KeyboardEvent, RefObject } from 'react';
import { AppIcon } from '@/design/Icons';
import { IconWell } from '@/design/IconWell';
import { lightPalette } from '@/design/tokens';
import { Button } from '@/components/ui/Button';
import type { ChatMessage } from '@/types/chat';

const suggestedQuestions = [
  "What's my best performing stock this week?",
  'Show me my portfolio allocation by currency',
  'Which stocks should I consider selling?',
  'How is my Indian market exposure performing?',
  "What's my total portfolio value in USD?",
];

export interface ChatViewProps {
  messages: ChatMessage[];
  inputMessage: string;
  setInputMessage: (v: string) => void;
  isLoading: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  sendMessage: () => void;
}

export function ChatView({
  messages,
  inputMessage,
  setInputMessage,
  isLoading,
  messagesEndRef,
  sendMessage,
}: ChatViewProps) {
  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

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
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`flex gap-3 max-w-3xl ${message.type === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-[8px] flex items-center justify-center border ${
                    message.type === 'user'
                      ? 'bg-cp-accent border-cp-accent text-white'
                      : 'bg-cp-card border-cp-border text-cp-muted'
                  }`}
                >
                  <AppIcon
                    name={message.type === 'user' ? 'user' : 'bot'}
                    size={16}
                    color="currentColor"
                  />
                </div>
                <div
                  className={`px-4 py-3 rounded-cp-md ${
                    message.type === 'user'
                      ? 'bg-cp-accent text-white'
                      : 'bg-cp-card border border-cp-border text-cp-text'
                  }`}
                >
                  <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
                    {message.content}
                  </div>
                  <div
                    className={`text-xs mt-2 tabular-nums ${
                      message.type === 'user' ? 'text-white/70' : 'text-cp-muted'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-3xl">
                <div className="flex-shrink-0 w-8 h-8 rounded-[8px] bg-cp-card border border-cp-border text-cp-muted flex items-center justify-center">
                  <AppIcon name="bot" size={16} color="currentColor" />
                </div>
                <div className="px-4 py-3 rounded-cp-md bg-cp-card border border-cp-border">
                  <div className="flex items-center gap-2">
                    <AppIcon
                      name="spinner"
                      size={16}
                      color="var(--cp-accent)"
                      className="animate-spin"
                    />
                    <span className="text-cp-muted text-[15px]">
                      AI is analyzing your portfolio...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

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
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about your portfolio..."
              className="flex-1 px-4 py-3 bg-cp-canvas border border-cp-border rounded-cp text-cp-text placeholder:text-cp-muted focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-cp-accent resize-none text-[15px]"
              rows={1}
              disabled={isLoading}
            />
            <Button
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim()}
              icon={<AppIcon name="send" size={16} color="currentColor" />}
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
