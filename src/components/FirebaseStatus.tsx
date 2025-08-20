import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, WifiOff } from 'lucide-react';
import { auth } from '../config/firebase';
import { testFirebaseConnection } from '../utils/testFirebase';

interface FirebaseStatusProps {
  className?: string;
}

const FirebaseStatus: React.FC<FirebaseStatusProps> = ({ className = '' }) => {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    // Monitor auth state
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    // Monitor online status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    // Test Firebase connection on mount
    const testConnection = async () => {
      try {
        const result = await testFirebaseConnection();
        setIsConnected(result);
      } catch (error) {
        setIsConnected(false);
      }
    };

    if (isOnline) {
      testConnection();
    }
  }, [isOnline]);

  if (!isOnline) {
    return (
      <div className={`flex items-center text-sm text-orange-600 ${className}`}>
        <WifiOff className="h-4 w-4 mr-2" />
        <span>Offline Mode</span>
      </div>
    );
  }

  if (isConnected === null) {
    return (
      <div className={`flex items-center text-sm text-gray-500 ${className}`}>
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500 mr-2"></div>
        <span>Connecting...</span>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className={`flex items-center text-sm text-red-600 ${className}`}>
        <XCircle className="h-4 w-4 mr-2" />
        <span>Firebase Error</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center text-sm text-green-600 ${className}`}>
      <CheckCircle className="h-4 w-4 mr-2" />
      <span>Connected</span>
      {user && (
        <span className="ml-2 text-xs text-gray-500">
          ({user.uid.slice(0, 8)}...)
        </span>
      )}
    </div>
  );
};

export default FirebaseStatus;