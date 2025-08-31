import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User,
  type UserCredential
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import type { UserProfile } from '../api/auth';

// Custom user profile interface for Firestore
interface FirebaseUserProfile extends Omit<UserProfile, 'id'> {
  uid: string;
  created_at: string;
  updated_at: string;
}

export class FirebaseAuthService {
  // Register a new user
  async register(email: string, password: string, fullName: string, role: 'tenant' | 'landlord' = 'tenant', locationData?: any): Promise<UserProfile> {
    try {
      // Create user with email and password
      const userCredential: UserCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update the user's display name
      await updateProfile(user, {
        displayName: fullName
      });

      // Create user profile
      const userProfile: FirebaseUserProfile = {
        uid: user.uid,
        email: user.email!,
        full_name: fullName,
        role: role,
        is_active: true,
        location: locationData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Try to save to Firestore, but don't fail if it's not available
      try {
        await setDoc(doc(db, 'users', user.uid), userProfile);
      } catch (firestoreError) {
        console.log('Firestore not available, storing user profile locally');
        // Store in localStorage as fallback
        localStorage.setItem(`user_profile_${user.uid}`, JSON.stringify(userProfile));
      }

      // Return the profile in the expected format
      return {
        id: 1, // For compatibility with existing code
        email: user.email!,
        full_name: fullName,
        role: role,
        is_active: true,
        location: locationData,
        created_at: userProfile.created_at
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new Error(this.getAuthErrorMessage(error.code));
    }
  }

  // Sign in existing user
  async login(email: string, password: string): Promise<{ access_token: string; token_type: string; user_id: number }> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Get the Firebase token
      const token = await user.getIdToken();
      
      return {
        access_token: token,
        token_type: 'Bearer',
        user_id: 1 // For compatibility with existing code
      };
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(this.getAuthErrorMessage(error.code));
    }
  }

  // Get current user profile
  async getProfile(): Promise<UserProfile> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('No authenticated user');
      }

      let profileData: FirebaseUserProfile | null = null;

      // Try to get user profile from Firestore first
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          profileData = userDoc.data() as FirebaseUserProfile;
        }
      } catch (firestoreError) {
        console.log('Firestore not available, checking localStorage');
      }

      // Fallback to localStorage if Firestore is not available
      if (!profileData) {
        const localProfile = localStorage.getItem(`user_profile_${user.uid}`);
        if (localProfile) {
          profileData = JSON.parse(localProfile) as FirebaseUserProfile;
        }
      }

      // If no profile exists anywhere, create a default one
      if (!profileData) {
        const defaultProfile: FirebaseUserProfile = {
          uid: user.uid,
          email: user.email!,
          full_name: user.displayName || 'User',
          role: 'tenant',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        // Try to save to Firestore, fallback to localStorage
        try {
          await setDoc(doc(db, 'users', user.uid), defaultProfile);
        } catch (firestoreError) {
          localStorage.setItem(`user_profile_${user.uid}`, JSON.stringify(defaultProfile));
        }
        
        profileData = defaultProfile;
      }

      return {
        id: 1, // For compatibility
        email: profileData.email,
        full_name: profileData.full_name,
        role: profileData.role,
        is_active: profileData.is_active,
        location: profileData.location,
        created_at: profileData.created_at
      };
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  }

  // Sign out user
  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!auth.currentUser;
  }

  // Get auth state change listener
  onAuthStateChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  // Get current Firebase user
  getCurrentUser(): User | null {
    return auth.currentUser;
  }

  // Get Firebase token for API calls (if needed for Python backend)
  async getAuthToken(): Promise<string | null> {
    const user = auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
    return null;
  }

  // Helper method to convert Firebase auth errors to user-friendly messages
  private getAuthErrorMessage(errorCode: string): string {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'No user found with this email address.';
      case 'auth/wrong-password':
        return 'Incorrect password.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/invalid-email':
        return 'Invalid email address.';
      case 'auth/user-disabled':
        return 'This account has been disabled.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      default:
        return 'Authentication failed. Please try again.';
    }
  }

  // Create some demo users for testing (only for development)
  async createDemoUsers(): Promise<void> {
    if (!import.meta.env.DEV) {
      return; // Only in development
    }

    // Demo users info - these can be registered manually through the UI
    console.log('Demo users available for testing:');
    console.log('- tenant@example.com / password123 (Tenant)');
    console.log('- landlord@example.com / password123 (Landlord)');
    console.log('Use the registration form to create these accounts or register new ones.');
  }
}

// Export singleton instance
export const firebaseAuthService = new FirebaseAuthService();
export default firebaseAuthService;