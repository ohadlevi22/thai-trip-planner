import React, { useState } from 'react';
import { CloudUpload, CheckCircle, AlertCircle } from 'lucide-react';
import { useTrip, useTripActions } from '../context/TripContext';
import { saveTripToFirebase, generateTripId } from '../services/firebaseService';

const SaveToFirestore = () => {
  const { state } = useTrip();
  const { updateTrip } = useTripActions();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveToFirestore = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      // Generate a trip ID if we don't have one
      let tripId = state.tripId;
      if (!tripId) {
        tripId = generateTripId();
        // Update the trip with the new ID
        const updatedTrip = {
          ...state.trip,
          id: tripId,
          updatedAt: new Date().toISOString()
        };
        
        // Save to Firestore
        await saveTripToFirebase(tripId, updatedTrip);
        
        // Update local state
        updateTrip({ id: tripId });
        
        // Force a page reload to ensure the trip ID is set everywhere
        window.location.reload();
      } else {
        // Just save the existing trip
        await saveTripToFirebase(tripId, state.trip);
      }
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      console.error('Failed to save to Firestore:', err);
      setError(err.message || 'Failed to save to Firestore');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col space-y-2">
      <button
        onClick={saveToFirestore}
        disabled={saving}
        className={`
          px-4 py-2 rounded-lg font-medium transition-all
          flex items-center justify-center space-x-2
          ${saved 
            ? 'bg-green-600 text-white' 
            : 'bg-thai-blue text-white hover:bg-thai-blue/90'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {saving ? (
          <>
            <CloudUpload className="h-4 w-4 animate-pulse" />
            <span>Saving to Cloud...</span>
          </>
        ) : saved ? (
          <>
            <CheckCircle className="h-4 w-4" />
            <span>Saved to Firestore!</span>
          </>
        ) : (
          <>
            <CloudUpload className="h-4 w-4" />
            <span>Save to Firestore</span>
          </>
        )}
      </button>
      
      {error && (
        <div className="flex items-center space-x-2 text-red-600 text-sm">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
      
      {state.tripId && (
        <div className="text-xs text-gray-500">
          Trip ID: <code className="px-1 py-0.5 bg-gray-100 rounded">{state.tripId}</code>
        </div>
      )}
    </div>
  );
};

export default SaveToFirestore;