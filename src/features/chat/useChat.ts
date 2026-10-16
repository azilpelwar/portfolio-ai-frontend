import { useState, useRef, useEffect, useMemo } from 'react';
import { usePortfolio } from '@/contexts/PortfolioContext';
import { validateConfig } from '@/lib/api/client';
import { getErrorMessage } from '@/lib/api/errors';
import { analyzePortfolio } from '@/services/ai';
import type { ChatMessage } from '@/types/chat';
import { buildAiPortfolioPayload } from '@/features/chat/buildAiPortfolioPayload';

export function useChat() {
  const { portfolioData: contextPortfolioData, loadPortfolio } = usePortfolio();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      type: 'ai',
      content:
        "Hi! I'm your AI portfolio assistant. I can analyze your investments across USD, CAD, and INR currencies. Try asking me about your portfolio performance or investment insights!",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const hasLoadedRef = useRef(false);

  const portfolioData = useMemo(
    () => buildAiPortfolioPayload(contextPortfolioData),
    [contextPortfolioData],
  );

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      try {
        validateConfig();
        loadPortfolio();
      } catch (error: unknown) {
        console.error('Configuration error:', getErrorMessage(error, ''));
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            type: 'ai',
            content: `⚠️ Configuration Error: ${getErrorMessage(error, '')}\n\nPlease set up your environment variables:\n\n1. Copy .env.example to .env.local\n2. Update with your actual API URLs\n3. Restart your development server\n\nSee CONFIGURATION.md for detailed instructions.`,
            timestamp: new Date(),
          },
        ]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // BUG-03/09: URL from env only; analyzePortfolio appends /analyze
      const data = await analyzePortfolio({
        userQuery: inputMessage,
        portfolioData,
      });

      const aiMessage: ChatMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: data.response ?? '',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: unknown) {
      console.error('AI Chat error:', error);

      const errorMsg = getErrorMessage(error, '');
      let errorContent = `❌ Error: ${errorMsg}`;

      if (errorMsg.includes('Not authenticated') || errorMsg.includes('Authentication token')) {
        errorContent = `🔒 Authentication Error: Your session has expired. Please refresh the page to log in again.`;
      } else if (errorMsg.includes('Clerk not initialized')) {
        errorContent = `🔒 Authentication Error: Authentication system not ready. Please refresh the page.`;
      } else if (errorMsg.includes('REACT_APP_AI_API_URL')) {
        errorContent = `⚠️ Configuration Error: ${errorMsg}\n\nSet REACT_APP_AI_API_URL in .env.local to your AI Gateway base URL (code appends /analyze).`;
      } else {
        errorContent = `❌ Error: ${errorMsg}\n\nMake sure REACT_APP_AI_API_URL is set correctly and you are logged in.`;
      }

      const errorMessage: ChatMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: errorContent,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    inputMessage,
    setInputMessage,
    isLoading,
    messagesEndRef,
    sendMessage,
  };
}
