import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAB_6jYvT-A35lpkMW04x-7LUSxc2gU-Q8",
  authDomain: "stamp-bb18e.firebaseapp.com",
  projectId: "stamp-bb18e",
  storageBucket: "stamp-bb18e.firebasestorage.app",
  messagingSenderId: "743798305511",
  appId: "1:743798305511:web:48044809014bd1909f2842",
  measurementId: "G-PR62B0LFTG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Firestore and get a reference to the service
export const db = getFirestore(app);

// For development/demo purposes, we can use the Firebase emulator
// In production, you would configure this with your actual Firebase project
if (import.meta.env.DEV) {
  try {
    // Note: Firebase emulators are optional for this demo
    // The app will work with Firebase Authentication in demo mode
    console.log('Firebase initialized in demo mode');
    console.log('Demo accounts will be created automatically:');
    console.log('- tenant@example.com / password123');
    console.log('- landlord@example.com / password123');
    
    // Uncomment below if you want to use Firebase emulators locally
    /*
    if (!auth.config.emulator) {
      connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
    }
    if (!db._settings?.host?.includes('localhost')) {
      connectFirestoreEmulator(db, 'localhost', 8080);
    }
    */
  } catch (error) {
    console.log('Firebase configured in demo mode');
  }
}

export default app;