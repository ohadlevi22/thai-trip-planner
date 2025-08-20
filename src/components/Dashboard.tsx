import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  DollarSign,
  Activity,
  Eye,
  Users,
  Wifi,
  WifiOff,
  Download
} from 'lucide-react';
import { useTrip, useTripActions } from '../context/TripContext';
import { realTripData } from '../data/realTripData';
import { format, differenceInDays } from 'date-fns';
import ShareTrip from './ShareTrip';
import SaveToFirestore from './SaveToFirestore';

const Dashboard = () => {
  const { state } = useTrip();
  const { trip } = state;
  const { updateTrip } = useTripActions();

  const loadRealTrip = () => {
    if (window.confirm('Load your real Thailand trip (Sept 23 - Oct 13, 2025)? This will replace current data.')) {
      // Clear localStorage first
      localStorage.removeItem('thai-trip-planner');
      // Update with real trip data
      updateTrip(realTripData);
      window.location.reload();
    }
  };

  // Calculate trip statistics
  const totalDays = trip.destinations.reduce((acc, dest) => {
    const days = differenceInDays(new Date(dest.endDate), new Date(dest.startDate));
    return acc + days;
  }, 0);

  const totalActivities = trip.destinations.reduce((acc, dest) => 
    acc + dest.activities.length, 0
  );

  const completedActivities = trip.destinations.reduce((acc, dest) => 
    acc + dest.activities.filter(activity => activity.completed).length, 0
  );

  const totalCost = trip.destinations.reduce((acc, dest) => {
    const hotelCost = dest.hotel.cost || 0;
    const activitiesCost = dest.activities.reduce((sum, activity) => 
      sum + (activity.cost || 0), 0
    );
    return acc + hotelCost + activitiesCost;
  }, 0);

  const stats = [
    {
      name: 'Destinations',
      value: trip.destinations.length,
      icon: MapPin,
      color: 'bg-thai-red',
      link: '/destinations'
    },
    {
      name: 'Trip Duration',
      value: `${totalDays} days`,
      icon: Calendar,
      color: 'bg-thai-blue',
      link: '/itinerary'
    },
    {
      name: 'Total Budget',
      value: `${totalCost.toLocaleString()} ${trip.currency}`,
      icon: DollarSign,
      color: 'bg-thai-emerald',
      link: '/budget'
    },
    {
      name: 'Activities',
      value: `${completedActivities}/${totalActivities}`,
      icon: Activity,
      color: 'bg-thai-sunset',
      link: '/activities'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{trip.name}</h1>
            <p className="mt-2 text-gray-600">
              Plan your amazing journey through Thailand
            </p>
            <div className="flex items-center mt-2 space-x-4">
              {state.tripId && (
                <div className="flex items-center text-sm text-gray-500">
                  <span className="font-medium">Trip ID:</span>
                  <code className="ml-1 px-2 py-1 bg-gray-100 rounded text-xs">{state.tripId}</code>
                </div>
              )}
              <div className="flex items-center text-sm">
                {state.isOnline ? (
                  <><Wifi className="h-4 w-4 mr-1 text-green-600" /> <span className="text-green-600">Online</span></>
                ) : (
                  <><WifiOff className="h-4 w-4 mr-1 text-red-600" /> <span className="text-red-600">Offline</span></>
                )}
              </div>
              {state.isReadOnly && (
                <div className="flex items-center text-sm">
                  <Eye className="h-4 w-4 mr-1 text-blue-600" />
                  <span className="text-blue-600">View Only</span>
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center space-x-3 mb-2">
              <button
                onClick={loadRealTrip}
                className="bg-thai-emerald text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-thai-emerald/90 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Load Real Trip</span>
              </button>
              <SaveToFirestore />
              <ShareTrip />
            </div>
            <p className="text-sm text-gray-500">
              Last updated: {format(new Date(trip.updatedAt), 'MMM dd, yyyy')}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const IconComponent = stat.icon;
          return (
            <Link
              key={stat.name}
              to={stat.link}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center">
                <div className={`${stat.color} rounded-lg p-3`}>
                  <IconComponent className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Real-time collaboration indicator */}
      {state.isOnline && state.tripId && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <Users className="h-5 w-5 text-green-600 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-green-800">Live Collaboration Enabled</h3>
              <p className="text-sm text-green-700">
                Changes are automatically synced across all devices viewing this trip.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Read-only mode indicator */}
      {state.isReadOnly && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Eye className="h-5 w-5 text-blue-600 mr-2" />
              <div>
                <h3 className="text-sm font-medium text-blue-800">Viewing Shared Trip</h3>
                <p className="text-sm text-blue-700">
                  You're viewing someone else's trip. Create your own copy to make changes.
                </p>
              </div>
            </div>
            <ShareTrip className="bg-blue-600 hover:bg-blue-700" />
          </div>
        </div>
      )}

      {/* Destinations Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Your Destinations</h2>
          {!state.isReadOnly && (
            <Link 
              to="/destinations" 
              className="text-thai-red hover:text-thai-sunset text-sm font-medium"
            >
              Manage →
            </Link>
          )}
        </div>
        <div className="space-y-4">
          {trip.destinations.map((destination) => (
            <div key={destination.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-thai-gold rounded-full flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{destination.name}</h3>
                  <p className="text-sm text-gray-600">
                    {format(new Date(destination.startDate), 'MMM dd')} - 
                    {format(new Date(destination.endDate), 'MMM dd')}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">
                  {destination.activities.length} activities
                </p>
                <p className="text-sm font-medium text-thai-red">
                  {destination.hotel.name}
                </p>
              </div>
            </div>
          ))}
        </div>
        
        {trip.destinations.length === 0 && (
          <div className="text-center py-8">
            <MapPin className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No destinations yet</h3>
            <p className="mt-2 text-gray-500">
              {state.isReadOnly 
                ? "This trip doesn't have any destinations yet."
                : "Start planning your Thai adventure by adding your first destination."
              }
            </p>
            {!state.isReadOnly && (
              <Link
                to="/destinations"
                className="mt-4 inline-block bg-thai-red text-white px-6 py-3 rounded-lg hover:bg-thai-sunset transition-colors"
              >
                Add Your First Destination
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;