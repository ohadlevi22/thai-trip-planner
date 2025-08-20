export interface Destination {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  hotel: Hotel;
  activities: Activity[];
  budget?: number;
}

export interface Hotel {
  name: string;
  address: string;
  checkIn: string;
  checkOut: string;
  cost?: number;
  rating?: number;
  notes?: string;
}

export interface Activity {
  id: string;
  name: string;
  type: ActivityType;
  duration: number; // in hours
  cost?: number;
  location: string;
  notes?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  completed?: boolean;
  rating?: number;
  recommended?: boolean;
}

export type ActivityType = 
  | 'temple'
  | 'food'
  | 'shopping'
  | 'beach'
  | 'culture'
  | 'adventure'
  | 'nightlife'
  | 'transport'
  | 'accommodation'
  | 'other';

export interface TripPlan {
  id: string;
  name: string;
  destinations: Destination[];
  totalBudget?: number;
  currency: 'THB' | 'USD' | 'EUR';
  createdAt: string;
  updatedAt: string;
  isPublic?: boolean;
  sharedBy?: string;
  collaborators?: string[];
}

export interface DayItinerary {
  date: string;
  destination: string;
  activities: Activity[];
  totalCost: number;
  notes?: string;
}

// AI Assistant Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  recommendations?: ActivityRecommendation[];
}

export interface ActivityRecommendation {
  id: string;
  name: string;
  type: ActivityType;
  location: string;
  duration: number;
  cost?: number;
  description: string;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'any';
  weatherSuitable?: 'sunny' | 'rainy' | 'any';
  budgetRange?: 'low' | 'medium' | 'high';
  culturalSignificance?: boolean;
  isHiddenGem?: boolean;
}

export interface AIContext {
  trip: TripPlan;
  currentDestination?: Destination;
  currentDate?: string;
  weatherCondition?: 'sunny' | 'rainy' | 'cloudy';
  userPreferences?: {
    budgetRange: 'low' | 'medium' | 'high';
    activityTypes: ActivityType[];
    culturalInterest: boolean;
    adventureLevel: 'low' | 'medium' | 'high';
  };
}

export interface QuickAction {
  id: string;
  label: string;
  prompt: string;
  icon: string;
}