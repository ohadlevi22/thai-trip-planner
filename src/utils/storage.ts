import { TripPlan } from '../types';
import { realTripData } from '../data/realTripData';

const STORAGE_KEY = 'thai-trip-planner';

export const saveTrip = (trip: TripPlan): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
  } catch (error) {
    console.error('Failed to save trip to localStorage:', error);
  }
};

export const loadTrip = (): TripPlan => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load trip from localStorage:', error);
  }
  // Return real trip data if no stored data or error
  return realTripData;
};

export const clearTrip = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear trip from localStorage:', error);
  }
};

export const exportTrip = (trip: TripPlan): void => {
  const dataStr = JSON.stringify(trip, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${trip.name.replace(/\s+/g, '-').toLowerCase()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importTrip = (file: File): Promise<TripPlan> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const trip = JSON.parse(e.target?.result as string);
        resolve(trip);
      } catch (error) {
        reject(new Error('Invalid trip file format'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};