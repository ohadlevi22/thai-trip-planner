import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  onSnapshot, 
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { signInAnonymously, User } from 'firebase/auth';
import { db, auth } from '../config/firebase';
import { TripPlan } from '../types';

// Collection and document references
export const TRIPS_COLLECTION = 'trips';

// Generate a unique trip ID
export const generateTripId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Anonymous authentication
export const signInAnonymous = async (): Promise<User> => {
  const result = await signInAnonymously(auth);
  return result.user;
};

// Save trip to Firestore
export const saveTripToFirebase = async (tripId: string, trip: TripPlan): Promise<void> => {
  try {
    const tripRef = doc(db, TRIPS_COLLECTION, tripId);
    
    // Convert dates to Firestore timestamps for better querying
    const tripData = {
      ...trip,
      id: tripId,
      createdAt: trip.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(tripRef, tripData, { merge: true });
  } catch (error) {
    console.error('Error saving trip to Firebase:', error);
    throw error;
  }
};

// Load trip from Firestore
export const loadTripFromFirebase = async (tripId: string): Promise<TripPlan | null> => {
  try {
    const tripRef = doc(db, TRIPS_COLLECTION, tripId);
    const tripSnap = await getDoc(tripRef);
    
    if (tripSnap.exists()) {
      const data = tripSnap.data();
      
      // Convert Firestore timestamps back to ISO strings
      return {
        ...data,
        createdAt: data.createdAt instanceof Timestamp 
          ? data.createdAt.toDate().toISOString() 
          : data.createdAt,
        updatedAt: data.updatedAt instanceof Timestamp 
          ? data.updatedAt.toDate().toISOString() 
          : data.updatedAt,
      } as TripPlan;
    }
    
    return null;
  } catch (error) {
    console.error('Error loading trip from Firebase:', error);
    throw error;
  }
};

// Update trip in Firestore
export const updateTripInFirebase = async (tripId: string, updates: Partial<TripPlan>): Promise<void> => {
  try {
    const tripRef = doc(db, TRIPS_COLLECTION, tripId);
    
    const updateData = {
      ...updates,
      updatedAt: serverTimestamp(),
    };

    await updateDoc(tripRef, updateData);
  } catch (error) {
    console.error('Error updating trip in Firebase:', error);
    throw error;
  }
};

// Listen to real-time updates for a trip
export const subscribeToTrip = (
  tripId: string, 
  callback: (trip: TripPlan | null) => void
): (() => void) => {
  const tripRef = doc(db, TRIPS_COLLECTION, tripId);
  
  return onSnapshot(
    tripRef,
    (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        const trip: TripPlan = {
          ...data,
          createdAt: data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate().toISOString() 
            : data.createdAt,
          updatedAt: data.updatedAt instanceof Timestamp 
            ? data.updatedAt.toDate().toISOString() 
            : data.updatedAt,
        } as TripPlan;
        callback(trip);
      } else {
        callback(null);
      }
    },
    (error) => {
      console.error('Error subscribing to trip updates:', error);
      callback(null);
    }
  );
};

// Check if a trip exists
export const tripExists = async (tripId: string): Promise<boolean> => {
  try {
    const tripRef = doc(db, TRIPS_COLLECTION, tripId);
    const tripSnap = await getDoc(tripRef);
    return tripSnap.exists();
  } catch (error) {
    console.error('Error checking if trip exists:', error);
    return false;
  }
};

// Clone a trip with a new ID (for creating editable copies)
export const cloneTripWithNewId = async (sourceTrip: TripPlan): Promise<string> => {
  const newTripId = generateTripId();
  const clonedTrip: TripPlan = {
    ...sourceTrip,
    id: newTripId,
    name: `${sourceTrip.name} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  await saveTripToFirebase(newTripId, clonedTrip);
  return newTripId;
};

// Share URLs
export const generateShareUrl = (tripId: string, mode: 'view' | 'edit' = 'view'): string => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/trip/${tripId}${mode === 'edit' ? '?edit=true' : ''}`;
};

// Extract trip ID from URL
export const extractTripIdFromUrl = (pathname: string): string | null => {
  const match = pathname.match(/\/trip\/([^/]+)/);
  return match ? match[1] : null;
};