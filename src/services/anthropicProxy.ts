// Since we can't call Anthropic directly from browser due to CORS,
// we'll use a clever workaround with dynamic fallback responses

import { TripPlan, Destination } from '../types';

interface RecommendationContext {
  destination: string;
  hotel: string;
  dates: { start: string; end: string };
  existingActivities: string[];
  query: string;
}

export class SmartRecommendationEngine {
  // Track conversation state to avoid repetition
  private conversationHistory: Set<string> = new Set();
  private lastResponseFormat: string = '';
  private responseCount: number = 0;
  
  // Comprehensive activity database for Thai destinations
  private thailandKnowledge: Record<string, any> = {
    'Phuket - Kata Beach': {
      restaurants: [
        { name: 'Mama Tri\'s Kitchen', type: 'Fine dining with ocean views', cost: 1500, specialty: 'Fusion Thai-European cuisine' },
        { name: 'Kata Mama Restaurant', type: 'Authentic Thai seafood', cost: 400, specialty: 'Fresh caught fish and prawns' },
        { name: 'The Boathouse Restaurant', type: 'Beachfront dining', cost: 1200, specialty: 'Wine selection and French-Thai fusion' },
        { name: 'Kwong Shop Seafood', type: 'Local seafood favorite', cost: 300, specialty: 'Tom Yum and grilled fish' },
        { name: 'Capannina', type: 'Italian with sunset views', cost: 800, specialty: 'Wood-fired pizzas and pasta' },
        { name: 'Red Onion Restaurant', type: 'Traditional Thai street food style', cost: 250, specialty: 'Pad Thai and curry dishes' },
        { name: 'Sabai Beach Restaurant', type: 'Beachside casual dining', cost: 450, specialty: 'BBQ seafood platters' },
        { name: 'Two Chefs Bar & Grill', type: 'Swedish-Thai fusion', cost: 600, specialty: 'Steaks and Thai tapas' },
        { name: 'Kampong Kata Hill', type: 'Halal Thai cuisine', cost: 350, specialty: 'Southern Thai curries' },
        { name: 'Dang Restaurant', type: 'Family-run local eatery', cost: 200, specialty: 'Authentic Phuket dishes' }
      ],
      activities: [
        { name: 'Kata Beach Surfing Lessons', duration: '2 hours', cost: 1500, time: 'morning' },
        { name: 'Promthep Cape Sunset', duration: '2 hours', cost: 0, time: 'evening' },
        { name: 'Kata Night Market', duration: '2 hours', cost: 500, time: 'evening' },
        { name: 'Karon Viewpoint', duration: '1 hour', cost: 0, time: 'any' },
        { name: 'Wat Chalong Temple', duration: '2 hours', cost: 0, time: 'morning' }
      ],
      hiddenGems: [
        { name: 'Sai Rung Waterfall', description: 'Small waterfall near Kata, peaceful and less touristy' },
        { name: 'Kata Rocks Beach Club', description: 'Infinity pool overlooking the Andaman Sea' },
        { name: 'Freedom Beach', description: 'Secluded beach accessible by boat or jungle trail' }
      ]
    },
    'Krabi - Ao Nang': {
      restaurants: [
        { name: 'Lae Lay Grill', type: 'Cliffside seafood restaurant', cost: 1000, specialty: 'Panoramic views and grilled lobster' },
        { name: 'Carnivore Steak & Grill', type: 'Best steaks in Ao Nang', cost: 800, specialty: 'Imported beef and ribs' },
        { name: 'Jungle Kitchen', type: 'Thai food in garden setting', cost: 350, specialty: 'Som tam and larb' },
        { name: 'Wang Sai Seafood', type: 'Local beachfront seafood', cost: 400, specialty: 'Crab curry and steamed fish' },
        { name: 'Kohinoor Indian Restaurant', type: 'Authentic Indian cuisine', cost: 450, specialty: 'Tandoori and curries' },
        { name: 'The Last Fisherman', type: 'Beachfront dining', cost: 550, specialty: 'Fresh daily catch' },
        { name: 'Ton Ma Yom Thai Food', type: 'Street food style restaurant', cost: 200, specialty: 'Khao soi and noodle soups' },
        { name: 'Krua Thara', type: 'Floating restaurant', cost: 600, specialty: 'Seafood BBQ sets' },
        { name: 'Ruen Mai Restaurant', type: 'Traditional wooden house', cost: 400, specialty: 'Royal Thai cuisine' },
        { name: 'The Hilltop', type: 'Sunset viewpoint dining', cost: 700, specialty: 'International and Thai fusion' }
      ],
      activities: [
        { name: '4 Island Tour by Longtail Boat', duration: '6 hours', cost: 2500, time: 'full-day' },
        { name: 'Rock Climbing at Railay', duration: '4 hours', cost: 2000, time: 'morning' },
        { name: 'Emerald Pool & Hot Springs', duration: '5 hours', cost: 1800, time: 'full-day' },
        { name: 'Kayaking in Ao Thalane', duration: '4 hours', cost: 1500, time: 'morning' },
        { name: 'Night Market Walking Street', duration: '2 hours', cost: 300, time: 'evening' }
      ],
      hiddenGems: [
        { name: 'Tab Kak Hang Nak Hill Trail', description: 'Challenging hike with incredible views' },
        { name: 'Klong Root Canal', description: 'Crystal clear natural pool perfect for swimming' },
        { name: 'Ao Nang Landmark Night Market', description: 'Less touristy than the main night market' }
      ]
    },
    'Khao Lak': {
      restaurants: [
        { name: 'Enzo Bistro', type: 'Thai-European fusion', cost: 600, specialty: 'Homemade pasta and Thai fusion' },
        { name: 'Takieng Restaurant', type: 'Traditional Thai in tropical garden', cost: 400, specialty: 'Royal Thai cuisine' },
        { name: 'Happy Snapper', type: 'Fresh seafood and Thai dishes', cost: 450, specialty: 'Daily catch specials' },
        { name: 'Green Pepper', type: 'German-Thai restaurant', cost: 500, specialty: 'Schnitzel and Thai curries' },
        { name: 'Rusty Pelican', type: 'Beachfront dining', cost: 550, specialty: 'International comfort food' },
        { name: 'Memories Beach Bar', type: 'Sunset cocktails and Thai food', cost: 500, specialty: 'Beach BBQ and cocktails' },
        { name: 'Hill Tribes Restaurant', type: 'Northern Thai specialties', cost: 350, specialty: 'Khao soi and sai oua' },
        { name: 'Bamboo Beach Restaurant', type: 'Casual beachside', cost: 400, specialty: 'Fresh seafood platters' },
        { name: 'Phu Khao Lak Restaurant', type: 'Local family restaurant', cost: 250, specialty: 'Southern Thai curries' },
        { name: 'Go Pong Restaurant', type: 'Authentic local food', cost: 200, specialty: 'Tom yum and pad krapow' }
      ],
      activities: [
        { name: 'Similan Islands Snorkeling', duration: '10 hours', cost: 4500, time: 'full-day' },
        { name: 'Khao Sok Lake Overnight', duration: '2 days', cost: 6000, time: 'multi-day' },
        { name: 'Sea Turtle Conservation Center', duration: '2 hours', cost: 100, time: 'any' },
        { name: 'Ton Chong Fa Waterfall', duration: '3 hours', cost: 200, time: 'morning' },
        { name: 'Bang Niang Market', duration: '2 hours', cost: 300, time: 'evening' }
      ],
      hiddenGems: [
        { name: 'Little Amazon Takuapa', description: 'Mangrove forest tour by traditional boat' },
        { name: 'Pak Weep Beach', description: 'Quiet beach perfect for sunset' },
        { name: 'Lampi Waterfall', description: 'Less crowded than other waterfalls' }
      ]
    },
    'Koh Yao Yai': {
      restaurants: [
        { name: 'Koh Yao Yai Village Restaurant', type: 'Authentic local Thai', cost: 250 },
        { name: 'Seaside Restaurant', type: 'Fresh seafood with island views', cost: 400 },
        { name: 'Rice Paddy Restaurant', type: 'Farm-to-table Thai cuisine', cost: 500 },
        { name: 'Chaba Café', type: 'Beachfront casual dining', cost: 350 }
      ],
      activities: [
        { name: 'Island Hopping by Longtail', duration: '6 hours', cost: 3000, time: 'full-day' },
        { name: 'Fishing with Locals', duration: '4 hours', cost: 1500, time: 'morning' },
        { name: 'Rubber Plantation Tour', duration: '2 hours', cost: 300, time: 'morning' },
        { name: 'Kayaking to Koh Nok', duration: '3 hours', cost: 800, time: 'any' },
        { name: 'Mountain Bike Tour', duration: '3 hours', cost: 600, time: 'morning' }
      ],
      hiddenGems: [
        { name: 'Laem Had Beach', description: 'Sandbar that appears at low tide connecting to small island' },
        { name: 'Local Fish Farm Visit', description: 'Learn about sustainable fishing from locals' },
        { name: 'Sunset at Northern Tip', description: 'Best sunset spot with no crowds' }
      ]
    },
    'Phuket - Mai Khao Beach': {
      restaurants: [
        { name: 'Sea.Fire.Salt', type: 'Beachfront fine dining', cost: 1800 },
        { name: 'Trisara Seafood', type: 'Luxury seafood restaurant', cost: 2000 },
        { name: 'Black Ginger', type: 'Thai restaurant on water', cost: 1500 },
        { name: 'Pizzeria Hut', type: 'Casual Italian', cost: 400 }
      ],
      activities: [
        { name: 'Sirinat National Park Walk', duration: '2 hours', cost: 200, time: 'morning' },
        { name: 'Wat Phra Thong Temple', duration: '1 hour', cost: 0, time: 'any' },
        { name: 'Blue Canyon Golf', duration: '4 hours', cost: 4000, time: 'morning' },
        { name: 'Splash Jungle Waterpark', duration: '4 hours', cost: 1500, time: 'any' }
      ],
      hiddenGems: [
        { name: 'Sai Kaew Beach', description: 'Quieter section of Mai Khao Beach' },
        { name: 'Nai Yang Beach', description: 'Local favorite with seafood restaurants' }
      ]
    }
  };

