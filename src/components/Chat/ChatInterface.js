import React, { useState, useRef, useEffect, useMemo } from 'react';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { API_CONFIG, validateConfig, getAuthHeaders } from '../../config/api';
import { AppIcon } from '../../design/Icons';
import { IconWell } from '../../design/IconWell';
import { lightPalette } from '../../design/tokens';
import { Button } from '../Common/Button';

const ChatInterface = () => {
  const { portfolioData: contextPortfolioData, loadPortfolio } = usePortfolio();
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: "Hi! I'm your AI portfolio assistant. I can analyze your investments across USD, CAD, and INR currencies. Try asking me about your portfolio performance or investment insights!",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiUrl, setApiUrl] = useState(API_CONFIG.AI_API_URL || '');

  const messagesEndRef = useRef(null);
  const hasLoadedRef = useRef(false);

  // Transform portfolio data for AI analysis
  const portfolioData = useMemo(() => {
    if (!contextPortfolioData || !contextPortfolioData.holdings) {
      return {
        totalValue: { USD: 0, CAD: 0, INR: 0 },
        holdings: [],
        performance: { dailyChange: { USD: 0, CAD: 0, INR: 0 }, weeklyChange: { USD: 0, CAD: 0, INR: 0 } },
        lastUpdated: new Date().toISOString()
      };
    }

    // Transform holdings to match AI analyzer expectations
    const transformedHoldings = contextPortfolioData.holdings.map(holding => ({
      symbol: holding.symbol,
      shares: holding.shares,
      currentPrice: holding.averagePurchasePrice || holding.currentPrice, // AI expects currentPrice
      currency: holding.currency,
      value: holding.totalInvested || holding.currentValue, // AI expects value
      companyName: holding.name || holding.symbol, // Add company name (use symbol as fallback)
      gainLoss: 0, // No gain/loss data yet
      gainLossPercent: 0
    }));

    return {
      holdings: transformedHoldings,
      totalValue: contextPortfolioData.totalValue,
      performance: contextPortfolioData.performance,
      lastUpdated: contextPortfolioData.lastUpdated
    };
  }, [contextPortfolioData]);

  // Load portfolio data on component mount
  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      try {
        validateConfig();
        loadPortfolio();
      } catch (error) {
        console.error('Configuration error:', error.message);
        // Set a default message to show configuration is needed
        setMessages(prev => [...prev, {
          id: Date.now(),
          type: 'ai',
          content: `⚠️ Configuration Error: ${error.message}\n\nPlease set up your environment variables:\n\n1. Copy env.example to .env.local\n2. Update with your actual API URLs\n3. Restart your development server\n\nSee CONFIGURATION.md for detailed instructions.`,
          timestamp: new Date()
        }]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;
    if (!apiUrl.trim()) {
      alert('Please enter your API Gateway URL first!');
      return;
    }

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          userQuery: inputMessage,
          portfolioData: portfolioData || {}
        })
      });

      const data = await response.json();

      if (response.ok) {
        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: data.response,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error(data.error || 'Failed to get AI response');
      }

    } catch (error) {
      console.error('AI Chat error:', error);
      
      let errorContent = `❌ Error: ${error.message}`;
      
      // Handle specific error cases
      if (error.message.includes('Not authenticated') || error.message.includes('Authentication token')) {
        errorContent = `🔒 Authentication Error: Your session has expired. Please refresh the page to log in again.`;
      } else if (error.message.includes('Clerk not initialized')) {
        errorContent = `🔒 Authentication Error: Authentication system not ready. Please refresh the page.`;
      } else {
        errorContent = `❌ Error: ${error.message}\n\nMake sure your API Gateway URL is correct and you are logged in.`;
      }
      
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: errorContent,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  

  const suggestedQuestions = [
    "What's my best performing stock this week?",
    "Show me my portfolio allocation by currency",
    "Which stocks should I consider selling?",
    "How is my Indian market exposure performing?",
    "What's my total portfolio value in USD?"
  ];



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

        <div className="mt-4 max-w-4xl mx-auto p-3 bg-cp-canvas border border-cp-border rounded-cp">
          <label className="block text-[13px] font-medium text-cp-muted mb-2">
            AI Analysis API Gateway URL
          </label>
          <input
            type="text"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            placeholder="https://your-api-id.execute-api.us-east-1.amazonaws.com/dev/analyze"
            className="w-full px-3 py-2.5 bg-cp-card border border-cp-border rounded-cp text-cp-text text-[15px] placeholder:text-cp-muted focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-cp-accent"
          />
          <p className="text-xs text-cp-muted mt-1.5">
            Get this from your Serverless deployment output
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-3xl ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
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
                  <div className="whitespace-pre-wrap text-[15px] leading-relaxed">{message.content}</div>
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
                    <AppIcon name="spinner" size={16} color="var(--cp-accent)" className="animate-spin" />
                    <span className="text-cp-muted text-[15px]">AI is analyzing your portfolio...</span>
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
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about your portfolio..."
              className="flex-1 px-4 py-3 bg-cp-canvas border border-cp-border rounded-cp text-cp-text placeholder:text-cp-muted focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-cp-accent resize-none text-[15px]"
              rows="1"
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
};

export default ChatInterface;
