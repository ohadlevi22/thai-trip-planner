# AI Travel Assistant - User Guide

## Overview

The Thai Trip Planner now includes an intelligent AI-powered travel assistant that provides personalized recommendations for your Thailand adventure. The assistant leverages Anthropic's Claude AI to understand your specific itinerary and provide contextual suggestions.

## Features

### 🤖 Intelligent Chat Interface
- Natural conversation about your Thai travel plans
- Context-aware responses based on your destinations and dates
- Message history for continuous conversations
- Typing indicators and smooth animations

### 🎯 Quick Action Buttons
- **Tomorrow's Activities**: Get suggestions for the next day
- **Restaurant Recommendations**: Find dining options near your location
- **Hidden Gems**: Discover local secrets and off-the-beaten-path experiences
- **Rainy Day Activities**: Indoor and covered activity suggestions
- **Cultural Experiences**: Authentic Thai cultural activities
- **Transportation Tips**: Getting around advice with costs

### 📍 Context Awareness
The AI assistant knows:
- Your current destination and travel dates
- Hotel location and check-in/out dates
- Already planned activities (to avoid duplicates)
- Your trip budget and preferences
- Thai cultural context and local knowledge

### 🎨 Smart Recommendations
Each recommendation includes:
- **Activity name and description**
- **Precise location information**
- **Estimated duration and costs**
- **Best time of day to visit**
- **Weather suitability**
- **Cultural significance ratings**
- **Budget range classifications**

### ➕ Direct Integration
- **Add to Itinerary**: One-click addition of recommended activities
- **Copy Recommendations**: Share suggestions with travel companions
- **Seamless Trip Updates**: Automatically syncs with your trip data

## Setup Instructions

### 1. Get Your Anthropic API Key
1. Visit [Anthropic Console](https://console.anthropic.com/)
2. Create an account or sign in
3. Navigate to API Keys section
4. Generate a new API key
5. Copy the key (starts with `sk-ant-api...`)

### 2. Configure Your Environment
1. Copy `.env.example` to `.env.local`
2. Add your API key:
   ```
   REACT_APP_ANTHROPIC_API_KEY=sk-ant-api-your-key-here
   ```
3. Restart the development server

### 3. Start Using the Assistant
1. Look for the floating chat button (💬) in the bottom-right corner
2. Click to open the AI assistant panel
3. Try a quick action or type your own question
4. Get personalized recommendations and add them to your trip!

## Example Conversations

### Finding Restaurants
**You**: "I'm staying near Khao San Road in Bangkok. Can you recommend some good local restaurants?"

**AI Assistant**: "Great choice of location! Here are some excellent local restaurants near Khao San Road... [provides specific recommendations with costs, hours, and specialties]"

### Cultural Experiences
**You**: "What authentic Thai cultural experiences shouldn't I miss in Chiang Mai?"

**AI Assistant**: "Chiang Mai offers incredible cultural experiences! Here are my top recommendations... [suggests temple visits, cooking classes, traditional markets with detailed information]"

### Weather-Based Planning
**You**: "It's raining today in Phuket. What indoor activities do you recommend?"

**AI Assistant**: "Don't let the rain dampen your spirits! Here are some great indoor activities in Phuket... [suggests museums, shopping centers, spa treatments, cooking classes]"

## Fallback Mode

If the AI service is unavailable or not configured, the assistant provides:
- **Hardcoded recommendations** for common queries
- **Popular Thai activities** from a curated database
- **Setup instructions** to enable full AI functionality
- **Basic travel tips** and cultural information

## Tips for Best Results

### 🎯 Be Specific
- Include your location, dates, and preferences
- Mention budget constraints or special interests
- Ask about specific types of activities or cuisine

### 📅 Provide Context
- "I'm in Bangkok tomorrow morning, what should I do?"
- "I have 3 hours between hotel check-out and flight"
- "Looking for romantic dinner spots in Chiang Mai"

### 💡 Use Follow-up Questions
- "Tell me more about that temple you mentioned"
- "What's the best way to get there from my hotel?"
- "Are there similar activities in my other destinations?"

### 🏷️ Leverage Quick Actions
- Use pre-built prompts for common travel scenarios
- Perfect for when you're not sure what to ask
- Great starting points for deeper conversations

## Privacy & Data

- **No personal data stored**: Conversations are not permanently saved
- **Trip context only**: Only your trip itinerary is shared with AI
- **Secure API calls**: All communication is encrypted
- **Local processing**: Recommendations are processed in real-time

## Troubleshooting

### Assistant Not Responding
1. Check your internet connection
2. Verify API key is correctly set in `.env.local`
3. Ensure you have sufficient API credits
4. Try refreshing the page

### No Recommendations Showing
1. Try more specific questions
2. Use quick action buttons to start
3. Check browser console for errors
4. Verify API key permissions

### Error Messages
- **"API key not found"**: Set up your `.env.local` file
- **"Failed to connect"**: Check internet and API status  
- **"Rate limited"**: Wait a few minutes before trying again

## Cost Management

The AI assistant uses Anthropic's Claude-3-Haiku model for cost efficiency:
- **Estimated cost**: ~$0.02-0.05 per conversation
- **Token limits**: Optimized prompts for minimal usage
- **Smart caching**: Context reuse reduces API calls
- **Fallback mode**: Works without API for basic functionality

## Support

For technical issues or feature requests:
1. Check the browser console for error messages
2. Verify your API key setup
3. Test with simple questions first
4. Report persistent issues with specific error messages

---

**Enjoy your AI-enhanced Thai adventure!** 🇹🇭✈️