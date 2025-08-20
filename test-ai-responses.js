// Test script to verify AI assistant provides varied responses
import { SmartRecommendationEngine } from './src/services/anthropicProxy.js';

const engine = new SmartRecommendationEngine();

// Test destinations from the real trip
const destinations = [
  'Phuket - Kata Beach',
  'Krabi - Ao Nang Beach', 
  'Khao Lak',
  'Koh Yao Yai',
  'Phuket - Mai Khao Beach'
];

// Test queries
const queries = [
  'What should I do today?',
  'Recommend restaurants',
  'What activities do you suggest?',
  'Where should I eat?',
  'What can I do in the evening?',
  'Any hidden gems?',
  'What should I do today?', // Repeat to test variation
  'Recommend restaurants', // Repeat to test variation
];

console.log('Testing AI Assistant Response Variation\n');
console.log('=' . repeat(50));

destinations.forEach(destination => {
  console.log(`\n\nTesting destination: ${destination}`);
  console.log('-' . repeat(40));
  
  queries.forEach(query => {
    const response = engine.generateSmartRecommendation(
      { destinations: [{ name: destination.split(' - ')[0], activities: [] }] },
      destination,
      query
    );
    
    console.log(`\nQuery: "${query}"`);
    console.log(`Response preview: ${response.substring(0, 150)}...`);
    
    // Extract recommendations count
    const recCount = (response.match(/\d\./g) || []).length;
    console.log(`Number of recommendations: ${recCount}`);
  });
});

console.log('\n\n' + '=' . repeat(50));
console.log('Test Summary:');
console.log('- Each destination should show different recommendations');
console.log('- Repeated queries should give varied responses');
console.log('- Responses should be contextual to the query type');