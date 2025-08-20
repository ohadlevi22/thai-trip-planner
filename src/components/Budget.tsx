import React from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  PieChart,
  MapPin,
  Hotel,
  Activity,
  Utensils,
  ShoppingBag,
  AlertTriangle
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { ActivityType } from '../types';

const Budget = () => {
  const { state } = useTrip();

  // Calculate totals
  const calculateTotals = () => {
    let totalSpent = 0;
    let totalHotelCosts = 0;
    let totalActivityCosts = 0;
    const categoryTotals: Record<ActivityType, number> = {
      temple: 0,
      food: 0,
      shopping: 0,
      beach: 0,
      culture: 0,
      adventure: 0,
      nightlife: 0,
      transport: 0,
      accommodation: 0,
      other: 0
    };
    const destinationTotals: Record<string, { spent: number; budget: number }> = {};

    state.trip.destinations.forEach(destination => {
      const hotelCost = destination.hotel.cost || 0;
      totalHotelCosts += hotelCost;
      
      const activitiesCost = destination.activities.reduce((sum, activity) => {
        const cost = activity.cost || 0;
        categoryTotals[activity.type] += cost;
        return sum + cost;
      }, 0);
      
      totalActivityCosts += activitiesCost;
      const destinationTotal = hotelCost + activitiesCost;
      totalSpent += destinationTotal;
      
      destinationTotals[destination.id] = {
        spent: destinationTotal,
        budget: destination.budget || 0
      };
    });

    // Add accommodation costs to the accommodation category
    categoryTotals.accommodation += totalHotelCosts;

    return {
      totalSpent,
      totalHotelCosts,
      totalActivityCosts,
      categoryTotals,
      destinationTotals
    };
  };

  const { totalSpent, categoryTotals, destinationTotals } = calculateTotals();
  const totalBudget = state.trip.totalBudget || 0;
  const remaining = totalBudget - totalSpent;
  const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const categoryIcons: Record<ActivityType, React.ComponentType<any>> = {
    temple: MapPin,
    food: Utensils,
    shopping: ShoppingBag,
    beach: MapPin,
    culture: MapPin,
    adventure: Activity,
    nightlife: Activity,
    transport: Activity,
    accommodation: Hotel,
    other: Activity
  };

  const categoryColors: Record<ActivityType, string> = {
    temple: 'bg-thai-gold text-white',
    food: 'bg-thai-sunset text-white',
    shopping: 'bg-thai-emerald text-white',
    beach: 'bg-thai-blue text-white',
    culture: 'bg-thai-red text-white',
    adventure: 'bg-thai-saffron text-white',
    nightlife: 'bg-purple-500 text-white',
    transport: 'bg-gray-600 text-white',
    accommodation: 'bg-thai-temple text-white',
    other: 'bg-gray-500 text-white'
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Budget Tracker</h1>
        <p className="mt-2 text-gray-600">Monitor your trip expenses and stay on budget</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Budget */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <div className="bg-thai-blue rounded-lg p-2">
                <DollarSign className="h-5 w-5 text-white" />
              </div>
              <span className="ml-3 text-sm font-medium text-gray-600">Total Budget</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {totalBudget.toLocaleString()} {state.trip.currency}
          </p>
        </div>

        {/* Total Spent */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-2">
            <div className="bg-thai-sunset rounded-lg p-2">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Total Spent</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {totalSpent.toLocaleString()} {state.trip.currency}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {budgetUtilization.toFixed(1)}% of budget
          </p>
        </div>

        {/* Remaining Budget */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-2">
            <div className={`rounded-lg p-2 ${remaining >= 0 ? 'bg-thai-emerald' : 'bg-red-500'}`}>
              {remaining >= 0 ? (
                <TrendingDown className="h-5 w-5 text-white" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-white" />
              )}
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Remaining</span>
          </div>
          <p className={`text-2xl font-bold ${remaining >= 0 ? 'text-thai-emerald' : 'text-red-600'}`}>
            {Math.abs(remaining).toLocaleString()} {state.trip.currency}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {remaining >= 0 ? 'Under budget' : 'Over budget'}
          </p>
        </div>

        {/* Budget Utilization */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-2">
            <div className="bg-thai-gold rounded-lg p-2">
              <PieChart className="h-5 w-5 text-white" />
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Utilization</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {budgetUtilization.toFixed(0)}%
          </p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                budgetUtilization > 100 ? 'bg-red-500' : 
                budgetUtilization > 80 ? 'bg-thai-sunset' : 'bg-thai-emerald'
              }`}
              style={{ width: `${Math.min(budgetUtilization, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Spending by Category */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Spending by Category</h2>
          
          <div className="space-y-4">
            {Object.entries(categoryTotals)
              .filter(([_, amount]) => amount > 0)
              .sort(([, a], [, b]) => b - a)
              .map(([category, amount]) => {
                const IconComponent = categoryIcons[category as ActivityType];
                const colorClass = categoryColors[category as ActivityType];
                const percentage = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
                
                return (
                  <div key={category} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`rounded-lg p-2 ${colorClass}`}>
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 capitalize">{category}</p>
                        <p className="text-sm text-gray-500">{percentage.toFixed(1)}% of total</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {amount.toLocaleString()} {state.trip.currency}
                      </p>
                    </div>
                  </div>
                );
              })
            }
            
            {Object.values(categoryTotals).every(amount => amount === 0) && (
              <p className="text-gray-500 text-center py-4">
                No expenses recorded yet. Start adding activities with costs to track your spending.
              </p>
            )}
          </div>
        </div>

        {/* Spending by Destination */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Spending by Destination</h2>
          
          <div className="space-y-6">
            {state.trip.destinations.map((destination) => {
              const totals = destinationTotals[destination.id];
              const progress = totals.budget > 0 ? (totals.spent / totals.budget) * 100 : 0;
              
              return (
                <div key={destination.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-5 w-5 text-thai-red" />
                      <h3 className="font-semibold text-gray-900">{destination.name}</h3>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-600">Spent</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {totals.spent.toLocaleString()} {state.trip.currency}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Budget</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {totals.budget > 0 
                          ? `${totals.budget.toLocaleString()} ${state.trip.currency}`
                          : 'Not set'
                        }
                      </p>
                    </div>
                  </div>
                  
                  {totals.budget > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">Progress</span>
                        <span className={`font-medium ${
                          progress > 100 ? 'text-red-600' : progress > 80 ? 'text-thai-sunset' : 'text-thai-emerald'
                        }`}>
                          {progress.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            progress > 100 ? 'bg-red-500' : 
                            progress > 80 ? 'bg-thai-sunset' : 'bg-thai-emerald'
                          }`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        ></div>
                      </div>
                      {progress > 100 && (
                        <p className="text-xs text-red-600 mt-1">
                          Over budget by {(totals.spent - totals.budget).toLocaleString()} {state.trip.currency}
                        </p>
                      )}
                    </div>
                  )}
                  
                  {/* Breakdown */}
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 flex items-center">
                        <Hotel className="h-4 w-4 mr-1" />
                        Accommodation
                      </span>
                      <span className="font-medium">
                        {(destination.hotel.cost || 0).toLocaleString()} {state.trip.currency}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 flex items-center">
                        <Activity className="h-4 w-4 mr-1" />
                        Activities
                      </span>
                      <span className="font-medium">
                        {destination.activities.reduce((sum, act) => sum + (act.cost || 0), 0).toLocaleString()} {state.trip.currency}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Budget Tips */}
      <div className="mt-8 bg-thai-gold/10 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">💡 Budget Tips for Thailand</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <h3 className="font-medium mb-2">💰 Cost-Saving Tips:</h3>
            <ul className="space-y-1 text-sm">
              <li>• Street food is delicious and budget-friendly (50-150 THB per meal)</li>
              <li>• Use local transport like BTS, MRT, and tuk-tuks</li>
              <li>• Book activities through local operators</li>
              <li>• Shop at local markets instead of malls</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">📊 Average Daily Costs:</h3>
            <ul className="space-y-1 text-sm">
              <li>• Budget: 1,000-2,000 THB per day</li>
              <li>• Mid-range: 2,500-5,000 THB per day</li>
              <li>• Luxury: 6,000+ THB per day</li>
              <li>• Temple entry: 20-500 THB</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Budget;