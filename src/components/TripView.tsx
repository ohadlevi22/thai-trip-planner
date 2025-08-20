import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, Eye, Edit } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import Dashboard from './Dashboard';

const TripView: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, loadSharedTrip } = useTrip();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = searchParams.get('edit') === 'true';

  useEffect(() => {
    const loadTrip = async () => {
      if (!tripId) {
        setError('Invalid trip ID');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Load the shared trip (read-only by default unless edit=true)
        await loadSharedTrip(tripId, !isEditMode);
        
      } catch (err) {
        console.error('Failed to load shared trip:', err);
        setError('Failed to load trip. The trip may not exist or you may not have permission to view it.');
      } finally {
        setLoading(false);
      }
    };

    loadTrip();
  }, [tripId, isEditMode, loadSharedTrip]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-thai-red" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading trip...</h2>
          <p className="text-gray-600">Please wait while we fetch your Thai adventure</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Trip Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-thai-red text-white px-6 py-3 rounded-lg hover:bg-thai-sunset transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with trip mode indicator */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back to Home
              </button>
              <div className="border-l border-gray-300 pl-3">
                {state.isReadOnly ? (
                  <div className="flex items-center text-blue-600">
                    <Eye className="h-4 w-4 mr-2" />
                    <span className="font-medium">Viewing Shared Trip</span>
                  </div>
                ) : (
                  <div className="flex items-center text-green-600">
                    <Edit className="h-4 w-4 mr-2" />
                    <span className="font-medium">Collaborative Editing</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-sm text-gray-500">
              Trip ID: <code className="bg-gray-100 px-2 py-1 rounded">{tripId}</code>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Dashboard />
      </div>
    </div>
  );
};

export default TripView;