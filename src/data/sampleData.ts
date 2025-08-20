import { TripPlan, Activity, ActivityType } from '../types';

export const sampleActivities: Record<string, Activity[]> = {
  // Real trip destinations with activities
  'Phuket - Kata Beach': [
    {
      id: 'kata-1',
      name: 'Kata Beach Relaxation',
      type: 'beach' as ActivityType,
      duration: 4,
      cost: 0,
      location: 'Kata Beach',
      notes: 'Beautiful beach with clear water, perfect for swimming',
      recommended: true
    },
    {
      id: 'kata-2',
      name: 'Phuket Old Town Walking Tour',
      type: 'culture' as ActivityType,
      duration: 3,
      cost: 500,
      location: 'Phuket Old Town',
      notes: 'Sino-Portuguese architecture, street art, local cafes',
      recommended: true
    },
    {
      id: 'kata-3',
      name: 'Big Buddha Visit',
      type: 'temple' as ActivityType,
      duration: 2,
      cost: 0,
      location: 'Nakkerd Hills',
      notes: '45m tall statue with panoramic views of Phuket',
      recommended: true
    },
    {
      id: 'kata-4',
      name: 'Kata Noi Viewpoint Sunset',
      type: 'other' as ActivityType,
      duration: 1,
      cost: 0,
      location: 'Kata Noi Viewpoint',
      notes: 'Best sunset spot in the area',
      recommended: true
    }
  ],
  'Krabi - Ao Nang': [
    {
      id: 'krabi-1',
      name: 'Phi Phi Islands Day Trip',
      type: 'adventure' as ActivityType,
      duration: 8,
      cost: 3500,
      location: 'Phi Phi Islands',
      notes: 'Maya Bay, snorkeling, beach hopping - must do!',
      recommended: true
    },
    {
      id: 'krabi-2',
      name: 'Railay Beach & Caves',
      type: 'beach' as ActivityType,
      duration: 5,
      cost: 400,
      location: 'Railay Beach',
      notes: 'Accessible only by boat, stunning limestone cliffs',
      recommended: true
    },
    {
      id: 'krabi-3',
      name: 'Tiger Cave Temple',
      type: 'temple' as ActivityType,
      duration: 3,
      cost: 0,
      location: 'Wat Tham Suea',
      notes: '1,237 steps to the top - challenging but rewarding views',
      recommended: true
    },
    {
      id: 'krabi-4',
      name: 'Hong Islands Tour',
      type: 'adventure' as ActivityType,
      duration: 6,
      cost: 2800,
      location: 'Hong Islands',
      notes: 'Hidden lagoon, snorkeling, pristine beaches',
      recommended: true
    }
  ],
  'Khao Lak': [
    {
      id: 'khao-1',
      name: 'Similan Islands Day Trip',
      type: 'adventure' as ActivityType,
      duration: 10,
      cost: 4500,
      location: 'Similan Islands',
      notes: 'World-class diving/snorkeling - seasonal Oct-May',
      recommended: true
    },
    {
      id: 'khao-2',
      name: 'Khao Sok National Park',
      type: 'adventure' as ActivityType,
      duration: 8,
      cost: 3000,
      location: 'Khao Sok',
      notes: 'Jungle trekking, lake tour, wildlife spotting',
      recommended: true
    },
    {
      id: 'khao-3',
      name: 'Khao Lak Beach Walk',
      type: 'beach' as ActivityType,
      duration: 2,
      cost: 0,
      location: 'Khao Lak Beach',
      notes: 'Long stretch of quiet beach, perfect for peaceful walks'
    }
  ],
  'Koh Yao Yai': [
    {
      id: 'yao-1',
      name: 'Island Bicycle Tour',
      type: 'adventure' as ActivityType,
      duration: 3,
      cost: 500,
      location: 'Around Koh Yao Yai',
      notes: 'Explore rubber plantations and fishing villages',
      recommended: true
    },
    {
      id: 'yao-2',
      name: 'Kayaking in Phang Nga Bay',
      type: 'adventure' as ActivityType,
      duration: 4,
      cost: 2000,
      location: 'Phang Nga Bay',
      notes: 'Paddle through caves and mangroves',
      recommended: true
    },
    {
      id: 'yao-3',
      name: 'Snorkeling at Koh Nok',
      type: 'beach' as ActivityType,
      duration: 3,
      cost: 800,
      location: 'Koh Nok Island',
      notes: 'Crystal clear water, colorful coral reefs',
      recommended: true
    }
  ],
  'Phuket - Mai Khao Beach': [
    {
      id: 'mai-1',
      name: 'Mai Khao Beach Walk',
      type: 'beach' as ActivityType,
      duration: 2,
      cost: 0,
      location: 'Mai Khao Beach',
      notes: 'Longest beach in Phuket, very peaceful'
    },
    {
      id: 'mai-2',
      name: 'Spa Day at Resort',
      type: 'other' as ActivityType,
      duration: 3,
      cost: 3000,
      location: 'Anantara Spa',
      notes: 'Relaxing spa treatment before flight home',
      recommended: true
    },
    {
      id: 'mai-3',
      name: 'Turtle Village Shopping',
      type: 'shopping' as ActivityType,
      duration: 2,
      cost: 1000,
      location: 'Turtle Village',
      notes: 'Last-minute souvenir shopping'
    }
  ],
  // Original sample destinations
  'Bangkok': [
    {
      id: 'bkk-1',
      name: 'Grand Palace & Wat Phra Kaew',
      type: 'temple' as ActivityType,
      duration: 3,
      cost: 500,
      location: 'Phra Nakhon District',
      notes: 'Must-see royal palace complex. Dress modestly.',
      recommended: true
    },
    {
      id: 'bkk-2',
      name: 'Wat Arun (Temple of Dawn)',
      type: 'temple' as ActivityType,
      duration: 2,
      cost: 50,
      location: 'Bangkok Yai District',
      notes: 'Beautiful temple by the river. Great for sunset photos.',
      recommended: true
    },
    {
      id: 'bkk-3',
      name: 'Chatuchak Weekend Market',
      type: 'shopping' as ActivityType,
      duration: 4,
      cost: 1000,
      location: 'Chatuchak District',
      notes: 'Huge market with everything from clothes to food. Weekend only.',
      recommended: true
    },
    {
      id: 'bkk-4',
      name: 'Street Food Tour in Chinatown',
      type: 'food' as ActivityType,
      duration: 3,
      cost: 800,
      location: 'Chinatown (Yaowarat)',
      notes: 'Try dim sum, bird nest soup, and local delicacies.',
      recommended: true
    },
    {
      id: 'bkk-5',
      name: 'Khao San Road Night Market',
      type: 'nightlife' as ActivityType,
      duration: 3,
      cost: 600,
      location: 'Khao San Road',
      notes: 'Backpacker hub with bars, street food, and shopping.'
    },
    {
      id: 'bkk-6',
      name: 'Chao Phraya River Cruise',
      type: 'culture' as ActivityType,
      duration: 2,
      cost: 400,
      location: 'Chao Phraya River',
      notes: 'See Bangkok from the water. Evening cruises available.'
    },
    {
      id: 'bkk-7',
      name: 'Jim Thompson House',
      type: 'culture' as ActivityType,
      duration: 2,
      cost: 200,
      location: 'Pathum Wan District',
      notes: 'Traditional Thai architecture and silk museum.'
    },
    {
      id: 'bkk-8',
      name: 'Floating Market (Damnoen Saduak)',
      type: 'culture' as ActivityType,
      duration: 5,
      cost: 1200,
      location: 'Ratchaburi Province',
      notes: 'Day trip to traditional floating market. Start early.'
    }
  ],
  'Phuket': [
    {
      id: 'pkt-1',
      name: 'Patong Beach',
      type: 'beach' as ActivityType,
      duration: 4,
      cost: 0,
      location: 'Patong',
      notes: 'Popular beach with restaurants and water sports.',
      recommended: true
    },
    {
      id: 'pkt-2',
      name: 'Phi Phi Islands Day Trip',
      type: 'beach' as ActivityType,
      duration: 8,
      cost: 2500,
      location: 'Phi Phi Islands',
      notes: 'Snorkeling, Maya Bay, and beautiful beaches.',
      recommended: true
    },
    {
      id: 'pkt-3',
      name: 'Big Buddha Temple',
      type: 'temple' as ActivityType,
      duration: 2,
      cost: 0,
      location: 'Chalong',
      notes: '45-meter tall Buddha statue with panoramic views.'
    },
    {
      id: 'pkt-4',
      name: 'Old Phuket Town Walking Tour',
      type: 'culture' as ActivityType,
      duration: 3,
      cost: 300,
      location: 'Phuket Town',
      notes: 'Sino-Portuguese architecture and local cafes.',
      recommended: true
    },
    {
      id: 'pkt-5',
      name: 'Thai Cooking Class',
      type: 'food' as ActivityType,
      duration: 4,
      cost: 1500,
      location: 'Various locations',
      notes: 'Learn to cook authentic Thai dishes.',
      recommended: true
    },
    {
      id: 'pkt-6',
      name: 'Bangla Road Nightlife',
      type: 'nightlife' as ActivityType,
      duration: 4,
      cost: 1000,
      location: 'Patong',
      notes: 'Main nightlife strip with bars and clubs.'
    },
    {
      id: 'pkt-7',
      name: 'Elephant Sanctuary Visit',
      type: 'adventure' as ActivityType,
      duration: 6,
      cost: 3000,
      location: 'Various locations',
      notes: 'Ethical elephant interaction and feeding.'
    },
    {
      id: 'pkt-8',
      name: 'Sunset at Promthep Cape',
      type: 'culture' as ActivityType,
      duration: 2,
      cost: 0,
      location: 'Rawai',
      notes: 'Best sunset viewpoint in Phuket.'
    }
  ],
  'Chiang Mai': [
    {
      id: 'cm-1',
      name: 'Doi Suthep Temple',
      type: 'temple' as ActivityType,
      duration: 3,
      cost: 100,
      location: 'Doi Suthep Mountain',
      notes: 'Sacred temple with city views. 309 steps to climb.',
      recommended: true
    },
    {
      id: 'cm-2',
      name: 'Sunday Walking Street Market',
      type: 'shopping' as ActivityType,
      duration: 3,
      cost: 800,
      location: 'Rachadamnoen Road',
      notes: 'Local handicrafts, food, and live music. Sunday only.',
      recommended: true
    },
    {
      id: 'cm-3',
      name: 'Elephant Nature Park',
      type: 'adventure' as ActivityType,
      duration: 8,
      cost: 4000,
      location: 'Mae Taeng District',
      notes: 'Ethical elephant rescue and rehabilitation center.',
      recommended: true
    },
    {
      id: 'cm-4',
      name: 'Old City Temple Hopping',
      type: 'temple' as ActivityType,
      duration: 4,
      cost: 200,
      location: 'Chiang Mai Old City',
      notes: 'Visit Wat Chedi Luang, Wat Phra Singh, and more.'
    },
    {
      id: 'cm-5',
      name: 'Night Bazaar Shopping',
      type: 'shopping' as ActivityType,
      duration: 3,
      cost: 600,
      location: 'Chang Khlan Road',
      notes: 'Evening market with handicrafts and souvenirs.'
    },
    {
      id: 'cm-6',
      name: 'Doi Inthanon National Park',
      type: 'adventure' as ActivityType,
      duration: 8,
      cost: 2000,
      location: 'Doi Inthanon',
      notes: 'Highest peak in Thailand with waterfalls and trails.'
    },
    {
      id: 'cm-7',
      name: 'Traditional Thai Massage',
      type: 'culture' as ActivityType,
      duration: 2,
      cost: 500,
      location: 'Various locations',
      notes: 'Authentic Thai massage experience.'
    },
    {
      id: 'cm-8',
      name: 'Khantoke Dinner Show',
      type: 'food' as ActivityType,
      duration: 3,
      cost: 1200,
      location: 'Various venues',
      notes: 'Traditional northern Thai dinner with cultural show.'
    }
  ]
};