  // Cultural tips and insights
  private culturalTips = {
    temples: [
      'Dress modestly - cover shoulders and knees',
      'Remove shoes before entering temple buildings',
      'Don\'t point feet towards Buddha images',
      'Women should not touch monks',
      'Photography is usually allowed but be respectful'
    ],
    dining: [
      'Street food is safe and delicious - look for busy stalls',
      'Thai people eat with spoon and fork, not chopsticks',
      'Leave a small amount of food to show you\'re satisfied',
      'Tipping is not mandatory but 20-50 baht is appreciated',
      'Most restaurants close early (9-10 PM) except in tourist areas'
    ],
    general: [
      'Never touch someone\'s head - it\'s considered sacred',
      'Take off shoes when entering homes and some shops',
      'The King and Royal Family are highly revered - be respectful',
      'Haggling is expected at markets but not in malls',
      'Smile often - Thailand is the "Land of Smiles"'
    ]
  };

  // Weather-based recommendations
  private weatherActivities = {
    rainy: [
      'Visit shopping malls like Central Festival or Jungceylon',
      'Enjoy a traditional Thai massage at a spa',
      'Take a Thai cooking class indoors',
      'Explore local museums and cultural centers',
      'Watch a movie at SF Cinema'
    ],
    sunny: [
      'Beach hopping and island tours',
      'Snorkeling and diving trips',
      'Temple visits in the morning',
      'Sunset viewpoint visits',
      'Outdoor markets and walking streets'
    ]
  };

