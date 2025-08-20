import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  X, 
  Bot, 
  User, 
  Plus,
  Copy,
  Loader2,
  Sparkles,
  MapPin,
  Clock,
  DollarSign
} from 'lucide-react';
import { useTrip, useTripActions } from '../context/TripContext';
import { aiRecommendationService } from '../services/aiRecommendations';
import { 
  ChatMessage, 
  ActivityRecommendation, 
  AIContext,
  QuickAction 
} from '../types';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ isOpen, onClose }) => {
  const { state } = useTrip();
  const { addActivity } = useTripActions();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I\'m your AI travel assistant for Thailand. I can help you discover amazing activities, restaurants, cultural experiences, and hidden gems based on your specific itinerary. What would you like to explore?',
      timestamp: new Date()
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentContext, setCurrentContext] = useState<AIContext | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update context when trip or destination changes
  useEffect(() => {
    const context: AIContext = {
      trip: state.trip,
      currentDestination: state.currentDestination 
        ? state.trip.destinations.find(d => d.id === state.currentDestination) 
        : undefined,
    };
    setCurrentContext(context);
  }, [state.trip, state.currentDestination]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || inputMessage.trim();
    if (!messageToSend || isLoading) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Get AI response
      const aiResponse = await aiRecommendationService.getRecommendations(
        messageToSend,
        currentContext!,
        messages
      );

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Failed to get AI response:', error);
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'I apologize, but I\'m having trouble responding right now. Please check your API key configuration and try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: QuickAction) => {
    handleSendMessage(action.prompt);
  };

  const handleAddToItinerary = (recommendation: ActivityRecommendation, destinationId?: string) => {
    if (!destinationId && !state.currentDestination) {
      // Show error or destination selector
      alert('Please select a destination to add this activity to.');
      return;
    }

    const targetDestinationId = destinationId || state.currentDestination!;
    const activity = aiRecommendationService.recommendationToActivity(recommendation);
    
    addActivity(targetDestinationId, activity);
    
    // Find destination name for better confirmation
    const destinationName = state.trip.destinations.find(d => d.id === targetDestinationId)?.name || 'your trip';
    
    // Show enhanced confirmation with details
    const confirmationMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'assistant',
      content: `✅ **Success!** I've added "${recommendation.name}" to ${destinationName}.\n\n📍 Location: ${recommendation.location}\n⏱️ Duration: ${recommendation.duration} hours\n${recommendation.cost ? `💰 Cost: ฿${recommendation.cost}\n` : ''}🗓️ You can view and edit this in your Activities tab.`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, confirmationMessage]);
  };

  const handleCopyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      // Could add a toast notification here
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  const quickActions = currentContext ? aiRecommendationService.getQuickActions(currentContext) : [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:relative lg:inset-auto">
      {/* Mobile backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 lg:hidden"
        onClick={onClose}
      />

      {/* Chat panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl lg:relative lg:h-[600px] lg:rounded-lg lg:border">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-thai-gold text-white">
          <div className="flex items-center space-x-2">
            <Bot className="w-6 h-6" />
            <div>
              <h3 className="font-semibold">Thai Travel Assistant</h3>
              <p className="text-xs opacity-90">Powered by AI</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-thai-red rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="p-3 border-b bg-gray-50">
          <p className="text-xs text-gray-600 mb-2">Quick suggestions:</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.slice(0, 4).map((action) => (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action)}
                disabled={isLoading}
                className="px-2 py-1 text-xs bg-white border border-gray-200 rounded-full hover:bg-thai-gold hover:text-white transition-colors disabled:opacity-50"
              >
                <span className="mr-1">{action.icon}</span>
                {action.label}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 h-64 lg:h-80">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === 'user' ? 'bg-thai-red ml-2' : 'bg-thai-gold mr-2'
                }`}>
                  {message.role === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-white" />
                  )}
                </div>
                
                {/* Message content */}
                <div>
                  <div className={`p-3 rounded-lg ${
                    message.role === 'user' 
                      ? 'bg-thai-red text-white' 
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  
                  {/* Message actions */}
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {message.role === 'assistant' && (
                      <button
                        onClick={() => handleCopyMessage(message.content)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Recommendations */}
                  {message.recommendations && message.recommendations.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-600 font-medium flex items-center">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Save these to your trip:
                        </p>
                        {message.recommendations.length > 1 && (
                          <button
                            onClick={() => {
                              message.recommendations?.forEach(rec => handleAddToItinerary(rec));
                            }}
                            className="text-xs px-2 py-1 bg-thai-gold text-white rounded hover:bg-thai-red transition-colors"
                          >
                            Add All ({message.recommendations.length})
                          </button>
                        )}
                      </div>
                      {message.recommendations.map((rec) => (
                        <div key={rec.id} className="bg-gradient-to-r from-thai-gold/5 to-transparent border-l-2 border-thai-gold rounded-lg p-3">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-medium text-sm text-gray-900">{rec.name}</h4>
                              <p className="text-xs text-gray-600 mt-1">{rec.description}</p>
                              <div className="flex items-center flex-wrap gap-2 mt-2 text-xs text-gray-500">
                                <span className="flex items-center bg-white px-2 py-1 rounded">
                                  <MapPin className="w-3 h-3 mr-1 text-thai-red" />
                                  {rec.location}
                                </span>
                                <span className="flex items-center bg-white px-2 py-1 rounded">
                                  <Clock className="w-3 h-3 mr-1 text-thai-gold" />
                                  {rec.duration}h
                                </span>
                                {rec.cost && (
                                  <span className="flex items-center bg-white px-2 py-1 rounded">
                                    <DollarSign className="w-3 h-3 mr-1 text-green-600" />
                                    ฿{rec.cost}
                                  </span>
                                )}
                                {rec.timeOfDay && rec.timeOfDay !== 'any' && (
                                  <span className="bg-thai-gold/10 text-thai-red px-2 py-1 rounded">
                                    Best: {rec.timeOfDay}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => handleAddToItinerary(rec)}
                              className="ml-2 p-2 bg-thai-gold text-white rounded-lg hover:bg-thai-red transition-all hover:scale-105 group"
                              title="Add to your trip"
                            >
                              <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex max-w-[85%]">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-thai-gold mr-2 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-gray-100 p-3 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <Loader2 className="w-4 h-4 animate-spin text-thai-gold" />
                    <span className="text-sm text-gray-600">Thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t bg-white">
          <div className="flex space-x-2">
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
              placeholder="Ask me about activities, restaurants, or travel tips..."
              disabled={isLoading}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-thai-gold focus:border-transparent disabled:opacity-50"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputMessage.trim()}
              className="px-4 py-2 bg-thai-gold text-white rounded-lg hover:bg-thai-red transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;