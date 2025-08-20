import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Star,
  Clock,
  DollarSign,
  MapPin,
  Check
} from 'lucide-react';
import { useTrip, useTripActions } from '../context/TripContext';
import { Activity, ActivityType } from '../types';
import { sampleActivities } from '../data/sampleData';

const Activities = () => {
  const { state } = useTrip();
  const { addActivity, updateActivity } = useTripActions();
  const [selectedDestination, setSelectedDestination] = useState(
    state.trip.destinations[0]?.id || ''
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<ActivityType | 'all'>('all');

  const currentDestination = state.trip.destinations.find(d => d.id === selectedDestination);
  
  // Get sample activities for the selected destination
  const destinationSamples = currentDestination ? 
    sampleActivities[currentDestination.name] || [] : [];
  
  const allActivities = currentDestination ? [
    ...currentDestination.activities,
    ...destinationSamples.filter(sample => 
      !currentDestination.activities.some(existing => existing.name === sample.name)
    )
  ] : [];

  const filteredActivities = allActivities.filter(activity => {
    const matchesSearch = activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || activity.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const activityTypes: { value: ActivityType | 'all'; label: string; color: string }[] = [
    { value: 'all', label: 'All Types', color: 'bg-gray-100 text-gray-800' },
    { value: 'temple', label: 'Temples', color: 'bg-thai-gold/20 text-thai-temple' },
    { value: 'food', label: 'Food', color: 'bg-thai-sunset/20 text-thai-sunset' },
    { value: 'beach', label: 'Beaches', color: 'bg-thai-blue/20 text-thai-blue' },
    { value: 'shopping', label: 'Shopping', color: 'bg-thai-emerald/20 text-thai-emerald' },
    { value: 'culture', label: 'Culture', color: 'bg-thai-lotus/20 text-thai-red' },
    { value: 'adventure', label: 'Adventure', color: 'bg-thai-saffron/20 text-thai-saffron' },
    { value: 'nightlife', label: 'Nightlife', color: 'bg-purple-100 text-purple-800' }
  ];

  const toggleActivityCompleted = (activityId: string, completed: boolean) => {
    if (!selectedDestination) return;
    updateActivity(selectedDestination, activityId, { completed });
  };

  const addSampleActivity = (sampleActivity: Activity) => {
    if (!selectedDestination) return;
    
    const activity: Activity = {
      ...sampleActivity,
      id: `activity-${Date.now()}`,
      completed: false
    };

    addActivity(selectedDestination, activity);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Activities</h1>
          <p className="mt-2 text-gray-600">Discover and plan amazing experiences in Thailand</p>
        </div>
        
        {/* Destination Selector */}
        <div className="flex items-center space-x-4">
          <select
            value={selectedDestination}
            onChange={(e) => setSelectedDestination(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-thai-gold"
          >
            <option value="">Select Destination</option>
            {state.trip.destinations.map((dest) => (
              <option key={dest.id} value={dest.id}>{dest.name}</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedDestination ? (
        <div className="text-center py-12">
          <MapPin className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">Select a destination</h3>
          <p className="mt-2 text-gray-500">
            Choose a destination to view and manage activities.
          </p>
          <Link 
            to="/destinations" 
            className="mt-4 inline-block bg-thai-red text-white px-6 py-3 rounded-lg hover:bg-thai-sunset transition-colors"
          >
            Add Destinations First
          </Link>
        </div>
      ) : (
        <>
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-thai-gold"
                placeholder="Search activities or locations..."
              />
            </div>
            
            <div className="flex items-center space-x-2 overflow-x-auto">
              {activityTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setFilterType(type.value)}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                    ${filterType === type.value 
                      ? 'bg-thai-red text-white' 
                      : type.color + ' hover:opacity-80'
                    }
                  `}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Activities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredActivities.map((activity) => {
              const isUserActivity = currentDestination?.activities.some(a => a.id === activity.id);
              
              return (
                <div key={activity.id} className={`
                  bg-white rounded-xl shadow-sm border transition-shadow hover:shadow-md
                  ${activity.completed ? 'border-thai-emerald bg-thai-emerald/5' : 'border-gray-200'}
                  ${activity.recommended ? 'ring-2 ring-thai-gold ring-opacity-50' : ''}
                `}>
                  {activity.recommended && (
                    <div className="bg-thai-gold text-white text-xs font-medium px-3 py-1 rounded-t-xl flex items-center">
                      <Star className="h-3 w-3 mr-1 fill-current" />
                      Must-Do Experience
                    </div>
                  )}
                  
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-semibold text-gray-900 leading-tight">
                        {activity.name}
                      </h3>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <span className={`
                        px-2 py-1 rounded text-xs font-medium
                        ${activityTypes.find(t => t.value === activity.type)?.color || 'bg-gray-100 text-gray-800'}
                      `}>
                        {activityTypes.find(t => t.value === activity.type)?.label || activity.type}
                      </span>
                      
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>{activity.duration}h</span>
                      </div>
                      
                      {activity.cost && (
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          <span>{activity.cost} {state.trip.currency}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                      <span className="truncate">{activity.location}</span>
                    </div>
                    
                    {activity.notes && (
                      <p className="text-sm text-gray-700 mb-4">{activity.notes}</p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      {isUserActivity ? (
                        <button
                          onClick={() => toggleActivityCompleted(activity.id, !activity.completed)}
                          className={`
                            flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                            ${activity.completed 
                              ? 'bg-thai-emerald text-white' 
                              : 'bg-gray-100 text-gray-700 hover:bg-thai-emerald hover:text-white'
                            }
                          `}
                        >
                          <Check className="h-4 w-4" />
                          <span>{activity.completed ? 'Completed' : 'Mark Complete'}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => addSampleActivity(activity)}
                          className="bg-thai-red text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-thai-sunset transition-colors flex items-center space-x-1"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add to Plan</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredActivities.length === 0 && (
            <div className="text-center py-12">
              <Search className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No activities found</h3>
              <p className="mt-2 text-gray-500">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Activities;