const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: '.env.local' });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to extract activities from AI response
function extractActivitiesFromResponse(text) {
  const activities = [];
  
  // Look for patterns like **Activity Name** or activities mentioned with details
  const lines = text.split('\n');
  let currentActivity = null;
  
  lines.forEach(line => {
    // Check for bold text (activity names)
    const boldMatch = line.match(/\*\*([^*]+)\*\*/);
    if (boldMatch) {
      const name = boldMatch[1].trim();
      // Filter out generic headers
      if (!name.toLowerCase().includes('tip') && 
          !name.toLowerCase().includes('note') &&
          !name.toLowerCase().includes('important') &&
          name.length > 3 && name.length < 100) {
        currentActivity = {
          name: name,
          description: '',
          duration: 2, // default
          cost: null,
          location: '',
          timeOfDay: 'any'
        };
      }
    }
    
    // Extract details from the text
    if (currentActivity && line.includes(currentActivity.name)) {
      // Look for duration
      const durationMatch = line.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)/i);
      if (durationMatch) {
        currentActivity.duration = parseFloat(durationMatch[1]);
      }
      
      // Look for cost
      const costMatch = line.match(/(\d+(?:,\d{3})*)\s*(?:THB|baht|฿)/i);
      if (costMatch) {
        currentActivity.cost = parseInt(costMatch[1].replace(/,/g, ''));
      }
      
      // Look for time of day
      if (line.toLowerCase().includes('morning')) currentActivity.timeOfDay = 'morning';
      else if (line.toLowerCase().includes('evening')) currentActivity.timeOfDay = 'evening';
      else if (line.toLowerCase().includes('afternoon')) currentActivity.timeOfDay = 'afternoon';
      else if (line.toLowerCase().includes('night')) currentActivity.timeOfDay = 'night';
      
      // Look for location
      const locationMatch = line.match(/(?:located (?:in|at)|in|at|near)\s+([^,.]+)/i);
      if (locationMatch) {
        currentActivity.location = locationMatch[1].trim();
      }
      
      // Set description
      currentActivity.description = line.replace(/\*\*/g, '').trim();
      
      // Add to activities if it looks complete
      if (currentActivity.name && !activities.find(a => a.name === currentActivity.name)) {
        activities.push({...currentActivity});
      }
    }
  });
  
  return activities;
}

// Anthropic API endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, context, conversationHistory } = req.body;
    
    // Get API key from environment
    const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ 
        error: 'Anthropic API key not configured',
        fallback: true 
      });
    }

    // Build the prompt with context
    const systemPrompt = `You are an expert Thailand travel assistant helping someone plan their trip. 
You have deep knowledge of Thai culture, food, activities, and hidden gems.
Be conversational, friendly, and provide specific, actionable recommendations.

Current destination: ${context.currentDestination?.name || 'Thailand'}
Hotel: ${context.currentDestination?.hotel?.name || 'Not specified'}
Trip dates: ${context.currentDestination?.startDate || 'Not specified'} to ${context.currentDestination?.endDate || 'Not specified'}

IMPORTANT: When recommending activities, restaurants, or attractions, structure them clearly so they can be saved to the trip:
- Include the name clearly
- Mention the location/address if known
- Estimate duration (in hours)
- Provide approximate cost in THB
- Suggest best time of day

For example: "You should visit **Wat Chalong Temple** (located in Chalong, about 20 minutes from Kata Beach). Plan for 2 hours, entry is free but donations are welcome (100-200 THB). Best visited in the morning to avoid crowds."`;

    const messages = [
      {
        role: 'user',
        content: `${systemPrompt}\n\nUser question: ${message}`
      }
    ];

    // Add conversation history if available
    if (conversationHistory && conversationHistory.length > 0) {
      const historyContext = conversationHistory
        .slice(-5) // Last 5 messages for context
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n');
      
      messages[0].content = `${systemPrompt}\n\nPrevious conversation:\n${historyContext}\n\nUser question: ${message}`;
    }

    // Call Anthropic API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Anthropic API error:', error);
      return res.status(response.status).json({ 
        error: 'Failed to get AI response',
        fallback: true 
      });
    }

    const data = await response.json();
    const aiResponse = data.content[0]?.text || 'Sorry, I couldn\'t generate a response.';

    // Extract potential activities from the response
    const activities = extractActivitiesFromResponse(aiResponse);

    res.json({
      success: true,
      response: aiResponse,
      activities: activities,
      model: data.model
    });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      fallback: true 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    hasApiKey: !!process.env.REACT_APP_ANTHROPIC_API_KEY 
  });
});

app.listen(PORT, () => {
  console.log(`✅ API server running on http://localhost:${PORT}`);
  console.log(`🔑 Anthropic API key: ${process.env.REACT_APP_ANTHROPIC_API_KEY ? 'Configured' : 'Not configured'}`);
});