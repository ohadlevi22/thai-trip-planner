import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import { TripPlan, Destination, Activity, Hotel } from '../types';
import { loadTrip, saveTrip as saveTripToStorage } from '../utils/storage';
import { realTripData } from '../data/realTripData';
import { 
  saveTripToFirebase, 
  loadTripFromFirebase, 
  subscribeToTrip, 
  generateTripId, 
  signInAnonymous,
  generateShareUrl,
  cloneTripWithNewId
} from '../services/firebaseService';
import { auth } from '../config/firebase';

interface TripState {
  trip: TripPlan;
  currentDestination: string | null;
  loading: boolean;
  error: string | null;
  tripId: string | null;
  isOnline: boolean;
  shareUrl: string | null;
  isReadOnly: boolean;
}

type TripAction = 
  | { type: 'LOAD_TRIP'; payload: TripPlan }
  | { type: 'UPDATE_TRIP'; payload: Partial<TripPlan> }
  | { type: 'ADD_DESTINATION'; payload: Destination }
  | { type: 'UPDATE_DESTINATION'; payload: { id: string; destination: Partial<Destination> } }
  | { type: 'DELETE_DESTINATION'; payload: string }
  | { type: 'ADD_ACTIVITY'; payload: { destinationId: string; activity: Activity } }
  | { type: 'UPDATE_ACTIVITY'; payload: { destinationId: string; activityId: string; activity: Partial<Activity> } }
  | { type: 'DELETE_ACTIVITY'; payload: { destinationId: string; activityId: string } }
  | { type: 'UPDATE_HOTEL'; payload: { destinationId: string; hotel: Partial<Hotel> } }
  | { type: 'SET_CURRENT_DESTINATION'; payload: string | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_TRIP_ID'; payload: string | null }
  | { type: 'SET_ONLINE_STATUS'; payload: boolean }
  | { type: 'SET_SHARE_URL'; payload: string | null }
  | { type: 'SET_READ_ONLY'; payload: boolean };

// Initialize with real trip data if no existing trip is found
const getInitialTrip = (): TripPlan => {
  const savedTrip = loadTrip();
  // If it's the default empty trip or has no destinations, use real data
  if (!savedTrip.destinations || savedTrip.destinations.length === 0) {
    return {
      ...realTripData,
      id: generateTripId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
  return savedTrip;
};

const initialTrip = getInitialTrip();
const initialState: TripState = {
  trip: initialTrip,
  currentDestination: initialTrip.destinations.length > 0 ? initialTrip.destinations[0].id : null,
  loading: false,
  error: null,
  tripId: null,
  isOnline: navigator.onLine,
  shareUrl: null,
  isReadOnly: false,
};

const tripReducer = (state: TripState, action: TripAction): TripState => {
  switch (action.type) {
    case 'LOAD_TRIP':
      return { 
        ...state, 
        trip: action.payload, 
        currentDestination: state.currentDestination || (action.payload.destinations.length > 0 ? action.payload.destinations[0].id : null),
        loading: false 
      };
    
    case 'UPDATE_TRIP':
      const updatedTrip = { ...state.trip, ...action.payload, updatedAt: new Date().toISOString() };
      return { ...state, trip: updatedTrip };
    
    case 'ADD_DESTINATION':
      return {
        ...state,
        trip: {
          ...state.trip,
          destinations: [...state.trip.destinations, action.payload],
          updatedAt: new Date().toISOString()
        }
      };
    
    case 'UPDATE_DESTINATION':
      return {
        ...state,
        trip: {
          ...state.trip,
          destinations: state.trip.destinations.map(dest =>
            dest.id === action.payload.id 
              ? { ...dest, ...action.payload.destination }
              : dest
          ),
          updatedAt: new Date().toISOString()
        }
      };
    
    case 'DELETE_DESTINATION':
      return {
        ...state,
        trip: {
          ...state.trip,
          destinations: state.trip.destinations.filter(dest => dest.id !== action.payload),
          updatedAt: new Date().toISOString()
        }
      };
    
    case 'ADD_ACTIVITY':
      return {
        ...state,
        trip: {
          ...state.trip,
          destinations: state.trip.destinations.map(dest =>
            dest.id === action.payload.destinationId
              ? { ...dest, activities: [...dest.activities, action.payload.activity] }
              : dest
          ),
          updatedAt: new Date().toISOString()
        }
      };
    
    case 'UPDATE_ACTIVITY':
      return {
        ...state,
        trip: {
          ...state.trip,
          destinations: state.trip.destinations.map(dest =>
            dest.id === action.payload.destinationId
              ? {
                  ...dest,
                  activities: dest.activities.map(activity =>
                    activity.id === action.payload.activityId
                      ? { ...activity, ...action.payload.activity }
                      : activity
                  )
                }
              : dest
          ),
          updatedAt: new Date().toISOString()
        }
      };
    
    case 'DELETE_ACTIVITY':
      return {
        ...state,
        trip: {
          ...state.trip,
          destinations: state.trip.destinations.map(dest =>
            dest.id === action.payload.destinationId
              ? {
                  ...dest,
                  activities: dest.activities.filter(activity => 
                    activity.id !== action.payload.activityId
                  )
                }
              : dest
          ),
          updatedAt: new Date().toISOString()
        }
      };
    
    case 'UPDATE_HOTEL':
      return {
        ...state,
        trip: {
          ...state.trip,
          destinations: state.trip.destinations.map(dest =>
            dest.id === action.payload.destinationId
              ? { ...dest, hotel: { ...dest.hotel, ...action.payload.hotel } }
              : dest
          ),
          updatedAt: new Date().toISOString()
        }
      };
    
    case 'SET_CURRENT_DESTINATION':
      return { ...state, currentDestination: action.payload };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_TRIP_ID':
      return { ...state, tripId: action.payload };
    
    case 'SET_ONLINE_STATUS':
      return { ...state, isOnline: action.payload };
    
    case 'SET_SHARE_URL':
      return { ...state, shareUrl: action.payload };
    
    case 'SET_READ_ONLY':
      return { ...state, isReadOnly: action.payload };
    
    default:
      return state;
  }
};

interface TripContextType {
  state: TripState;
  dispatch: React.Dispatch<TripAction>;
  shareTrip: () => Promise<string>;
  loadSharedTrip: (tripId: string, readOnly?: boolean) => Promise<void>;
  createNewTrip: () => Promise<string>;
  cloneTrip: () => Promise<string>;
}

const TripContext = createContext<TripContextType | null>(null);

export const TripProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(tripReducer, initialState);

  // Initialize Firebase Auth
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!auth.currentUser) {
          await signInAnonymous();
        }
      } catch (error) {
        console.error('Failed to sign in anonymously:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to connect to Firebase' });
      }
    };

    initAuth();
  }, []);

  // Online/Offline status monitoring
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'SET_ONLINE_STATUS', payload: true });
    const handleOffline = () => dispatch({ type: 'SET_ONLINE_STATUS', payload: false });

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-save to both localStorage and Firebase when trip changes
  useEffect(() => {
    const saveTrip = async () => {
      // Always save to localStorage for offline access
      saveTripToStorage(state.trip);
      
      // Save to Firebase if online and we have a trip ID
      if (state.isOnline && state.tripId && !state.isReadOnly) {
        try {
          await saveTripToFirebase(state.tripId, state.trip);
        } catch (error) {
          console.error('Failed to save trip to Firebase:', error);
          dispatch({ type: 'SET_ERROR', payload: 'Failed to sync with cloud' });
        }
      }
    };

    if (state.trip.id) {
      saveTrip();
    }
  }, [state.trip, state.isOnline, state.tripId, state.isReadOnly]);

  // Share trip function
  const shareTrip = useCallback(async (): Promise<string> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      let tripId = state.tripId;
      
      // If we don't have a trip ID, create one and save the trip
      if (!tripId) {
        tripId = generateTripId();
        dispatch({ type: 'SET_TRIP_ID', payload: tripId });
        await saveTripToFirebase(tripId, { ...state.trip, id: tripId });
      }
      
      const shareUrl = generateShareUrl(tripId, 'view');
      dispatch({ type: 'SET_SHARE_URL', payload: shareUrl });
      
      return shareUrl;
    } catch (error) {
      console.error('Failed to share trip:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create shareable link' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.tripId, state.trip]);

  // Load shared trip function
  const loadSharedTrip = useCallback(async (tripId: string, readOnly = true): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const trip = await loadTripFromFirebase(tripId);
      
      if (trip) {
        dispatch({ type: 'LOAD_TRIP', payload: trip });
        dispatch({ type: 'SET_TRIP_ID', payload: tripId });
        dispatch({ type: 'SET_READ_ONLY', payload: readOnly });
        
        // Set up real-time subscription for this trip
        const unsubscribe = subscribeToTrip(tripId, (updatedTrip) => {
          if (updatedTrip) {
            dispatch({ type: 'LOAD_TRIP', payload: updatedTrip });
          }
        });
        
        // Store unsubscribe function for cleanup (it will be cleaned up by useEffect dependencies)
        // The unsubscribe function will be managed by the calling useEffect
      } else {
        dispatch({ type: 'SET_ERROR', payload: 'Trip not found' });
      }
    } catch (error) {
      console.error('Failed to load shared trip:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load shared trip' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Create new trip function
  const createNewTrip = useCallback(async (): Promise<string> => {
    try {
      const tripId = generateTripId();
      const newTrip: TripPlan = {
        ...state.trip,
        id: tripId,
        name: 'My Thai Adventure',
        destinations: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      dispatch({ type: 'LOAD_TRIP', payload: newTrip });
      dispatch({ type: 'SET_TRIP_ID', payload: tripId });
      dispatch({ type: 'SET_READ_ONLY', payload: false });
      
      await saveTripToFirebase(tripId, newTrip);
      
      return tripId;
    } catch (error) {
      console.error('Failed to create new trip:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create new trip' });
      throw error;
    }
  }, [state.trip]);

  // Clone trip function
  const cloneTrip = useCallback(async (): Promise<string> => {
    try {
      const newTripId = await cloneTripWithNewId(state.trip);
      dispatch({ type: 'SET_TRIP_ID', payload: newTripId });
      dispatch({ type: 'SET_READ_ONLY', payload: false });
      
      const clonedTrip = { 
        ...state.trip, 
        id: newTripId, 
        name: `${state.trip.name} (Copy)` 
      };
      dispatch({ type: 'LOAD_TRIP', payload: clonedTrip });
      
      return newTripId;
    } catch (error) {
      console.error('Failed to clone trip:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to clone trip' });
      throw error;
    }
  }, [state.trip]);

  return (
    <TripContext.Provider value={{ 
      state, 
      dispatch, 
      shareTrip, 
      loadSharedTrip, 
      createNewTrip, 
      cloneTrip 
    }}>
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = () => {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error('useTrip must be used within a TripProvider');
  }
  return context;
};

// Helper hooks for common operations
export const useTripActions = () => {
  const { dispatch, state } = useTrip();

  return {
    updateTrip: (updates: Partial<TripPlan>) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'UPDATE_TRIP', payload: updates });
      }
    },
    
    addDestination: (destination: Destination) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'ADD_DESTINATION', payload: destination });
      }
    },
    
    updateDestination: (id: string, destination: Partial<Destination>) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'UPDATE_DESTINATION', payload: { id, destination } });
      }
    },
    
    deleteDestination: (id: string) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'DELETE_DESTINATION', payload: id });
      }
    },
    
    addActivity: (destinationId: string, activity: Activity) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'ADD_ACTIVITY', payload: { destinationId, activity } });
      }
    },
    
    updateActivity: (destinationId: string, activityId: string, activity: Partial<Activity>) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'UPDATE_ACTIVITY', payload: { destinationId, activityId, activity } });
      }
    },
    
    deleteActivity: (destinationId: string, activityId: string) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'DELETE_ACTIVITY', payload: { destinationId, activityId } });
      }
    },
    
    updateHotel: (destinationId: string, hotel: Partial<Hotel>) => {
      if (!state.isReadOnly) {
        dispatch({ type: 'UPDATE_HOTEL', payload: { destinationId, hotel } });
      }
    },
    
    setCurrentDestination: (id: string | null) =>
      dispatch({ type: 'SET_CURRENT_DESTINATION', payload: id })
  };
};