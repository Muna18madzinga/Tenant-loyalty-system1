// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAB_6jYvT-A35lpkMW04x-7LUSxc2gU-Q8",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "stamp-bb18e.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "stamp-bb18e",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "stamp-bb18e.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "743798305511",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:743798305511:web:48044809014bd1909f2842",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-PR62B0LFTG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Analytics conditionally
let analytics: any = null;
if (typeof window !== 'undefined' && import.meta.env.VITE_ENABLE_ANALYTICS === 'true') {
  analytics = getAnalytics(app);
}

// Debug logging
if (import.meta.env.DEV) {
  console.log('Firebase initialized for development');
  console.log('Firebase config:', {
    apiKey: firebaseConfig.apiKey ? '***' : 'missing',
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId
  });
}

export { analytics };
export default app;