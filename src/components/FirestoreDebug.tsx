import React, { useState, useEffect } from 'react';
import { Database, CheckCircle, XCircle, RefreshCw, Cloud, Eye } from 'lucide-react';
import { db } from '../config/firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { useTrip } from '../context/TripContext';

const FirestoreDebug = () => {
  const { state } = useTrip();
  const [firestoreData, setFirestoreData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allTrips, setAllTrips] = useState<any[]>([]);

  const checkFirestore = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Check current trip if we have a tripId
      if (state.tripId) {
        const tripDoc = await getDoc(doc(db, 'trips', state.tripId));
        if (tripDoc.exists()) {
          setFirestoreData({
            id: tripDoc.id,
            ...tripDoc.data(),
            lastChecked: new Date().toISOString()
          });
        } else {
          setError('No trip found with ID: ' + state.tripId);
        }
      }

      // Get all trips from Firestore
      const tripsSnapshot = await getDocs(collection(db, 'trips'));
      const trips: any[] = [];
      tripsSnapshot.forEach((doc) => {
        trips.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setAllTrips(trips);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.tripId) {
      checkFirestore();
    }
  }, [state.tripId]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Database className="h-6 w-6 text-thai-blue" />
            <h2 className="text-2xl font-bold text-gray-900">Firestore Data Verification</h2>
          </div>
          <button
            onClick={checkFirestore}
            disabled={loading}
            className="bg-thai-blue text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-thai-blue/90 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>Refresh</span>
          </button>
        </div>

        {/* Current Trip Status */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-lg mb-2 flex items-center">
            <Cloud className="h-5 w-5 mr-2 text-thai-emerald" />
            Current Trip Status
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Trip ID:</span>
              <code className="ml-2 px-2 py-1 bg-white rounded text-xs">
                {state.tripId || 'Not set'}
              </code>
            </div>
            <div>
              <span className="text-gray-600">Online Status:</span>
              <span className={`ml-2 ${state.isOnline ? 'text-green-600' : 'text-red-600'}`}>
                {state.isOnline ? '🟢 Connected' : '🔴 Offline'}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Local Trip Name:</span>
              <span className="ml-2 font-medium">{state.trip.name}</span>
            </div>
            <div>
              <span className="text-gray-600">Destinations Count:</span>
              <span className="ml-2 font-medium">{state.trip.destinations.length}</span>
            </div>
          </div>
        </div>

        {/* Firestore Data */}
        {firestoreData && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-semibold text-lg mb-2 flex items-center text-green-800">
              <CheckCircle className="h-5 w-5 mr-2" />
              Data Successfully Stored in Firestore!
            </h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-600">Trip Name:</span>
                <span className="ml-2 font-medium">{firestoreData.name}</span>
              </div>
              <div>
                <span className="text-gray-600">Destinations:</span>
                <div className="ml-2 mt-1">
                  {firestoreData.destinations?.map((dest: any, idx: number) => (
                    <div key={idx} className="py-1 border-b last:border-0">
                      <span className="font-medium">{dest.name}</span>
                      <span className="text-gray-500 ml-2">
                        ({formatDate(dest.startDate)} - {formatDate(dest.endDate)})
                      </span>
                      <span className="text-thai-blue ml-2">
                        {dest.hotel?.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Last Updated:</span>
                <span className="ml-2">{formatDate(firestoreData.updatedAt)}</span>
              </div>
              <div>
                <span className="text-gray-600">Created:</span>
                <span className="ml-2">{formatDate(firestoreData.createdAt)}</span>
              </div>
            </div>
          </div>
        )}

        {/* All Trips in Firestore */}
        {allTrips.length > 0 && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-lg mb-2 flex items-center text-blue-800">
              <Eye className="h-5 w-5 mr-2" />
              All Trips in Your Firestore ({allTrips.length})
            </h3>
            <div className="space-y-2 text-sm max-h-60 overflow-y-auto">
              {allTrips.map((trip, idx) => (
                <div key={idx} className="p-2 bg-white rounded border">
                  <div className="flex justify-between">
                    <span className="font-medium">{trip.name}</span>
                    <code className="text-xs px-2 py-1 bg-gray-100 rounded">{trip.id}</code>
                  </div>
                  <div className="text-gray-500 text-xs mt-1">
                    {trip.destinations?.length || 0} destinations • 
                    Updated: {formatDate(trip.updatedAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <h3 className="font-semibold text-lg mb-2 flex items-center text-red-800">
              <XCircle className="h-5 w-5 mr-2" />
              Error
            </h3>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-semibold text-lg mb-2 text-yellow-800">
            📱 How to Verify in Firebase Console:
          </h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
            <li>Go to <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="text-thai-blue underline">Firebase Console</a></li>
            <li>Select your project: <strong>thailand2025-1cdf2</strong></li>
            <li>Click on <strong>Firestore Database</strong> in the left menu</li>
            <li>Look for the <strong>trips</strong> collection</li>
            <li>Find document with ID: <code className="px-2 py-1 bg-gray-100 rounded text-xs">{state.tripId || 'Check after saving'}</code></li>
            <li>You should see all your destinations, hotels, and activities there!</li>
          </ol>
        </div>

        {/* Quick Stats */}
        {firestoreData && (
          <div className="mt-6 grid grid-cols-4 gap-4">
            <div className="bg-gray-100 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-thai-red">
                {firestoreData.destinations?.length || 0}
              </div>
              <div className="text-xs text-gray-600">Destinations</div>
            </div>
            <div className="bg-gray-100 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-thai-blue">
                {firestoreData.destinations?.reduce((acc: number, d: any) => 
                  acc + (d.activities?.length || 0), 0) || 0}
              </div>
              <div className="text-xs text-gray-600">Activities</div>
            </div>
            <div className="bg-gray-100 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-thai-emerald">
                ✓
              </div>
              <div className="text-xs text-gray-600">Synced</div>
            </div>
            <div className="bg-gray-100 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-thai-sunset">
                {firestoreData.currency || 'THB'}
              </div>
              <div className="text-xs text-gray-600">Currency</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FirestoreDebug;