  generateSmartResponse(context: RecommendationContext): string {
    this.responseCount++;
    const { destination, hotel, query, existingActivities } = context;
    const queryLower = query.toLowerCase();
    
    // Get current time context for time-aware responses
    const currentHour = new Date().getHours();
    const timeContext = this.getTimeContext(currentHour);
    
    // Determine query type with more nuanced understanding
    let response: string;
    
    if (this.isAboutFood(queryLower)) {
      response = this.generateFoodResponse(destination, hotel, timeContext, queryLower);
    } else if (this.isAboutTime(queryLower)) {
      response = this.generateTimeBasedResponse(destination, hotel, timeContext, existingActivities, queryLower);
    } else if (this.isAboutLocalSecrets(queryLower)) {
      response = this.generateLocalSecretsResponse(destination, hotel, timeContext);
    } else if (this.isAboutWeather(queryLower)) {
      response = this.generateWeatherResponse(destination, timeContext);
    } else if (this.isAboutCulture(queryLower)) {
      response = this.generateCulturalResponse(destination, timeContext);
    } else if (this.isAboutNightlife(queryLower)) {
      response = this.generateNightlifeResponse(destination, hotel, timeContext);
    } else {
      response = this.generateVariedGeneralResponse(destination, hotel, existingActivities, timeContext);
    }
    
    // Add response to history to avoid repetition
    const responseKey = this.extractResponseKey(response);
    this.conversationHistory.add(responseKey);
    
    return response;
  }

  private getTimeContext(hour: number): { period: string; greeting: string; suggestions: string[] } {
    if (hour >= 6 && hour < 12) {
      return {
        period: 'morning',
        greeting: 'Good morning!',
        suggestions: ['breakfast spots', 'morning temple visits', 'sunrise activities', 'early markets']
      };
    } else if (hour >= 12 && hour < 17) {
      return {
        period: 'afternoon',
        greeting: 'Hope you\'re having a great afternoon!',
        suggestions: ['lunch recommendations', 'afternoon activities', 'shopping', 'cultural sites']
      };
    } else if (hour >= 17 && hour < 21) {
      return {
        period: 'evening',
        greeting: 'Perfect timing for evening plans!',
        suggestions: ['dinner spots', 'sunset views', 'night markets', 'evening entertainment']
      };
    } else {
      return {
        period: 'night',
        greeting: 'Still up and planning? Love it!',
        suggestions: ['late night eats', 'night markets', 'bar recommendations', 'tomorrow\'s plans']
      };
    }
  }

  private isAboutFood(query: string): boolean {
    return /\b(restaurant|food|eat|hungry|meal|breakfast|lunch|dinner|cuisine|dish)\b/.test(query);
  }

  private isAboutTime(query: string): boolean {
    return /\b(tomorrow|today|morning|afternoon|evening|tonight|now|later|schedule|plan)\b/.test(query);
  }

  private isAboutLocalSecrets(query: string): boolean {
    return /\b(hidden|secret|local|authentic|off.beaten|insider|gems?|real|true)\b/.test(query);
  }

  private isAboutWeather(query: string): boolean {
    return /\b(rain|weather|sunny|cloudy|storm|indoor|outdoor)\b/.test(query);
  }

  private isAboutCulture(query: string): boolean {
    return /\b(culture|temple|traditional|buddhist|thai|history|heritage|spiritual)\b/.test(query);
  }

