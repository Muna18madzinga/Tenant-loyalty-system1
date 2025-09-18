import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User as FirebaseUser
} from 'firebase/auth';
import { auth } from '../config/firebase';
import type { UserProfile } from '../api/auth';

export class FirebaseAuthService {
  private currentUser: UserProfile | null = null;
  private firebaseUser: FirebaseUser | null = null;
  private googleProvider: GoogleAuthProvider;
  private facebookProvider: FacebookAuthProvider;

  constructor() {
    this.googleProvider = new GoogleAuthProvider();
    this.facebookProvider = new FacebookAuthProvider();
  }

  /**
   * Initialize the auth service
   */
  async initialize(): Promise<void> {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        try {
          if (user) {
            this.firebaseUser = user;
            const savedRole = localStorage.getItem('stamp_user_role') as 'tenant' | 'landlord';
            this.currentUser = this.mapFirebaseUserToProfile(user, savedRole);
          } else {
            this.firebaseUser = null;
            this.currentUser = null;
          }
        } catch (error) {
          console.error('Error initializing auth state:', error);
          this.firebaseUser = null;
          this.currentUser = null;
        }
        unsubscribe();
        resolve();
      });
    });
  }

  /**
   * Login with Firebase Authentication
   */
  async login(email: string, password: string, role?: 'tenant' | 'landlord'): Promise<UserProfile> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      this.firebaseUser = userCredential.user;

      // Create user profile
      const userProfile = this.mapFirebaseUserToProfile(userCredential.user, role);
      this.currentUser = userProfile;

      // Save role preference
      if (role) {
        localStorage.setItem('stamp_user_role', role);
      }

      return userProfile;
    } catch (error: any) {
      console.error('Firebase login failed:', error);
      if (error.code === 'auth/user-not-found') {
        throw new Error('No account found with this email address');
      } else if (error.code === 'auth/wrong-password') {
        throw new Error('Incorrect password');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address');
      }
      throw new Error('Login failed. Please try again.');
    }
  }

  /**
   * Register a new user with Firebase Authentication
   */
  async register(email: string, password: string, fullName: string, role: 'tenant' | 'landlord' = 'tenant', locationData?: any): Promise<UserProfile> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Update the user's display name
      await updateProfile(userCredential.user, {
        displayName: fullName
      });

      this.firebaseUser = userCredential.user;

      // Create user profile
      const userProfile = this.mapFirebaseUserToProfile(userCredential.user, role, locationData);
      this.currentUser = userProfile;

      // Save role preference
      localStorage.setItem('stamp_user_role', role);

      return userProfile;
    } catch (error: any) {
      console.error('Firebase registration failed:', error);
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('An account with this email already exists');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address');
      }
      throw new Error('Registration failed. Please try again.');
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<UserProfile> {
    if (!this.currentUser) {
      throw new Error('No authenticated user');
    }
    return this.currentUser;
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await signOut(auth);
      this.currentUser = null;
      this.firebaseUser = null;

      // Clear role preference
      localStorage.removeItem('stamp_user_role');
    } catch (error) {
      console.error('Firebase logout failed:', error);
      throw new Error('Logout failed');
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!(this.currentUser && this.firebaseUser);
  }

  /**
   * Get authentication token
   */
  async getToken(): Promise<string | null> {
    if (!this.firebaseUser) {
      return null;
    }
    try {
      return await this.firebaseUser.getIdToken();
    } catch (error) {
      console.error('Failed to get ID token:', error);
      return null;
    }
  }

  /**
   * Switch between tenant and landlord roles
   */
  async switchRole(role: 'tenant' | 'landlord'): Promise<UserProfile> {
    if (!this.isAuthenticated() || !this.firebaseUser) {
      throw new Error('User not authenticated');
    }

    // Update current user profile with new role
    this.currentUser = this.mapFirebaseUserToProfile(this.firebaseUser, role);

    // Save role preference
    localStorage.setItem('stamp_user_role', role);

    return this.currentUser;
  }

  /**
   * Sign in with Google
   */
  async signInWithGoogle(role?: 'tenant' | 'landlord'): Promise<UserProfile> {
    try {
      const result = await signInWithPopup(auth, this.googleProvider);
      this.firebaseUser = result.user;

      // Create user profile
      const userProfile = this.mapFirebaseUserToProfile(result.user, role);
      this.currentUser = userProfile;

      // Save role preference
      if (role) {
        localStorage.setItem('stamp_user_role', role);
      }

      return userProfile;
    } catch (error: any) {
      console.error('Google sign-in failed:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in cancelled');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Popup blocked. Please allow popups for this site.');
      }
      throw new Error('Google sign-in failed. Please try again.');
    }
  }

  /**
   * Sign in with Facebook
   */
  async signInWithFacebook(role?: 'tenant' | 'landlord'): Promise<UserProfile> {
    try {
      const result = await signInWithPopup(auth, this.facebookProvider);
      this.firebaseUser = result.user;

      // Create user profile
      const userProfile = this.mapFirebaseUserToProfile(result.user, role);
      this.currentUser = userProfile;

      // Save role preference
      if (role) {
        localStorage.setItem('stamp_user_role', role);
      }

      return userProfile;
    } catch (error: any) {
      console.error('Facebook sign-in failed:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in cancelled');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Popup blocked. Please allow popups for this site.');
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        throw new Error('An account already exists with the same email address but different sign-in credentials.');
      }
      throw new Error('Facebook sign-in failed. Please try again.');
    }
  }

  /**
   * Create test users for demo purposes
   */
  async createTestUsers(): Promise<void> {
    const testUsers = [
      { email: 'tenant@test.com', password: 'password123', name: 'Test Tenant', role: 'tenant' as const },
      { email: 'landlord@test.com', password: 'password123', name: 'Test Landlord', role: 'landlord' as const },
      { email: 'user@example.com', password: 'password123', name: 'Example User', role: 'tenant' as const }
    ];

    for (const user of testUsers) {
      try {
        // Check if user already exists by trying to sign in
        await this.login(user.email, user.password, user.role);
        console.log(`Test user ${user.email} already exists`);
      } catch (error) {
        // User doesn't exist, create them
        try {
          await this.register(user.email, user.password, user.name, user.role);
          console.log(`Created test user: ${user.email}`);
        } catch (registerError) {
          console.error(`Failed to create test user ${user.email}:`, registerError);
        }
      }
    }
  }

  /**
   * Auto-login for demo purposes (creates a demo account if needed)
   */
  async autoLogin(role: 'tenant' | 'landlord' = 'tenant'): Promise<UserProfile> {
    const demoEmail = 'demo@example.com';
    const demoPassword = 'demo123';
    const demoName = 'Demo User';

    try {
      // Try to login with demo credentials
      return await this.login(demoEmail, demoPassword, role);
    } catch (error) {
      // If login fails, try to create the demo account
      try {
        return await this.register(demoEmail, demoPassword, demoName, role);
      } catch (registerError) {
        throw new Error('Failed to create demo account');
      }
    }
  }

  /**
   * Map Firebase user to UserProfile
   */
  private mapFirebaseUserToProfile(firebaseUser: FirebaseUser, role?: 'tenant' | 'landlord', locationData?: any): UserProfile {
    const savedRole = localStorage.getItem('stamp_user_role') as 'tenant' | 'landlord';
    const userRole = role || savedRole || 'tenant';

    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      full_name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      role: userRole,
      is_active: true,
      created_at: firebaseUser.metadata.creationTime || new Date().toISOString(),
      location: locationData
    };
  }

  /**
   * Listen for authentication state changes
   */
  onAuthStateChanged(callback: (user: UserProfile | null) => void): () => void {
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        this.firebaseUser = firebaseUser;
        this.currentUser = this.mapFirebaseUserToProfile(firebaseUser);
        callback(this.currentUser);
      } else {
        this.firebaseUser = null;
        this.currentUser = null;
        callback(null);
      }
    });
  }
}

// Export singleton instance
export const firebaseAuthService = new FirebaseAuthService();
export default firebaseAuthService;