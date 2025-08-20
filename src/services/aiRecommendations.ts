import { 
  ChatMessage, 
  ActivityRecommendation, 
  AIContext, 
  TripPlan, 
  Destination, 
  Activity,
  ActivityType 
} from '../types';
import { generateSmartRecommendation } from './anthropicProxy';

interface AnthropicResponse {
  content: Array<{
    text: string;
    type: string;
  }>;
  id: string;
  model: string;
  role: string;
  type: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

export class AIRecommendationService {
  private apiKey: string;
  private baseUrl = 'https://api.anthropic.com/v1/messages';

  constructor() {
    this.apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY || '';
    // Don't throw error here - handle gracefully in methods
  }

  /**
   * Generate AI-powered travel recommendations
   */
  async getRecommendations(
    userMessage: string, 
    context: AIContext, 
    conversationHistory: ChatMessage[] = []
  ): Promise<ChatMessage> {
    try {
      // Try to use the backend proxy first
      const backendResponse = await (this as any).callBackendAPI(userMessage, context, conversationHistory);
      if (backendResponse) {
        return backendResponse;
      }

      // Fallback to direct API if backend not available
      if (!this.apiKey) {
        return this.getFallbackResponse(userMessage, context);
      }

      const prompt = this.buildContextualPrompt(userMessage, context, conversationHistory);
      const response = await this.callAnthropicAPI(prompt);
      
      // Parse response to extract recommendations
      const { content, recommendations } = this.parseAIResponse(response);

      return {
        id: this.generateId(),
        role: 'assistant',
        content,
        timestamp: new Date(),
        recommendations
      };
    } catch (error) {
      console.error('AI recommendation error:', error);
      
      // Return contextual fallback response
      return this.getFallbackResponse(userMessage, context);
    }
  }

  /**
   * Build contextual prompt for better AI responses
   */
  private buildContextualPrompt(
    userMessage: string, 
    context: AIContext, 
    conversationHistory: ChatMessage[]
  ): string {
    const { trip, currentDestination, currentDate, userPreferences } = context;
    
    // Build conversation context
    const historyContext = conversationHistory
      .slice(-6) // Keep last 6 messages for context
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');

    // Build trip context
    const tripContext = this.buildTripContext(trip, currentDestination, currentDate);
    
    // Build preferences context
    const preferencesContext = userPreferences ? 
      `User preferences: Budget ${userPreferences.budgetRange}, Interests: ${userPreferences.activityTypes.join(', ')}, Cultural interest: ${userPreferences.culturalInterest ? 'High' : 'Low'}, Adventure level: ${userPreferences.adventureLevel}` : '';

    const systemPrompt = `You are an expert Thai travel assistant with deep knowledge of Thailand's destinations, culture, cuisine, and hidden gems. You provide personalized, practical travel recommendations based on the user's specific trip context.

CURRENT TRIP CONTEXT:
${tripContext}

${preferencesContext}

CONVERSATION HISTORY:
${historyContext}

GUIDELINES:
1. Always consider the user's specific trip details (destinations, dates, existing plans)
2. Provide actionable recommendations with specific details (names, locations, costs, duration)
3. Include cultural context and insider tips for Thailand
4. Suggest practical logistics (transportation, timing, booking requirements)
5. Be aware of Thai cultural norms and etiquette
6. Consider weather, seasons, and local events
7. Avoid recommending activities already planned or unsuitable for their itinerary
8. When recommending activities, format them clearly with: Name, Location, Duration, Estimated Cost, and brief description

RESPONSE FORMAT:
- Start with a direct, helpful response to their question
- Provide 2-4 specific recommendations when appropriate
- Include practical tips (best time to visit, how to get there, what to expect)
- End with a follow-up question to continue the conversation

USER QUESTION: ${userMessage}

Please provide a helpful, personalized response based on their Thai travel plans.`;

    return systemPrompt;
  }

  /**
   * Build comprehensive trip context string
   */
  private buildTripContext(
    trip: TripPlan, 
    currentDestination?: Destination, 
    currentDate?: string
  ): string {
    let context = `Trip: ${trip.name}\n`;
    context += `Budget: ${trip.totalBudget ? `${trip.totalBudget.toLocaleString()} ${trip.currency}` : 'Not specified'}\n`;
    context += `Destinations: ${trip.destinations.map(d => d.name).join(', ')}\n\n`;

    if (currentDestination) {
      context += `CURRENT FOCUS - ${currentDestination.name}:\n`;
      context += `Dates: ${currentDestination.startDate} to ${currentDestination.endDate}\n`;
      context += `Hotel: ${currentDestination.hotel.name} at ${currentDestination.hotel.address}\n`;
      context += `Planned activities: ${currentDestination.activities.map(a => a.name).join(', ')}\n\n`;
    }

    // Add all destinations with their details
    trip.destinations.forEach(destination => {
      if (destination.id === currentDestination?.id) return; // Skip current as we detailed it above
      
      context += `${destination.name} (${destination.startDate} - ${destination.endDate}):\n`;
      context += `Hotel: ${destination.hotel.name}\n`;
      context += `Activities: ${destination.activities.map(a => `${a.name} (${a.type})`).join(', ')}\n\n`;
    });

    return context;
  }

