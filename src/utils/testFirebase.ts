// Simple test to verify Firebase connection
import { auth, db } from '../config/firebase';
import { signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export const testFirebaseConnection = async (): Promise<boolean> => {
  try {
    console.log('Testing Firebase connection...');
    
    // Test authentication
    const userCredential = await signInAnonymously(auth);
    console.log('✅ Authentication successful:', userCredential.user.uid);
    
    // Test Firestore write
    const testDoc = doc(db, 'test', 'connection');
    await setDoc(testDoc, { 
      message: 'Hello Firebase!', 
      timestamp: new Date(),
      uid: userCredential.user.uid
    });
    console.log('✅ Firestore write successful');
    
    // Test Firestore read
    const docSnap = await getDoc(testDoc);
    if (docSnap.exists()) {
      console.log('✅ Firestore read successful:', docSnap.data());
    } else {
      console.log('❌ Document not found after write');
      return false;
    }
    
    console.log('🎉 Firebase connection test completed successfully!');
    return true;
    
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    return false;
  }
};

// Call this function in the browser console to test
if (typeof window !== 'undefined') {
  (window as any).testFirebase = testFirebaseConnection;
}