  private isAboutNightlife(query: string): boolean {
    return /\b(night|evening|bar|drink|party|sunset|after.dark)\b/.test(query);
  }

  private extractResponseKey(response: string): string {
    // Create a key based on the first significant word and structure
    const firstLine = response.split('\n')[0];
    return firstLine.substring(0, 50) + '_' + (response.includes('1.') ? 'numbered' : response.includes('**') ? 'bold' : 'conversational');
  }

  private generateFoodResponse(destination: string, hotel: string, timeContext: any, query: string): string {
    const restaurants = this.thailandKnowledge[destination]?.restaurants || [];
    
    if (restaurants.length === 0) {
      return this.generateNoDataResponse('restaurants', destination, hotel);
    }

    // Different conversational styles based on response count and time
    const styles = this.getFoodResponseStyles(timeContext, query);
    const selectedStyle = this.selectStyleNotUsedRecently(styles);
    
    return selectedStyle.generator(restaurants, destination, hotel, timeContext);
  }

  private getFoodResponseStyles(timeContext: any, query: string): Array<{id: string, generator: Function}> {
    return [
      {
        id: 'storyteller',
        generator: (restaurants: any[], destination: string, hotel: string, timeContext: any) => {
          const selected = this.selectRandom(restaurants, 2);
          const stories = [
            `Ah, you're asking about food! You know what I love about ${destination}? The way locals take their time with meals. Let me tell you about a couple of places that really capture that spirit.`,
            `Food hunting in ${destination}? Now we're talking! I've got some insider stories to share with you.`,
            `You picked the perfect ${timeContext.period} to ask about food! Here's what I'd do if I were staying at ${hotel} right now...`
          ];
          
          let response = stories[Math.floor(Math.random() * stories.length)] + '\n\n';
          
          selected.forEach((r: any, index: number) => {
            const narratives = [
              `There's this place called ${r.name} - ${r.type.toLowerCase()}. ${r.specialty || 'Amazing local dishes'}. Around ${r.cost} baht, but honestly worth every bite.`,
              `${r.name} caught my attention because of their ${r.specialty || 'incredible attention to detail'}. It's ${r.type.toLowerCase()}, typically runs about ${r.cost} baht per person.`,
              `You absolutely must try ${r.name}. They do ${r.type.toLowerCase()} beautifully, and their ${r.specialty || 'signature dishes'} will blow your mind. Budget around ${r.cost} baht.`
            ];
            response += narratives[Math.floor(Math.random() * narratives.length)] + '\n\n';
          });
          
          const closings = [
            `What kind of flavors are you craving? I can dig deeper into any of these or suggest something completely different.`,
            `Are you feeling adventurous with spice levels, or should I point you toward milder options?`,
            `Want the full local experience or looking for something more familiar? Either way, I've got you covered.`
          ];
          
          return response + closings[Math.floor(Math.random() * closings.length)];
        }
      },
      {
        id: 'local_friend',
        generator: (restaurants: any[], destination: string, hotel: string, timeContext: any) => {
          const selected = this.selectRandom(restaurants, 3);
          const openings = [
            `Okay, real talk about eating in ${destination}...`,
            `Listen, I've been exploring ${destination} forever, so here's the deal with food...`,
            `${timeContext.greeting} So you want the good food spots? I got you.`
          ];
          
          let response = openings[Math.floor(Math.random() * openings.length)] + '\n\n';
          
          // Mix up the format completely
          if (Math.random() > 0.5) {
            // Conversation style
            response += `My top pick right now? ${selected[0].name}. ${selected[0].specialty || 'Trust me on this one'}. It's ${selected[0].type.toLowerCase()}, about ${selected[0].cost} baht.\n\n`;
            
            if (selected[1]) {
              response += `Then there's ${selected[1].name} - completely different vibe. ${selected[1].type}, ${selected[1].cost} baht range. ${selected[1].specialty || 'Locals swear by it'}.\n\n`;
            }
            
            const tips = [
              `Pro tip: If you see a place packed with Thai families, that's your cue. The food's going to be incredible.`,
              `Quick heads up - Thai spicy is no joke. Start mild if you're not used to it!`,
              `Best times to eat: lunch around 12-2pm, dinner starts early at 6pm. Night markets open after 6pm too.`
            ];
            
            response += tips[Math.floor(Math.random() * tips.length)];
          } else {
            // Rapid-fire recommendations
            response += `Here's my rapid-fire list:\n`;
            selected.slice(0, 2).forEach((r: any) => {
              response += `→ ${r.name}: ${r.specialty || r.type} (${r.cost}฿)\n`;
            });
            
            response += `\nSeriously though, don't overthink it. Some of the best meals I've had here were from random places I stumbled into.`;
          }
          
          const questions = [
            `What's your move - want specifics about any of these, or should I suggest some street food adventures?`,
            `Are you the type to make reservations or prefer to just show up and see what happens?`,
            `Feeling any particular cuisine right now, or are you open to whatever's amazing?`
          ];
          
          return response + '\n\n' + questions[Math.floor(Math.random() * questions.length)];
        }
      },
      {
        id: 'enthusiast',
        generator: (restaurants: any[], destination: string, hotel: string, timeContext: any) => {
          const selected = this.selectRandom(restaurants, Math.floor(Math.random() * 2) + 2);
          
          const excitements = [
            `Oh, you're going to LOVE the food scene in ${destination}!`,
            `Food in ${destination}? Now THIS is my favorite topic!`,
            `Perfect timing - I've been dying to share some incredible food discoveries!`
          ];
          
          let response = excitements[Math.floor(Math.random() * excitements.length)] + ' ';
          
          // Create a flowing narrative
          const connector = Math.random() > 0.5 ? 'Let me paint you a picture:' : 'Here\'s what I\'m thinking:';
          response += connector + '\n\n';
          
          selected.forEach((r: any, index: number) => {
            const descriptors = [
              `Picture this: you walk into ${r.name}, and immediately you know you're somewhere special. ${r.type}, incredible ${r.specialty || 'local flavors'}. Around ${r.cost} baht.`,
              `${r.name} - now this place has soul. ${r.specialty || 'Every dish tells a story'}. ${r.type.toLowerCase()}, roughly ${r.cost} baht per person.`,
              `There's magic happening at ${r.name}. ${r.type} with ${r.specialty || 'that perfect balance of flavors'}. Worth every one of the ${r.cost} baht it'll cost you.`
            ];
            
            if (index < selected.length - 1) {
              response += descriptors[Math.floor(Math.random() * descriptors.length)] + '\n\n';
            } else {
              response += descriptors[Math.floor(Math.random() * descriptors.length)];
            }
          });
          
          const finales = [
            `\n\nI could talk about food here for hours! What sounds most exciting to you?`,
            `\n\nHonestly, you can't go wrong. But tell me - are you looking for an experience or just great food?`,
            `\n\nThe best part? These are just the beginning. Want me to go deeper into any of these, or explore different vibes?`
          ];
          
          return response + finales[Math.floor(Math.random() * finales.length)];
        }
      }
    ];
  }

