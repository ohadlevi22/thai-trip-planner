import React, { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  MapPin, 
  Calendar, 
  Activity, 
  DollarSign, 
  Menu, 
  X,
  Database 
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import FirebaseStatus from './FirebaseStatus';
import AIAssistantButton from './AIAssistantButton';
import AIErrorBoundary from './AIErrorBoundary';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { state } = useTrip();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Destinations', href: '/destinations', icon: MapPin },
    { name: 'Activities', href: '/activities', icon: Activity },
    { name: 'Itinerary', href: '/itinerary', icon: Calendar },
    { name: 'Budget', href: '/budget', icon: DollarSign },
    { name: 'Firestore', href: '/firestore', icon: Database },
  ];

  const isActive = (path: string) => {
    return location.pathname === path || 
           (path === '/activities' && location.pathname.startsWith('/activities'));
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-thai-gold rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">🇹🇭</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">Thai Planner</h1>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md text-gray-500 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Trip Overview
            </h2>
            <div className="mt-2 text-sm text-gray-700">
              <p className="font-medium">{state.trip.name}</p>
              <p>{state.trip.destinations.length} destinations</p>
              {state.trip.totalBudget && (
                <p>{state.trip.totalBudget.toLocaleString()} {state.trip.currency}</p>
              )}
            </div>
          </div>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isActive(item.href) 
                      ? 'bg-thai-gold text-white' 
                      : 'text-gray-700 hover:bg-gray-100 hover:text-thai-red'
                    }
                  `}
                >
                  <IconComponent className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md text-gray-500 hover:text-gray-600"
          >
            <Menu size={24} />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">
            Thai Trip Planner
          </h1>
          <FirebaseStatus />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>
      
      {/* AI Assistant */}
      <AIErrorBoundary>
        <AIAssistantButton />
      </AIErrorBoundary>
    </div>
  );
};

export default Layout;