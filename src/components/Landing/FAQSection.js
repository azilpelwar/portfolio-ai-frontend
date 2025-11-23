import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "Is my data secure?",
      answer: "Yes! We use bank-level encryption and OAuth 2.0. We never store your broker passwords and only have read-only access to view your holdings. We cannot execute trades on your behalf."
    },
    {
      question: "Which brokers do you support?",
      answer: "We support 15,000+ brokers worldwide via Plaid (US/Canada) and Kite (India), including TD Ameritrade, Charles Schwab, Fidelity, Questrade, Wealthsimple, Zerodha, and many more."
    },
    {
      question: "What currencies are supported?",
      answer: "Currently USD, CAD, and INR with real-time exchange rates. We're adding support for 50+ additional currencies based on user demand."
    },
    {
      question: "When will AI features be available?",
      answer: "AI chat is coming soon! We're testing with beta users now. Join the waitlist to get early access when it launches."
    },
    {
      question: "Can I track my family's portfolios?",
      answer: "Yes! Add family members (spouse, children) and track their portfolios alongside yours. See consolidated family net worth or individual performance."
    },
    {
      question: "How often does data sync?",
      answer: "Automatically every hour, or manually whenever you want. Real-time market data ensures your portfolio value is always current."
    }
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-20 bg-gradient-to-br from-neutral-50 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-block px-3 py-1.5 bg-neutral-100 text-neutral-700 rounded-full text-xs font-semibold mb-4 border border-neutral-200">
            FAQ
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 mb-4 leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-neutral-600">
            Everything you need to know about CapitalPulse
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="
                bg-white border border-neutral-200 
                rounded-lg overflow-hidden 
                hover:border-primary-300 hover:shadow-md
                transition-all duration-300
                group
                animate-fade-in
              "
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="
                  w-full px-5 py-4 
                  flex items-center justify-between text-left 
                  hover:bg-neutral-50
                  transition-colors duration-200
                  group/button
                "
              >
                <h3 className="
                  text-base font-semibold text-neutral-900 pr-4
                  group-hover:text-primary-700
                  transition-colors duration-200
                ">
                  {faq.question}
                </h3>
                <div className={`
                  flex-shrink-0 w-8 h-8 rounded-lg
                  flex items-center justify-center
                  transition-all duration-300
                  ${
                    openIndex === index 
                      ? 'bg-primary-600 text-white rotate-180' 
                      : 'bg-neutral-100 text-neutral-500 group-hover:bg-primary-50 group-hover:text-primary-600'
                  }
                `}>
                  <ChevronDown className="w-4 h-4 transition-transform duration-300" />
                </div>
              </button>
              <div
                className={`
                  overflow-hidden transition-all duration-400 ease-in-out
                  ${
                    openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }
                `}
              >
                <div className="px-5 pb-5 pt-0 animate-fade-in">
                  <div className="pt-2 border-t border-neutral-100">
                    <p className="text-sm text-neutral-600 leading-relaxed pt-3">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;