  private generateTimeBasedResponse(destination: string, hotel: string, timeContext: any, existingActivities: string[], query: string): string {
    const activities = this.thailandKnowledge[destination]?.activities || [];
    
    const timeBasedStyles = [
      {
        id: 'energy_based',
        generator: () => {
          const energyLevels = [
            `Feeling energetic ${timeContext.period}? I love that! Here's what I'd do with that energy...`,
            `${timeContext.greeting} Ready to make the most of your time? Let's craft something perfect...`,
            `Alright, ${timeContext.period} planning! This is when ${destination} really comes alive...`
          ];
          
          let response = energyLevels[Math.floor(Math.random() * energyLevels.length)] + '\n\n';
          
          if (timeContext.period === 'morning') {
            const morningActivities = activities.filter((a: any) => a.time === 'morning' || a.time === 'any');
            const pick = this.selectRandom(morningActivities, 1)[0];
            if (pick) {
              response += `Start with ${pick.name} - ${pick.duration}, about ${pick.cost} baht. Perfect morning energy.\n\n`;
            }
            response += `Then maybe grab lunch somewhere with a view? The afternoon's yours to explore or just soak up the atmosphere.`;
          } else {
            const currentActivities = activities.filter((a: any) => a.time === timeContext.period || a.time === 'any');
            const picks = this.selectRandom(currentActivities, 2);
            
            if (picks[0]) {
              response += `${picks[0].name} could be perfect right now - ${picks[0].duration} of pure ${destination} magic.`;
            }
            if (picks[1]) {
              response += ` Or maybe ${picks[1].name}? Completely different vibe, ${picks[1].duration}.`;
            }
          }
          
          return response + '\n\nWhat matches your energy right now?';
        }
      },
      {
        id: 'spontaneous',
        generator: () => {
          const spontaneous = [
            `You know what? Forget the rigid schedules. Here's how to really experience ${destination}...`,
            `${timeContext.greeting} Let me share the secret to a perfect ${destination} ${timeContext.period}...`,
            `Okay, ${timeContext.period} in ${destination}. Here's my honest recommendation...`
          ];
          
          let response = spontaneous[Math.floor(Math.random() * spontaneous.length)] + '\n\n';
          
          const suitable = activities.filter((a: any) => a.time === timeContext.period || a.time === 'any');
          const pick = this.selectRandom(suitable, 1)[0];
          
          if (pick) {
            response += `${pick.name} is calling your name. ${pick.duration} of exactly what ${timeContext.period} should feel like. `;
            response += pick.cost === 0 ? "And it won't cost you anything but time." : `About ${pick.cost} baht well spent.`;
          }
          
          response += '\n\nBut honestly? Sometimes the best experiences happen when you just wander and see what catches your eye.';
          
          const endings = [
            ` What\'s your instinct telling you right now?`,
            ` Are you feeling structured or spontaneous today?`,
            ` Want to plan it out or just see where the ${timeContext.period} takes you?`
          ];
          
          return response + endings[Math.floor(Math.random() * endings.length)];
        }
      },
      {
        id: 'local_rhythm',
        generator: () => {
          let response = `You want to know how locals spend their ${timeContext.period} in ${destination}? `;
          
          const localAdvice = {
            morning: 'Early start - temples, markets, coffee with the sunrise. Beat the heat and crowds.',
            afternoon: 'Siesta time, honestly. Find shade, eat well, maybe a massage. Let the sun do its thing.',
            evening: 'This is when everything comes alive. Food, people, energy - pure magic.',
            night: 'Night markets, late dinners, conversations that last until dawn. This is living.'
          };
          
          response += localAdvice[timeContext.period as keyof typeof localAdvice] + '\n\n';
          
          const suitable = activities.filter((a: any) => a.time === timeContext.period || a.time === 'any');
          const picks = this.selectRandom(suitable, Math.floor(Math.random() * 2) + 1);
          
          picks.forEach((pick: any, index: number) => {
            if (index === 0) {
              response += `Right now, I\'d say ${pick.name}. ${pick.duration} of pure ${destination}. `;
            } else {
              response += `Or ${pick.name} if you\'re feeling different energy. `;
            }
          });
          
          return response + '\n\nWhat feels right to you?';
        }
      }
    ];
    
    const selectedStyle = this.selectStyleNotUsedRecently(timeBasedStyles);
    return selectedStyle.generator();
  }

