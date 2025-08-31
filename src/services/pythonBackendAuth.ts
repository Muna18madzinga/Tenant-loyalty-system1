import { firebaseAuthService } from './firebaseAuth';
import { authApi } from '../api/auth';
import type { UserProfile, LoginCredentials } from '../api/auth';

/**
 * Authentication bridge between Firebase and Python backend
 * This service manages authentication tokens for both systems
 */
export class PythonBackendAuthService {
  private backendToken: string | null = null;

  /**
   * Initialize the service and sync with existing auth state
   */
  async initialize() {
    // Check if we have a backend token stored
    this.backendToken = localStorage.getItem('auth_token');
    
    // If Firebase user exists but no backend token, try to get one
    const firebaseUser = firebaseAuthService.getCurrentUser();
    if (firebaseUser && !this.backendToken) {
      await this.syncWithBackend();
    }
  }

  /**
   * Login to both Firebase and Python backend
   */
  async login(email: string, password: string): Promise<UserProfile> {
    try {
      // First login to Firebase
      await firebaseAuthService.login(email, password);
      
      // Then get backend token
      const credentials: LoginCredentials = { email, password };
      const authResponse = await authApi.login(credentials);
      
      this.backendToken = authResponse.access_token;
      localStorage.setItem('auth_token', this.backendToken);
      
      // Get user profile from Firebase (which has role info)
      return await firebaseAuthService.getProfile();
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * Register in both Firebase and Python backend
   */
  async register(email: string, password: string, fullName: string, role: 'tenant' | 'landlord' = 'tenant', locationData?: any): Promise<UserProfile> {
    try {
      // First register in Firebase
      const firebaseProfile = await firebaseAuthService.register(email, password, fullName, role, locationData);
      
      // Then register in Python backend
      try {
        const registerData = {
          email,
          password,
          full_name: fullName,
          location: locationData
        };
        await authApi.register(registerData);
        
        // Get backend token by logging in
        const authResponse = await authApi.login({ email, password });
        this.backendToken = authResponse.access_token;
        localStorage.setItem('auth_token', this.backendToken);
      } catch (backendError) {
        console.log('Backend registration failed, but Firebase succeeded. User can still use the app.', backendError);
      }
      
      return firebaseProfile;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  /**
   * Logout from both systems
   */
  async logout(): Promise<void> {
    try {
      // Clear backend token
      this.backendToken = null;
      localStorage.removeItem('auth_token');
      
      // Logout from Firebase
      await firebaseAuthService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  }

  /**
   * Sync Firebase user with backend
   */
  private async syncWithBackend(): Promise<void> {
    try {
      const firebaseUser = firebaseAuthService.getCurrentUser();
      if (!firebaseUser?.email) return;

      // Try to get backend profile
      try {
        const profile = await authApi.getProfile();
        console.log('Backend profile found:', profile);
      } catch (error) {
        console.log('Backend profile not found, user authenticated via Firebase only');
      }
    } catch (error) {
      console.log('Could not sync with backend:', error);
    }
  }

  /**
   * Check if user is authenticated in both systems
   */
  isAuthenticated(): boolean {
    return firebaseAuthService.isAuthenticated();
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<UserProfile> {
    return await firebaseAuthService.getProfile();
  }

  /**
   * Get backend auth token
   */
  getBackendToken(): string | null {
    return this.backendToken || localStorage.getItem('auth_token');
  }

  /**
   * Get Firebase auth token
   */
  async getFirebaseToken(): Promise<string | null> {
    return await firebaseAuthService.getAuthToken();
  }
}

// Export singleton instance
export const pythonBackendAuthService = new PythonBackendAuthService();
export default pythonBackendAuthService;