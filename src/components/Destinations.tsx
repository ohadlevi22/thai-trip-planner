import React, { useState } from 'react';
import {
  Plus,
  MapPin,
  Calendar,
  Trash2,
  Hotel,
  Star,
  DollarSign
} from 'lucide-react';
import { useTrip, useTripActions } from '../context/TripContext';
import { Destination } from '../types';
import { format } from 'date-fns';

const Destinations = () => {
  const { state } = useTrip();
  const { addDestination, deleteDestination } = useTripActions();
  const [isAddingDestination, setIsAddingDestination] = useState(false);

  const [newDestination, setNewDestination] = useState({
    name: '',
    startDate: '',
    endDate: '',
    budget: ''
  });

  const handleAddDestination = () => {
    if (!newDestination.name || !newDestination.startDate || !newDestination.endDate) {
      alert('Please fill in all required fields');
      return;
    }

    const destination: Destination = {
      id: `dest-${Date.now()}`,
      name: newDestination.name,
      startDate: newDestination.startDate,
      endDate: newDestination.endDate,
      budget: newDestination.budget ? parseInt(newDestination.budget) : undefined,
      hotel: {
        name: 'Hotel TBD',
        address: '',
        checkIn: newDestination.startDate,
        checkOut: newDestination.endDate
      },
      activities: []
    };

    addDestination(destination);
    setNewDestination({ name: '', startDate: '', endDate: '', budget: '' });
    setIsAddingDestination(false);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Destinations</h1>
          <p className="mt-2 text-gray-600">
            {state.isReadOnly 
              ? "View the planned destinations for this trip"
              : "Manage your Thai adventure destinations"
            }
          </p>
        </div>
        {!state.isReadOnly && (
          <button
            onClick={() => setIsAddingDestination(true)}
            className="bg-thai-red text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-thai-sunset transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Destination</span>
          </button>
        )}
      </div>

      {/* Add Destination Modal */}
      {isAddingDestination && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Add New Destination</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destination Name *
                </label>
                <input
                  type="text"
                  value={newDestination.name}
                  onChange={(e) => setNewDestination({...newDestination, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-thai-gold"
                  placeholder="e.g., Bangkok, Phuket, Chiang Mai"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={newDestination.startDate}
                    onChange={(e) => setNewDestination({...newDestination, startDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-thai-gold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={newDestination.endDate}
                    onChange={(e) => setNewDestination({...newDestination, endDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-thai-gold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget ({state.trip.currency})
                </label>
                <input
                  type="number"
                  value={newDestination.budget}
                  onChange={(e) => setNewDestination({...newDestination, budget: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-thai-gold"
                  placeholder="Optional budget for this destination"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setIsAddingDestination(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddDestination}
                className="px-4 py-2 bg-thai-red text-white rounded-lg hover:bg-thai-sunset transition-colors"
              >
                Add Destination
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Destinations List */}
      <div className="grid grid-cols-1 gap-6">
        {state.trip.destinations.map((destination) => (
          <div key={destination.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Destination Header */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-thai-gold rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{destination.name}</h2>
                    <div className="flex items-center space-x-4 mt-2 text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {format(new Date(destination.startDate), 'MMM dd')} - 
                          {format(new Date(destination.endDate), 'MMM dd, yyyy')}
                        </span>
                      </div>
                      {destination.budget && (
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4" />
                          <span>{destination.budget.toLocaleString()} {state.trip.currency}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => deleteDestination(destination.id)}
                    className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Hotel Information */}
            <div className="p-6 bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Hotel className="h-5 w-5 mr-2" />
                  Accommodation
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900">{destination.hotel.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{destination.hotel.address}</p>
                  {destination.hotel.notes && (
                    <p className="text-sm text-gray-500 mt-1">{destination.hotel.notes}</p>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    {destination.hotel.rating && (
                      <div className="flex items-center">
                        {[...Array(destination.hotel.rating)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 text-thai-gold fill-current" />
                        ))}
                        <span className="ml-1 text-sm text-gray-600">({destination.hotel.rating})</span>
                      </div>
                    )}
                    {destination.hotel.cost && (
                      <p className="text-lg font-semibold text-thai-red mt-1">
                        {destination.hotel.cost.toLocaleString()} {state.trip.currency}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="p-6 pt-0">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-thai-blue/10 p-3 rounded-lg">
                  <p className="text-2xl font-bold text-thai-blue">{destination.activities.length}</p>
                  <p className="text-sm text-gray-600">Activities</p>
                </div>
                <div className="bg-thai-emerald/10 p-3 rounded-lg">
                  <p className="text-2xl font-bold text-thai-emerald">
                    {destination.activities.filter(a => a.completed).length}
                  </p>
                  <p className="text-sm text-gray-600">Completed</p>
                </div>
                <div className="bg-thai-sunset/10 p-3 rounded-lg">
                  <p className="text-2xl font-bold text-thai-sunset">
                    {destination.activities.filter(a => a.recommended).length}
                  </p>
                  <p className="text-sm text-gray-600">Must-Do</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {state.trip.destinations.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No destinations yet</h3>
          <p className="mt-2 text-gray-500">
            Start planning your Thai adventure by adding your first destination.
          </p>
          <button
            onClick={() => setIsAddingDestination(true)}
            className="mt-4 bg-thai-red text-white px-6 py-3 rounded-lg hover:bg-thai-sunset transition-colors"
          >
            Add Your First Destination
          </button>
        </div>
      )}
    </div>
  );
};

export default Destinations;