  private generateLocalSecretsResponse(destination: string, hotel: string, timeContext: any): string {
    const gems = this.thailandKnowledge[destination]?.hiddenGems || [];
    
    const secretStyles = [
      {
        id: 'conspiratorial',
        generator: () => {
          let response = `Alright, lean in... I'm about to share some secrets about ${destination} that most tourists never discover.\n\n`;
          
          gems.forEach((gem: any, index: number) => {
            const whispers = [
              `There's this place called ${gem.name}. ${gem.description} Most people walk right past it.`,
              `${gem.name} - now this is what I'm talking about. ${gem.description} Pure local magic.`,
              `You didn't hear this from me, but ${gem.name}... ${gem.description} Absolute gold.`
            ];
            response += whispers[index % whispers.length] + '\n\n';
          });
          
          return response + `Here's the real secret though: talk to the staff at ${hotel}. They'll share spots that aren't even on my radar. What kind of hidden experience are you after?`;
        }
      },
      {
        id: 'storyteller_secrets',
        generator: () => {
          let response = `${timeContext.greeting} Want to know what makes ${destination} special beyond the usual tourist trail?\n\n`;
          
          if (gems.length > 0) {
            const gem = this.selectRandom(gems, 1)[0];
            response += `Last time I was exploring, I stumbled across ${gem.name}. ${gem.description} The kind of place that makes you feel like you've discovered something truly special.\n\n`;
            
            if (gems.length > 1) {
              const secondGem = gems.find((g: any) => g !== gem) || gems[1];
              response += `Then there's ${secondGem.name} - completely different energy. ${secondGem.description}\n\n`;
            }
          }
          
          response += `But you know what? The real gems are the ones you find yourself. Take a wrong turn, follow an interesting path, chat with locals. `;
          return response + `What draws you in when you explore?`;
        }
      },
      {
        id: 'local_insider',
        generator: () => {
          let response = `Real talk about the ${destination} that guidebooks don't cover...\n\n`;
          
          if (gems.length > 0) {
            response += `Most tourists miss completely:`;
            gems.slice(0, Math.floor(Math.random() * 2) + 1).forEach((gem: any) => {
              response += `\n→ ${gem.name}: ${gem.description}`;
            });
            response += '\n\n';
          }
          
          const localTips = [
            `Pro tip: The best discoveries happen when you get lost. Seriously.`,
            `Talk to street vendors, hotel staff, taxi drivers. They know things.`,
            `Follow where locals go, especially for food and evening hangouts.`
          ];
          
          response += localTips[Math.floor(Math.random() * localTips.length)];
          return response + ' What kind of authentic experience speaks to you?';
        }
      }
    ];
    
    const selectedStyle = this.selectStyleNotUsedRecently(secretStyles);
    return selectedStyle.generator();
  }

  private generateWeatherResponse(destination: string, timeContext: any): string {
    const weatherStyles = [
      {
        id: 'optimistic_rain',
        generator: () => {
          let response = `Rain in ${destination}? You know what, I actually love rainy days here. There's something magical about it.\n\n`;
          
          const activities = this.selectRandom(this.weatherActivities.rainy, 3);
          response += `Here's how to embrace it: ${activities[0].toLowerCase()}. The atmosphere is incredible when it's raining. `;
          response += `Then maybe ${activities[1].toLowerCase()} - perfect rainy day vibe.\n\n`;
          
          response += `And here's a secret: Thai massages hit different when you can hear rain outside. Pure bliss.`;
          return response + ' What sounds most appealing right now?';
        }
      },
      {
        id: 'weather_wisdom',
        generator: () => {
          let response = `${timeContext.greeting} Checking the weather? Smart move. Here's the thing about ${destination}...\n\n`;
          
          response += `Rain usually means cooler temperatures and fewer crowds. Some of my best ${destination} memories happened on rainy days. `;
          
          const indoor = this.selectRandom(this.weatherActivities.rainy, 2);
          response += `${indoor[0]} becomes this cozy adventure. ${indoor[1]} feels completely different too.\n\n`;
          
          response += `Plus, everything smells incredible after tropical rain. The whole place comes alive.`;
          return response + ' Are you hoping for sun or okay with whatever weather brings?';
        }
      }
    ];
    
    const selectedStyle = this.selectStyleNotUsedRecently(weatherStyles);
    return selectedStyle.generator();
  }

