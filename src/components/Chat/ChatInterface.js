import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, TrendingUp } from 'lucide-react';
import { portfolioService } from '../../services/portfolio';
import { API_CONFIG, validateConfig, getAuthHeaders } from '../../config/api';

const ChatInterface = () => {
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

  const [portfolioData, setPortfolioData] = useState(null);

  const messagesEndRef = useRef(null);
  const hasLoadedRef = useRef(false);
  const isLoadingRef = useRef(false);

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

  const loadPortfolio = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      return;
    }
    
    isLoadingRef.current = true;
    try {
      const response = await portfolioService.getPortfolio();
      
      // Transform API response to expected format
      const holdings = response.success ? response.data : [];
      
      // Transform holdings to match AI analyzer expectations
      const transformedHoldings = holdings.map(holding => ({
        symbol: holding.symbol,
        shares: holding.shares,
        currentPrice: holding.averagePurchasePrice, // AI expects currentPrice
        currency: holding.currency,
        value: holding.totalInvested, // AI expects value
        companyName: holding.symbol, // Add company name (use symbol as fallback)
        gainLoss: 0, // No gain/loss data yet
        gainLossPercent: 0
      }));
      
      // Calculate totals by currency
      const totalValue = { USD: 0, CAD: 0, INR: 0 };
      transformedHoldings.forEach(holding => {
        const currency = holding.currency;
        totalValue[currency] = (totalValue[currency] || 0) + holding.value;
      });
      
      // Create the portfolio data structure both UI and AI expect
      const portfolioData = {
        holdings: transformedHoldings,
        totalValue: totalValue,
        performance: { 
          dailyChange: { USD: 0, CAD: 0, INR: 0 }, 
          weeklyChange: { USD: 0, CAD: 0, INR: 0 } 
        },
        lastUpdated: response.timestamp || new Date().toISOString()
      };
      
      setPortfolioData(portfolioData);
    } catch (error) {
      console.error('Failed to load portfolio:', error);
      // Set default empty portfolio structure
      setPortfolioData({
        totalValue: { USD: 0, CAD: 0, INR: 0 },
        holdings: [],
        performance: { dailyChange: { USD: 0, CAD: 0, INR: 0 }, weeklyChange: { USD: 0, CAD: 0, INR: 0 } },
        lastUpdated: new Date().toISOString()
      });
    } finally {
      isLoadingRef.current = false;
    }
  };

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
    <div className="flex flex-col h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-8 w-8 text-primary-600" />
            <h1 className="text-2xl font-bold text-neutral-900">Portfolio AI Assistant</h1>
          </div>
        </div>
        


        {/* API Configuration */}
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            AI Analysis API Gateway URL:
          </label>
          <input
            type="text"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            placeholder="https://your-api-id.execute-api.us-east-1.amazonaws.com/dev/analyze"
            className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <p className="text-xs text-neutral-600 mt-1">
            Get this from your Serverless deployment output
          </p>
        </div>
      </div>





      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-3xl ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.type === 'user' 
                    ? 'bg-primary-500 text-white' 
                    : 'bg-neutral-200 text-neutral-600'
                }`}>
                  {message.type === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`px-4 py-3 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-primary-500 text-white'
                    : 'bg-white border border-neutral-200 text-neutral-800'
                }`}>
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  <div className={`text-xs mt-2 ${
                    message.type === 'user' ? 'text-primary-100' : 'text-neutral-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-3xl">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="px-4 py-3 rounded-lg bg-white border border-neutral-200">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
                    <span className="text-neutral-600">AI is analyzing your portfolio...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Suggested Questions */}
      {messages.length <= 1 && (
        <div className="px-6 py-2">
          <div className="max-w-4xl mx-auto">
            <p className="text-sm text-neutral-600 mb-3">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => setInputMessage(question)}
                  className="px-3 py-1 text-sm bg-neutral-100 hover:bg-neutral-200 rounded-full transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-neutral-200 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about your portfolio..."
              className="flex-1 px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              rows="1"
              disabled={isLoading}
            />
            <button
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 click-scale shadow-sm hover:shadow-md"
            >
              <Send size={16} />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;