export const sampleTripPlan: TripPlan = {
  id: 'sample-trip-1',
  name: 'Amazing Thailand Adventure',
  currency: 'THB',
  totalBudget: 50000,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  destinations: [
    {
      id: 'dest-1',
      name: 'Bangkok',
      startDate: '2024-01-15',
      endDate: '2024-01-18',
      hotel: {
        name: 'Lebua at State Tower',
        address: '1055 Silom Road, Bang Rak, Bangkok',
        checkIn: '2024-01-15',
        checkOut: '2024-01-18',
        cost: 8000,
        rating: 5,
        notes: 'Luxury hotel with rooftop bar featured in The Hangover II'
      },
      activities: sampleActivities['Bangkok'],
      budget: 20000
    },
    {
      id: 'dest-2',
      name: 'Phuket',
      startDate: '2024-01-18',
      endDate: '2024-01-22',
      hotel: {
        name: 'Banyan Tree Phuket',
        address: '33 Moo 4, Srisoonthorn Road, Cherngtalay',
        checkIn: '2024-01-18',
        checkOut: '2024-01-22',
        cost: 12000,
        rating: 5,
        notes: 'Beachfront luxury resort with private villas'
      },
      activities: sampleActivities['Phuket'],
      budget: 18000
    },
    {
      id: 'dest-3',
      name: 'Chiang Mai',
      startDate: '2024-01-22',
      endDate: '2024-01-25',
      hotel: {
        name: 'Dhara Dhevi Chiang Mai',
        address: '51/4 Chiang Mai-Sankampaeng Road',
        checkIn: '2024-01-22',
        checkOut: '2024-01-25',
        cost: 9000,
        rating: 5,
        notes: 'Colonial-style luxury resort with beautiful gardens'
      },
      activities: sampleActivities['Chiang Mai'],
      budget: 12000
    }
  ]
};