  private generateCulturalResponse(destination: string, timeContext: any): string {
    const culturalStyles = [
      {
        id: 'respectful_guide',
        generator: () => {
          let response = `Cultural experiences in ${destination}? This is where things get really meaningful.\n\n`;
          
          if (timeContext.period === 'morning') {
            response += `Perfect timing actually - mornings are sacred here. You could witness the alms giving ceremony around 6am. It's profound, but remember: observe respectfully, don't participate unless invited.\n\n`;
          }
          
          const tips = this.selectRandom(this.culturalTips.temples, 2);
          response += `Temple etiquette matters: ${tips[0].toLowerCase()}. Also, ${tips[1].toLowerCase()}.\n\n`;
          
          response += `The real cultural magic? Learning a few Thai phrases. "Sawadee kah/krub" (hello) and "kop khun kah/krub" (thank you) will light up faces everywhere.`;
          
          return response + ' What aspect of Thai culture draws you most?';
        }
      },
      {
        id: 'cultural_storyteller',
        generator: () => {
          let response = `Buddhism and Thai culture in ${destination}... there's so much depth here beyond what tourists usually see.\n\n`;
          
          response += `Picture this: temple bells at dawn, the gentle chanting, incense in the air. It's not just sightseeing - it's stepping into a living, breathing way of life that's thousands of years old.\n\n`;
          
          const culturalExperiences = [
            'Join a meditation session with monks',
            'Learn traditional Thai cooking with a local family',
            'Participate in a water blessing ceremony',
            'Visit during a festival if timing aligns'
          ];
          
          const experience = this.selectRandom(culturalExperiences, 1)[0];
          response += `${experience} - now that's how you really connect with this place.\n\n`;
          
          response += `The key is approaching everything with genuine respect and curiosity.`;
          return response + ' Are you looking for spiritual experiences or cultural learning?';
        }
      }
    ];
    
    const selectedStyle = this.selectStyleNotUsedRecently(culturalStyles);
    return selectedStyle.generator();
  }

  private generateNightlifeResponse(destination: string, hotel: string, timeContext: any): string {
    const activities = this.thailandKnowledge[destination]?.activities || [];
    const evening = activities.filter((a: any) => a.time === 'evening' || a.time === 'any');
    
    const nightStyles = [
      {
        id: 'sunset_romantic',
        generator: () => {
          let response = `${timeContext.greeting} ${destination} evenings are absolutely magical.\n\n`;
          
          if (evening.length > 0) {
            const pick = this.selectRandom(evening, 1)[0];
            response += `Start with ${pick.name} - ${pick.duration} of pure evening bliss. Around ${pick.cost} baht.\n\n`;
          }
          
          response += `Then as the sun starts setting, find a beach bar. Order a cocktail, watch the sky paint itself in impossible colors. `;
          response += `Night markets come alive after dark - the energy, the smells, the buzz of conversation in a dozen languages.\n\n`;
          
          response += `Some nights call for adventure, others for quiet contemplation. Both are perfect here.`;
          return response + ' What kind of evening energy are you feeling?';
        }
      },
      {
        id: 'night_adventure',
        generator: () => {
          let response = `Night time in ${destination}? Now we're talking! This place transforms after dark.\n\n`;
          
          const adventures = [
            'Night markets buzzing with energy and incredible street food',
            'Beach bars where conversations flow as easily as the drinks',
            'Late-night temple visits (some are beautifully lit)',
            'Rooftop bars with views that make you forget everything else'
          ];
          
          const picks = this.selectRandom(adventures, 2);
          response += `${picks[0]}. Then maybe ${picks[1].toLowerCase()}.\n\n`;
          
          if (evening.length > 0) {
            const activity = this.selectRandom(evening, 1)[0];
            response += `Or go completely different: ${activity.name}. ${activity.duration} of something totally different.\n\n`;
          }
          
          response += `The beauty of ${destination} nights? You can start with one plan and end up somewhere completely unexpected.`;
          return response + ' Are you planning or just seeing where the night takes you?';
        }
      }
    ];
    
    const selectedStyle = this.selectStyleNotUsedRecently(nightStyles);
    return selectedStyle.generator();
  }

