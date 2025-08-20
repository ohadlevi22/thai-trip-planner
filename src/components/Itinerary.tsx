import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Check,
  Star
} from 'lucide-react';
import { useTrip, useTripActions } from '../context/TripContext';
import { format, addDays, differenceInDays, isSameDay, parseISO } from 'date-fns';
import { Activity } from '../types';

const Itinerary = () => {
  const { state } = useTrip();
  const { updateActivity } = useTripActions();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Get all dates in the trip
  const tripDates = state.trip.destinations.reduce((dates: Date[], destination) => {
    const startDate = parseISO(destination.startDate);
    const endDate = parseISO(destination.endDate);
    const daysDiff = differenceInDays(endDate, startDate);
    
    for (let i = 0; i <= daysDiff; i++) {
      const date = addDays(startDate, i);
      if (!dates.some(d => isSameDay(d, date))) {
        dates.push(date);
      }
    }
    return dates;
  }, []).sort((a, b) => a.getTime() - b.getTime());

  // Get activities for selected date
  const getActivitiesForDate = (date: Date) => {
    const activitiesForDate: { activity: Activity; destinationId: string; destination: string }[] = [];
    
    state.trip.destinations.forEach(destination => {
      destination.activities.forEach(activity => {
        if (activity.scheduledDate && isSameDay(parseISO(activity.scheduledDate), date)) {
          activitiesForDate.push({
            activity,
            destinationId: destination.id,
            destination: destination.name
          });
        }
      });
    });
    
    return activitiesForDate.sort((a, b) => {
      const timeA = a.activity.scheduledTime || '00:00';
      const timeB = b.activity.scheduledTime || '00:00';
      return timeA.localeCompare(timeB);
    });
  };

  // Get unscheduled activities for current destination
  const getUnscheduledActivities = () => {
    const unscheduled: { activity: Activity; destinationId: string; destination: string }[] = [];
    
    // Find which destination the selected date belongs to
    const currentDestination = state.trip.destinations.find(dest => {
      const startDate = parseISO(dest.startDate);
      const endDate = parseISO(dest.endDate);
      return selectedDate >= startDate && selectedDate <= endDate;
    });
    
    if (currentDestination) {
      currentDestination.activities.forEach(activity => {
        if (!activity.scheduledDate) {
          unscheduled.push({
            activity,
            destinationId: currentDestination.id,
            destination: currentDestination.name
          });
        }
      });
    }
    
    return unscheduled;
  };

  const scheduledActivities = getActivitiesForDate(selectedDate);
  const unscheduledActivities = getUnscheduledActivities();
  
  const totalCostForDay = scheduledActivities.reduce((total, { activity }) => 
    total + (activity.cost || 0), 0
  );
  
  const totalDurationForDay = scheduledActivities.reduce((total, { activity }) => 
    total + activity.duration, 0
  );

  const scheduleActivity = (activityData: { activity: Activity; destinationId: string }, time?: string) => {
    updateActivity(activityData.destinationId, activityData.activity.id, {
      scheduledDate: format(selectedDate, 'yyyy-MM-dd'),
      scheduledTime: time
    });
  };

  const unscheduleActivity = (activityData: { activity: Activity; destinationId: string }) => {
    updateActivity(activityData.destinationId, activityData.activity.id, {
      scheduledDate: undefined,
      scheduledTime: undefined
    });
  };

  const toggleActivityCompleted = (activityData: { activity: Activity; destinationId: string }) => {
    updateActivity(activityData.destinationId, activityData.activity.id, {
      completed: !activityData.activity.completed
    });
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const currentIndex = tripDates.findIndex(date => isSameDay(date, selectedDate));
    if (direction === 'prev' && currentIndex > 0) {
      setSelectedDate(tripDates[currentIndex - 1]);
    } else if (direction === 'next' && currentIndex < tripDates.length - 1) {
      setSelectedDate(tripDates[currentIndex + 1]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Day-by-Day Itinerary</h1>
        <p className="mt-2 text-gray-600">Plan your daily schedule and activities</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Date Navigator */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Trip Calendar</h2>
            
            <div className="space-y-2">
              {tripDates.map((date) => {
                const isSelected = isSameDay(date, selectedDate);
                const activitiesCount = getActivitiesForDate(date).length;
                const destination = state.trip.destinations.find(dest => {
                  const startDate = parseISO(dest.startDate);
                  const endDate = parseISO(dest.endDate);
                  return date >= startDate && date <= endDate;
                });
                
                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`
                      w-full p-3 rounded-lg text-left transition-colors
                      ${isSelected 
                        ? 'bg-thai-red text-white' 
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-900'
                      }
                    `}
                  >
                    <div className="font-medium">
                      {format(date, 'MMM dd, EEE')}
                    </div>
                    <div className={`text-sm ${
                      isSelected ? 'text-white/80' : 'text-gray-600'
                    }`}>
                      {destination?.name}
                    </div>
                    {activitiesCount > 0 && (
                      <div className={`text-xs mt-1 ${
                        isSelected ? 'text-white/80' : 'text-thai-red'
                      }`}>
                        {activitiesCount} activities
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unscheduled Activities */}
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Available Activities</h2>
            
            <div className="space-y-3">
              {unscheduledActivities.map(({ activity, destinationId }) => (
                <div
                  key={activity.id}
                  className="p-3 bg-gray-50 rounded-lg"
                >
                  <div className="font-medium text-gray-900 text-sm">{activity.name}</div>
                  <div className="flex items-center justify-between text-xs text-gray-600 mt-1">
                    <span>{activity.duration}h</span>
                    {activity.cost && <span>{activity.cost} {state.trip.currency}</span>}
                  </div>
                  <button
                    onClick={() => scheduleActivity({ activity, destinationId })}
                    className="mt-2 text-xs text-thai-red hover:text-thai-sunset font-medium"
                  >
                    Add to Schedule →
                  </button>
                </div>
              ))}
              
              {unscheduledActivities.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  All activities are scheduled or no activities available for this destination.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Main Itinerary */}
        <div className="lg:col-span-3">
          {/* Date Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigateDate('prev')}
              disabled={tripDates.findIndex(date => isSameDay(date, selectedDate)) === 0}
              className="p-2 text-gray-500 hover:text-thai-red disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {format(selectedDate, 'EEEE, MMMM do, yyyy')}
              </h2>
              <p className="text-gray-600">
                {state.trip.destinations.find(dest => {
                  const startDate = parseISO(dest.startDate);
                  const endDate = parseISO(dest.endDate);
                  return selectedDate >= startDate && selectedDate <= endDate;
                })?.name || 'Travel Day'}
              </p>
            </div>
            
            <button
              onClick={() => navigateDate('next')}
              disabled={tripDates.findIndex(date => isSameDay(date, selectedDate)) === tripDates.length - 1}
              className="p-2 text-gray-500 hover:text-thai-red disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          {/* Day Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-thai-blue mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Activities</p>
                  <p className="text-2xl font-bold text-gray-900">{scheduledActivities.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-thai-emerald mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Duration</p>
                  <p className="text-2xl font-bold text-gray-900">{totalDurationForDay}h</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 text-thai-sunset mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Budget</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {totalCostForDay} {state.trip.currency}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">Schedule</h3>
            </div>
            
            <div className="p-6">
              {scheduledActivities.length > 0 ? (
                <div className="space-y-4">
                  {scheduledActivities.map(({ activity, destinationId, destination }) => (
                    <div key={activity.id} className={`
                      flex items-start space-x-4 p-4 rounded-lg border-l-4 transition-colors
                      ${activity.completed 
                        ? 'bg-thai-emerald/10 border-thai-emerald' 
                        : activity.recommended
                        ? 'bg-thai-gold/10 border-thai-gold'
                        : 'bg-gray-50 border-gray-300'
                      }
                    `}>
                      <div className="text-center">
                        <div className="bg-white rounded-lg p-2 border border-gray-200 min-w-[60px]">
                          <div className="text-xs text-gray-600">Time</div>
                          <div className="font-semibold text-gray-900">
                            {activity.scheduledTime || '--:--'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-gray-900 flex items-center">
                              {activity.name}
                              {activity.recommended && (
                                <Star className="h-4 w-4 text-thai-gold ml-2 fill-current" />
                              )}
                            </h4>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                              <span className="flex items-center">
                                <MapPin className="h-4 w-4 mr-1" />
                                {activity.location}
                              </span>
                              <span className="flex items-center">
                                <Clock className="h-4 w-4 mr-1" />
                                {activity.duration}h
                              </span>
                              {activity.cost && (
                                <span className="flex items-center">
                                  <DollarSign className="h-4 w-4 mr-1" />
                                  {activity.cost} {state.trip.currency}
                                </span>
                              )}
                            </div>
                            {activity.notes && (
                              <p className="text-sm text-gray-700 mt-2">{activity.notes}</p>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => toggleActivityCompleted({ activity, destinationId })}
                              className={`
                                flex items-center space-x-1 px-3 py-1 rounded text-sm font-medium transition-colors
                                ${activity.completed
                                  ? 'bg-thai-emerald text-white'
                                  : 'bg-gray-200 text-gray-700 hover:bg-thai-emerald hover:text-white'
                                }
                              `}
                            >
                              <Check className="h-4 w-4" />
                              <span>{activity.completed ? 'Done' : 'Complete'}</span>
                            </button>
                            
                            <button
                              onClick={() => unscheduleActivity({ activity, destinationId })}
                              className="px-3 py-1 text-sm text-gray-600 hover:text-thai-red transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                  <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No activities scheduled</h3>
                  <p className="mt-2 text-gray-500">
                    Add activities from the sidebar to start planning your day.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Itinerary;