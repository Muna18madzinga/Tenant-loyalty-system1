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

// Production Firebase configuration
if (import.meta.env.DEV) {
  console.log('Firebase initialized for development');
}

export default app;