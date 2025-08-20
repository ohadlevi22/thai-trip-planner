import React, { useState } from 'react';
import { MessageCircle, X, Sparkles } from 'lucide-react';
import AIAssistant from './AIAssistant';

const AIAssistantButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            relative w-14 h-14 rounded-full shadow-lg transition-all duration-300 hover:scale-110
            ${isOpen 
              ? 'bg-thai-red text-white' 
              : 'bg-thai-gold text-white hover:bg-thai-red'
            }
          `}
          title={isOpen ? 'Close AI Assistant' : 'Open AI Assistant'}
        >
          {isOpen ? (
            <X className="w-6 h-6 mx-auto" />
          ) : (
            <MessageCircle className="w-6 h-6 mx-auto" />
          )}
          
          {/* Sparkle indicator for AI */}
          {!isOpen && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
              <Sparkles className="w-2 h-2 text-thai-gold" />
            </div>
          )}
        </button>
        
        {/* Tooltip */}
        {!isOpen && (
          <div className="absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
            Ask me about Thailand!
            <div className="absolute top-full right-3 w-2 h-2 bg-gray-900 transform rotate-45 -mt-1"></div>
          </div>
        )}
      </div>

      {/* AI Assistant Panel */}
      <div className={`
        fixed bottom-24 right-6 z-50 transition-all duration-300 lg:block
        ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none lg:hidden'}
      `}>
        <AIAssistant isOpen={isOpen} onClose={() => setIsOpen(false)} />
      </div>

      {/* Mobile full-screen overlay */}
      <div className={`
        lg:hidden fixed inset-0 z-50 transition-all duration-300
        ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
      `}>
        {isOpen && <AIAssistant isOpen={isOpen} onClose={() => setIsOpen(false)} />}
      </div>
    </>
  );
};

export default AIAssistantButton;