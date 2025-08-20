import { TripPlan, Activity, ActivityType } from '../types';

// Your actual Thailand trip data - September/October 2025
export const realTripData: TripPlan = {
  id: 'thailand-beach-2025',
  name: 'Thailand Beach Paradise - Sept/Oct 2025',
  currency: 'THB',
  totalBudget: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  destinations: [
    {
      id: 'phuket-kata-2025',
      name: 'Phuket - Kata Beach',
      startDate: '2025-09-23',
      endDate: '2025-09-29',
      hotel: {
        name: 'Katathani Phuket Beach Resort',
        address: '14 Kata Noi Road, Kata Beach, Phuket 83100',
        checkIn: '2025-09-23',
        checkOut: '2025-09-29',
        rating: 5,
        cost: 0,
        notes: '6 nights beachfront stay at beautiful Kata Beach'
      },
      activities: [],
      budget: 0
    },
    {
      id: 'krabi-ao-nang-2025',
      name: 'Krabi - Ao Nang',
      startDate: '2025-09-29',
      endDate: '2025-10-04',
      hotel: {
        name: 'Centara Ao Nang Beach Resort & Spa Krabi',
        address: '396/2-4 Moo 2, Ao Nang Beach, Krabi 81180',
        checkIn: '2025-09-29',
        checkOut: '2025-10-04',
        rating: 5,
        cost: 0,
        notes: '5 nights at popular Ao Nang Beach'
      },
      activities: [],
      budget: 0
    },
    {
      id: 'khao-lak-2025',
      name: 'Khao Lak',
      startDate: '2025-10-04',
      endDate: '2025-10-08',
      hotel: {
        name: 'JW Marriott Khao Lak Resort & Spa',
        address: '41/12 Moo 3, Khuk Khak, Takuapa, Phang Nga 82220',
        checkIn: '2025-10-04',
        checkOut: '2025-10-08',
        rating: 5,
        cost: 0,
        notes: '4 nights at luxury beach resort'
      },
      activities: [],
      budget: 0
    },
    {
      id: 'koh-yao-yai-2025',
      name: 'Koh Yao Yai',
      startDate: '2025-10-08',
      endDate: '2025-10-11',
      hotel: {
        name: 'Anantara Koh Yao Yai Resort & Villas',
        address: '88 Moo 3, Koh Yao Yai, Phang Nga 82160',
        checkIn: '2025-10-08',
        checkOut: '2025-10-11',
        rating: 5,
        cost: 0,
        notes: '3 nights on a secluded island paradise'
      },
      activities: [],
      budget: 0
    },
    {
      id: 'phuket-mai-khao-2025',
      name: 'Phuket - Mai Khao Beach',
      startDate: '2025-10-11',
      endDate: '2025-10-13',
      hotel: {
        name: 'Anantara Vacation Club Mai Khao Phuket',
        address: '888 Moo 3, Mai Khao, Thalang, Phuket 83110',
        checkIn: '2025-10-11',
        checkOut: '2025-10-13',
        rating: 5,
        cost: 0,
        notes: '2 nights near airport for convenient departure'
      },
      activities: [],
      budget: 0
    }
  ]
};

// Suggested activities for each destination
export const suggestedActivities: Record<string, Activity[]> = {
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
      name: 'Ao Nang Night Market',
      type: 'food' as ActivityType,
      duration: 2,
      cost: 500,
      location: 'Ao Nang Beach Road',
      notes: 'Local food, souvenirs, beachside dining',
      recommended: false
    },
    {
      id: 'krabi-5',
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
      name: 'Khao Lak Beach Walk',
      type: 'beach' as ActivityType,
      duration: 2,
      cost: 0,
      location: 'Khao Lak Beach',
      notes: 'Long stretch of quiet beach, perfect for peaceful walks',
      recommended: false
    },
    {
      id: 'khao-3',
      name: 'Takuapa Old Town Market',
      type: 'shopping' as ActivityType,
      duration: 2,
      cost: 300,
      location: 'Takuapa',
      notes: 'Sunday market with local products and street food',
      recommended: false
    },
    {
      id: 'khao-4',
      name: 'Khao Sok National Park',
      type: 'adventure' as ActivityType,
      duration: 8,
      cost: 3000,
      location: 'Khao Sok',
      notes: 'Jungle trekking, lake tour, wildlife spotting',
      recommended: true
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
    },
    {
      id: 'yao-4',
      name: 'Loh Paret Beach Sunset',
      type: 'beach' as ActivityType,
      duration: 2,
      cost: 0,
      location: 'Loh Paret Beach',
      notes: 'Quiet beach with spectacular sunsets',
      recommended: false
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
      notes: 'Longest beach in Phuket, very peaceful',
      recommended: false
    },
    {
      id: 'mai-2',
      name: 'Turtle Village Shopping',
      type: 'shopping' as ActivityType,
      duration: 2,
      cost: 1000,
      location: 'Turtle Village',
      notes: 'Last-minute souvenir shopping',
      recommended: false
    },
    {
      id: 'mai-3',
      name: 'Splash Jungle Water Park',
      type: 'adventure' as ActivityType,
      duration: 4,
      cost: 1500,
      location: 'Mai Khao',
      notes: 'Fun water park if you want some excitement',
      recommended: false
    },
    {
      id: 'mai-4',
      name: 'Spa Day at Resort',
      type: 'other' as ActivityType,
      duration: 3,
      cost: 3000,
      location: 'Anantara Spa',
      notes: 'Relaxing spa treatment before flight home',
      recommended: true
    }
  ]
};