  /**
   * Call backend proxy API
   */
  private async callBackendAPI(
    message: string, 
    context: AIContext, 
    conversationHistory: ChatMessage[]
  ): Promise<ChatMessage | null> {
    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          context,
          conversationHistory
        })
      });

      if (!response.ok) {
        console.log('Backend API not available, using fallback');
        return null;
      }

      const data = await response.json();
      
      if (data.fallback) {
        return null;
      }

      // Convert backend activities to recommendations
      const recommendations: ActivityRecommendation[] = data.activities?.map((activity: any) => ({
        id: this.generateId(),
        name: activity.name,
        type: this.inferActivityType(activity.name),
        location: activity.location || context.currentDestination?.name || 'Thailand',
        duration: activity.duration || 2,
        description: activity.description,
        cost: activity.cost,
        timeOfDay: activity.timeOfDay || 'any',
        weatherSuitable: 'any',
        budgetRange: activity.cost ? (activity.cost < 500 ? 'low' : activity.cost < 1500 ? 'medium' : 'high') : 'medium'
      })) || [];

      return {
        id: this.generateId(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
        recommendations
      };
    } catch (error) {
      console.log('Backend connection failed, using fallback');
      return null;
    }
  }

  /**
   * Call Anthropic API
   */
  private async callAnthropicAPI(prompt: string): Promise<string> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data: AnthropicResponse = await response.json();
    return data.content[0]?.text || 'Sorry, I couldn\'t generate a response.';
  }

  /**
   * Parse AI response to extract structured recommendations
   */
  private parseAIResponse(response: string): {
    content: string;
    recommendations: ActivityRecommendation[];
  } {
    // Look for structured activity recommendations in the response
    const recommendations: ActivityRecommendation[] = [];
    
    // Simple pattern matching for recommendations
    // This could be enhanced with more sophisticated parsing
    const activityPattern = /(?:(?:Visit|Try|Experience|Go to|Explore)\s+)([^.]+?)(?:\s*-\s*([^.]+?))?(?:\s*\(([^)]+)\))?[.]/gi;
    let match;
    
    while ((match = activityPattern.exec(response)) !== null) {
      const [, name, description] = match;
      if (name && name.trim().length > 3) {
        recommendations.push({
          id: this.generateId(),
          name: name.trim(),
          type: this.inferActivityType(name + ' ' + (description || '')),
          location: this.extractLocation(name, description || ''),
          duration: this.estimateDuration(name, description || ''),
          description: description?.trim() || `Experience ${name.trim()}`,
          cost: this.estimateCost(name, description || ''),
          timeOfDay: this.inferTimeOfDay(name, description || ''),
          weatherSuitable: 'any',
          budgetRange: this.inferBudgetRange(name, description || '')
        });
      }
    }

    return {
      content: response,
      recommendations: recommendations.slice(0, 4) // Limit to 4 recommendations
    };
  }

  /**
   * Utility methods for parsing and inference
   */
  private inferActivityType(text: string): ActivityType {
    const lower = text.toLowerCase();
    if (lower.includes('temple') || lower.includes('wat') || lower.includes('buddhist') || lower.includes('shrine')) return 'temple';
    if (lower.includes('food') || lower.includes('eat') || lower.includes('restaurant') || lower.includes('street food')) return 'food';
    if (lower.includes('market') || lower.includes('shop') || lower.includes('mall') || lower.includes('buy')) return 'shopping';
    if (lower.includes('beach') || lower.includes('island') || lower.includes('sea') || lower.includes('sand')) return 'beach';
    if (lower.includes('museum') || lower.includes('cultural') || lower.includes('art') || lower.includes('historic')) return 'culture';
    if (lower.includes('adventure') || lower.includes('hiking') || lower.includes('climbing') || lower.includes('zip') || lower.includes('sport')) return 'adventure';
    if (lower.includes('night') || lower.includes('bar') || lower.includes('club') || lower.includes('entertainment')) return 'nightlife';
    return 'other';
  }

  private extractLocation(name: string, description: string): string {
    // Simple location extraction - could be enhanced
    const text = name + ' ' + description;
    const locationPattern = /(in\s+|at\s+|near\s+)([A-Z][a-zA-Z\s]+?)(?:\s|,|$)/;
    const match = text.match(locationPattern);
    return match?.[2]?.trim() || name;
  }

  private estimateDuration(name: string, description: string): number {
    const text = (name + ' ' + description).toLowerCase();
    if (text.includes('day trip') || text.includes('full day')) return 8;
    if (text.includes('half day')) return 4;
    if (text.includes('morning') || text.includes('afternoon')) return 3;
    if (text.includes('quick') || text.includes('brief')) return 1;
    if (text.includes('temple') || text.includes('museum')) return 2;
    if (text.includes('restaurant') || text.includes('food')) return 1.5;
    if (text.includes('market')) return 2;
    return 2; // Default 2 hours
  }

  private estimateCost(name: string, description: string): number {
    const text = (name + ' ' + description).toLowerCase();
    if (text.includes('free') || text.includes('temple')) return 0;
    if (text.includes('street food')) return 100;
    if (text.includes('restaurant') && text.includes('fine')) return 1500;
    if (text.includes('restaurant')) return 500;
    if (text.includes('museum') || text.includes('attraction')) return 200;
    if (text.includes('adventure') || text.includes('tour')) return 1000;
    return 300; // Default cost
  }

  private inferTimeOfDay(name: string, description: string): 'morning' | 'afternoon' | 'evening' | 'any' {
    const text = (name + ' ' + description).toLowerCase();
    if (text.includes('sunset') || text.includes('evening') || text.includes('night')) return 'evening';
    if (text.includes('morning') || text.includes('sunrise')) return 'morning';
    if (text.includes('lunch') || text.includes('afternoon')) return 'afternoon';
    return 'any';
  }

  private inferBudgetRange(name: string, description: string): 'low' | 'medium' | 'high' {
    const text = (name + ' ' + description).toLowerCase();
    if (text.includes('luxury') || text.includes('fine dining') || text.includes('premium')) return 'high';
    if (text.includes('budget') || text.includes('cheap') || text.includes('street')) return 'low';
    return 'medium';
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  /**
   * Provide fallback responses when AI is not available
   */
  private getFallbackResponse(userMessage: string, context: AIContext): ChatMessage {
    const { trip, currentDestination } = context;
    
    // Use the smart recommendation engine for varied, context-aware responses
    let content = generateSmartRecommendation(
      trip,
      currentDestination,
      userMessage
    );
    
    // Extract recommendations from the smart response
    const recommendations: ActivityRecommendation[] = [];
    
    // Parse activities mentioned in the response
    const lines = content.split('\n');
    lines.forEach(line => {
      // Look for activity patterns like "**Activity Name**" or "• Activity Name"
      const boldMatch = line.match(/\*\*([^*]+)\*\*/);
      const bulletMatch = line.match(/^[•\d]\.?\s+([^:]+)/);
      
      if (boldMatch || bulletMatch) {
        const name = (boldMatch ? boldMatch[1] : bulletMatch![1]).trim();
        // Skip tips, headers, and meta text
        if (!name.toLowerCase().includes('tip') && name.length > 3 && name.length < 50) {
          // Extract cost if mentioned
          const costMatch = line.match(/(\d+)\s*THB/);
          const cost = costMatch ? parseInt(costMatch[1]) : undefined;
          
          if (recommendations.length < 5) { // Limit to 5 recommendations
            recommendations.push({
              id: this.generateId(),
              name,
              type: this.inferActivityType(name),
              location: currentDestination?.name || 'Thailand',
              duration: 2,
              cost,
              description: line.replace(/[*•]/g, '').trim(),
              timeOfDay: 'any',
              weatherSuitable: 'any',
              budgetRange: cost ? (cost < 500 ? 'low' : cost < 1500 ? 'medium' : 'high') : 'medium'
            });
          }
        }
      }
    });

    // API key message removed - smart recommendation engine provides full functionality

    return {
      id: this.generateId(),
      role: 'assistant',
      content,
      timestamp: new Date(),
      recommendations
    };
  }

  private getHardcodedFoodRecommendations(context: AIContext): ActivityRecommendation[] {
    return [
      {
        id: this.generateId(),
        name: "Pad Thai from Street Vendor",
        type: 'food',
        location: "Any street market",
        duration: 0.5,
        cost: 60,
        description: "Try authentic Pad Thai from a local street vendor for the best experience",
        timeOfDay: 'any',
        weatherSuitable: 'any',
        budgetRange: 'low'
      },
      {
        id: this.generateId(),
        name: "Tom Yum Goong",
        type: 'food',
        location: "Local restaurant",
        duration: 1,
        cost: 150,
        description: "Famous Thai spicy and sour soup with prawns",
        timeOfDay: 'any',
        weatherSuitable: 'any',
        budgetRange: 'low'
      }
    ];
  }

  private getHardcodedTempleRecommendations(context: AIContext): ActivityRecommendation[] {
    return [
      {
        id: this.generateId(),
        name: "Wat Pho (Temple of Reclining Buddha)",
        type: 'temple',
        location: "Bangkok",
        duration: 2,
        cost: 100,
        description: "Famous temple housing a massive reclining Buddha statue",
        timeOfDay: 'morning',
        weatherSuitable: 'any',
        budgetRange: 'low',
        culturalSignificance: true
      },
      {
        id: this.generateId(),
        name: "Wat Arun (Temple of Dawn)",
        type: 'temple',
        location: "Bangkok",
        duration: 1.5,
        cost: 50,
        description: "Beautiful temple best visited at sunrise or sunset",
        timeOfDay: 'morning',
        weatherSuitable: 'any',
        budgetRange: 'low',
        culturalSignificance: true
      }
    ];
  }

  private getHardcodedShoppingRecommendations(context: AIContext): ActivityRecommendation[] {
    return [
      {
        id: this.generateId(),
        name: "Chatuchak Weekend Market",
        type: 'shopping',
        location: "Bangkok",
        duration: 4,
        cost: 0,
        description: "Massive weekend market with everything from food to handicrafts",
        timeOfDay: 'morning',
        weatherSuitable: 'sunny',
        budgetRange: 'low'
      },
      {
        id: this.generateId(),
        name: "Floating Market",
        type: 'shopping',
        location: "Damnoen Saduak",
        duration: 3,
        cost: 200,
        description: "Traditional floating market experience with boat tours",
        timeOfDay: 'morning',
        weatherSuitable: 'sunny',
        budgetRange: 'medium'
      }
    ];
  }

  private getHardcodedGeneralRecommendations(context: AIContext): ActivityRecommendation[] {
    return [
      {
        id: this.generateId(),
        name: "Thai Cooking Class",
        type: 'culture',
        location: "Various locations",
        duration: 4,
        cost: 1500,
        description: "Learn to cook authentic Thai dishes with local ingredients",
        timeOfDay: 'morning',
        weatherSuitable: 'any',
        budgetRange: 'medium',
        culturalSignificance: true
      },
      {
        id: this.generateId(),
        name: "Thai Massage",
        type: 'culture',
        location: "Various spas",
        duration: 2,
        cost: 800,
        description: "Traditional Thai massage for relaxation and cultural experience",
        timeOfDay: 'any',
        weatherSuitable: 'any',
        budgetRange: 'medium'
      }
    ];
  }

  /**
   * Get quick action suggestions based on current context
   */
  getQuickActions(context: AIContext): Array<{ id: string; label: string; prompt: string; icon: string }> {
    const actions = [
      {
        id: 'tomorrow',
        label: 'What should I do tomorrow?',
        prompt: 'What activities would you recommend for tomorrow? Please consider my location, weather, and existing plans.',
        icon: '🌅'
      },
      {
        id: 'restaurants',
        label: 'Recommend restaurants near me',
        prompt: 'Can you recommend some good restaurants near my current location? Include different price ranges and Thai specialties.',
        icon: '🍜'
      },
      {
        id: 'hidden-gems',
        label: 'Show me hidden gems',
        prompt: 'What are some hidden gems and local secrets in my current destination that most tourists don\'t know about?',
        icon: '💎'
      },
      {
        id: 'rainy-day',
        label: 'Rainy day activities',
        prompt: 'What indoor or covered activities would you recommend if it rains during my stay?',
        icon: '🌧️'
      },
      {
        id: 'cultural',
        label: 'Cultural experiences',
        prompt: 'What authentic Thai cultural experiences should I not miss in my current destination?',
        icon: '🏛️'
      },
      {
        id: 'transport',
        label: 'Getting around tips',
        prompt: 'What\'s the best way to get around my current destination? Include transportation options and costs.',
        icon: '🚗'
      }
    ];

    // Filter actions based on context
    if (context.currentDestination) {
      return actions;
    }

    // Return general actions if no specific destination
    return actions.filter(action => !['tomorrow', 'restaurants'].includes(action.id));
  }

  /**
   * Convert recommendation to activity that can be added to trip
   */
  recommendationToActivity(recommendation: ActivityRecommendation): Activity {
    return {
      id: this.generateId(),
      name: recommendation.name,
      type: recommendation.type,
      duration: recommendation.duration,
      cost: recommendation.cost,
      location: recommendation.location,
      notes: recommendation.description,
      recommended: true
    };
  }
}

// Export singleton instance
export const aiRecommendationService = new AIRecommendationService();