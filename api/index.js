// Vercel Serverless Function for API
const cors = require('cors');

// Helper to extract activities from AI response
function extractActivitiesFromResponse(text) {
  const activities = [];
  const lines = text.split('\n');
  let currentActivity = null;
  
  lines.forEach(line => {
    const boldMatch = line.match(/\*\*([^*]+)\*\*/);
    if (boldMatch) {
      const name = boldMatch[1].trim();
      if (!name.toLowerCase().includes('tip') && 
          !name.toLowerCase().includes('note') &&
          !name.toLowerCase().includes('important') &&
          name.length > 3 && name.length < 100) {
        currentActivity = {
          name: name,
          description: '',
          duration: 2,
          cost: null,
          location: '',
          timeOfDay: 'any'
        };
      }
    }
    
    if (currentActivity && line.includes(currentActivity.name)) {
      const durationMatch = line.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)/i);
      if (durationMatch) {
        currentActivity.duration = parseFloat(durationMatch[1]);
      }
      
      const costMatch = line.match(/(\d+(?:,\d{3})*)\s*(?:THB|baht|฿)/i);
      if (costMatch) {
        currentActivity.cost = parseInt(costMatch[1].replace(/,/g, ''));
      }
      
      if (line.toLowerCase().includes('morning')) currentActivity.timeOfDay = 'morning';
      else if (line.toLowerCase().includes('evening')) currentActivity.timeOfDay = 'evening';
      else if (line.toLowerCase().includes('afternoon')) currentActivity.timeOfDay = 'afternoon';
      else if (line.toLowerCase().includes('night')) currentActivity.timeOfDay = 'night';
      
      const locationMatch = line.match(/(?:located (?:in|at)|in|at|near)\s+([^,.]+)/i);
      if (locationMatch) {
        currentActivity.location = locationMatch[1].trim();
      }
      
      currentActivity.description = line.replace(/\*\*/g, '').trim();
      
      if (currentActivity.name && !activities.find(a => a.name === currentActivity.name)) {
        activities.push({...currentActivity});
      }
    }
  });
  
  return activities;
}

// Vercel serverless function handler
module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Handle different endpoints
  if (req.url === '/api/health') {
    return res.status(200).json({ 
      status: 'ok', 
      hasApiKey: !!process.env.REACT_APP_ANTHROPIC_API_KEY 
    });
  }

  if (req.url === '/api/chat' && req.method === 'POST') {
    try {
      const { message, context, conversationHistory } = req.body;
      
      const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ 
          error: 'Anthropic API key not configured',
          fallback: true 
        });
      }

      const systemPrompt = `You are an expert Thailand travel assistant helping someone plan their trip. 
You have deep knowledge of Thai culture, food, activities, and hidden gems.
Be conversational, friendly, and provide specific, actionable recommendations.

Current destination: ${context.currentDestination?.name || 'Thailand'}
Hotel: ${context.currentDestination?.hotel?.name || 'Not specified'}
Trip dates: ${context.currentDestination?.startDate || 'Not specified'} to ${context.currentDestination?.endDate || 'Not specified'}

IMPORTANT: When recommending activities, restaurants, or attractions, structure them clearly so they can be saved to the trip:
- Include the name clearly in **bold**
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

      if (conversationHistory && conversationHistory.length > 0) {
        const historyContext = conversationHistory
          .slice(-5)
          .map(msg => `${msg.role}: ${msg.content}`)
          .join('\n');
        
        messages[0].content = `${systemPrompt}\n\nPrevious conversation:\n${historyContext}\n\nUser question: ${message}`;
      }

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
      
      const activities = extractActivitiesFromResponse(aiResponse);

      res.status(200).json({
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
  } else {
    res.status(404).json({ error: 'Not found' });
  }
};