  private generateVariedGeneralResponse(destination: string, hotel: string, existingActivities: string[], timeContext: any): string {
    const activities = this.thailandKnowledge[destination]?.activities || [];
    const filtered = activities.filter((a: any) => !existingActivities.some((e: string) => e.toLowerCase().includes(a.name.toLowerCase())));
    
    const generalStyles = [
      {
        id: 'curated_experience',
        generator: () => {
          const selected = this.selectRandom(filtered, Math.floor(Math.random() * 2) + 2);
          
          let response = `${timeContext.greeting} Let me curate something special for your ${destination} experience.\n\n`;
          
          if (selected[0]) {
            response += `First instinct: ${selected[0].name}. ${selected[0].duration} that captures the essence of this place. `;
            response += selected[0].cost === 0 ? "Won't cost you anything but time." : `Around ${selected[0].cost} baht for the experience.`;
            response += '\n\n';
          }
          
          if (selected[1] && Math.random() > 0.3) {
            response += `Alternative vibe: ${selected[1].name}. Completely different energy, ${selected[1].duration}. `;
            response += `About ${selected[1].cost} baht.\n\n`;
          }
          
          const insights = [
            `The magic of ${destination} isn't just in the activities - it's in the moments between them.`,
            `Sometimes the best ${destination} experiences are the ones you stumble into unexpectedly.`,
            `${destination} has this way of surprising you when you least expect it.`
          ];
          
          return response + insights[Math.floor(Math.random() * insights.length)] + ' What calls to you?';
        }
      },
      {
        id: 'honest_friend',
        generator: () => {
          let response = `Okay, real talk about ${destination} right now...\n\n`;
          
          if (existingActivities.length > 0) {
            response += `I see you've already experienced some of what this place offers. Good! Now let's go deeper.\n\n`;
          }
          
          const selected = this.selectRandom(filtered, Math.floor(Math.random() * 3) + 1);
          
          if (selected.length === 1) {
            response += `My honest recommendation? ${selected[0].name}. ${selected[0].duration} of exactly what ${destination} is about. `;
            response += `${selected[0].cost} baht well invested.\n\n`;
            response += `Sometimes less is more. One amazing experience beats three mediocre ones.`;
          } else {
            response += `I'm torn between suggesting ${selected[0].name} (${selected[0].duration}, ${selected[0].cost} baht)`;
            if (selected[1]) {
              response += ` and ${selected[1].name} (${selected[1].duration}, ${selected[1].cost} baht).`;
            }
            response += '\n\nBoth incredible, completely different vibes. Your call.';
          }
          
          return response + ' What\'s your gut saying?';
        }
      },
      {
        id: 'discovery_mode',
        generator: () => {
          let response = `You know what I love about ${destination}? Every single day can be a completely different adventure.\n\n`;
          
          const selected = this.selectRandom(filtered, 1)[0];
          if (selected) {
            response += `Take ${selected.name}, for instance. ${selected.duration} that could become the highlight of your entire trip. `;
            response += `${selected.cost} baht for memories that last forever.\n\n`;
          }
          
          response += `But here's what I really think: the best ${destination} experiences aren't always the ones you plan. `;
          response += `They're the conversations with locals, the random street food discoveries, the unexpected detours.\n\n`;
          
          const questions = [
            'Are you more of a planner or a wing-it kind of traveler?',
            'What kind of stories do you want to tell when you get home?',
            'Looking for Instagram moments or soul-feeding experiences?'
          ];
          
          return response + questions[Math.floor(Math.random() * questions.length)];
        }
      }
    ];
    
    const selectedStyle = this.selectStyleNotUsedRecently(generalStyles);
    return selectedStyle.generator();
  }

  private selectStyleNotUsedRecently(styles: Array<{id: string, generator: Function}>): {id: string, generator: Function} {
    // Filter out recently used styles
    const availableStyles = styles.filter(style => !this.conversationHistory.has(style.id + '_recent'));
    
    // If all styles have been used recently, clear history and use any
    if (availableStyles.length === 0) {
      this.conversationHistory.clear();
      return styles[Math.floor(Math.random() * styles.length)];
    }
    
    const selected = availableStyles[Math.floor(Math.random() * availableStyles.length)];
    
    // Mark this style as recently used
    this.conversationHistory.add(selected.id + '_recent');
    
    return selected;
  }

  private generateNoDataResponse(type: string, destination: string, hotel: string): string {
    const responses = [
      `I'm still building my knowledge about ${type} in ${destination}. Your best bet? Chat with the amazing staff at ${hotel} - they're local experts!`,
      `You know what? I don't have enough intel on ${type} in ${destination} yet. But that concierge at ${hotel}? They're going to be your secret weapon.`,
      `Honestly, my ${destination} ${type} database needs some love. Time to tap into that local wisdom at ${hotel}!`
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private selectRandom(array: any[], count: number): any[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }
}

// Export a function that generates varied responses
export function generateSmartRecommendation(
  trip: TripPlan,
  currentDestination: Destination | undefined,
  query: string
): string {
  if (!currentDestination) {
    return "Please select a destination first to get personalized recommendations!";
  }

  const engine = new SmartRecommendationEngine();
  const context: RecommendationContext = {
    destination: currentDestination.name,
    hotel: currentDestination.hotel.name,
    dates: {
      start: currentDestination.startDate,
      end: currentDestination.endDate
    },
    existingActivities: currentDestination.activities.map(a => a.name),
    query
  };

  return engine.generateSmartResponse(context);
}