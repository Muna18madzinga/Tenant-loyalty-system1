import type { UserProfile } from '../api/auth';

// Default credentials and user profiles
const DEFAULT_EMAIL = 'theophelosmadzinga@gmail.com';
const DEFAULT_PASSWORD = 'theo@117';

const DEFAULT_TENANT_PROFILE: UserProfile = {
  id: 1,
  email: DEFAULT_EMAIL,
  full_name: 'Theophelus Madzinga',
  role: 'tenant',
  is_active: true,
  created_at: new Date().toISOString(),
  location: {
    address: '45 Samora Machel Avenue',
    city: 'Harare',
    state: 'Harare Province',
    country: 'Zimbabwe',
    zipCode: '263'
  }
};

const DEFAULT_LANDLORD_PROFILE: UserProfile = {
  id: 2,
  email: DEFAULT_EMAIL,
  full_name: 'Theophelus Madzinga',
  role: 'landlord',
  is_active: true,
  created_at: new Date().toISOString(),
  location: {
    address: '45 Samora Machel Avenue',
    city: 'Harare',
    state: 'Harare Province',
    country: 'Zimbabwe',
    zipCode: '263'
  }
};

export class DefaultAuthService {
  private currentUser: UserProfile | null = null;
  private authToken: string | null = null;

  /**
   * Initialize the auth service
   */
  async initialize(): Promise<void> {
    // Check if user was previously logged in
    const savedUser = localStorage.getItem('stamp_current_user');
    const savedToken = localStorage.getItem('stamp_auth_token');
    
    if (savedUser && savedToken) {
      this.currentUser = JSON.parse(savedUser);
      this.authToken = savedToken;
    }
  }

  /**
   * Login with default credentials
   */
  async login(email: string, password: string, role?: 'tenant' | 'landlord'): Promise<UserProfile> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check if credentials match default
    if (email === DEFAULT_EMAIL && password === DEFAULT_PASSWORD) {
      // Determine role - default to tenant if not specified
      const userRole = role || 'tenant';
      
      // Get the appropriate profile
      const userProfile = userRole === 'landlord' ? DEFAULT_LANDLORD_PROFILE : DEFAULT_TENANT_PROFILE;
      
      // Generate a mock token
      this.authToken = `mock_token_${Date.now()}`;
      this.currentUser = userProfile;
      
      // Save to localStorage for persistence
      localStorage.setItem('stamp_current_user', JSON.stringify(userProfile));
      localStorage.setItem('stamp_auth_token', this.authToken);
      localStorage.setItem('stamp_user_role', userRole);
      
      return userProfile;
    }
    
    // Handle other authentication attempts
    if (email !== DEFAULT_EMAIL) {
      throw new Error('Invalid email. Use: theophelosmadzinga@gmail.com');
    }
    
    if (password !== DEFAULT_PASSWORD) {
      throw new Error('Invalid password. Use: theo@117');
    }
    
    throw new Error('Authentication failed');
  }

  /**
   * Register function - creates default user accounts
   */
  async register(email: string, password: string, fullName: string, role: 'tenant' | 'landlord' = 'tenant', locationData?: any): Promise<UserProfile> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // For this system, we only allow registration with default credentials
    if (email === DEFAULT_EMAIL && password === DEFAULT_PASSWORD) {
      return this.login(email, password, role);
    }
    
    // For demo purposes, allow any registration but use default profile structure
    const userProfile: UserProfile = {
      id: role === 'landlord' ? 2 : 1,
      email: email,
      full_name: fullName,
      role: role,
      is_active: true,
      created_at: new Date().toISOString(),
      location: locationData
    };
    
    this.authToken = `mock_token_${Date.now()}`;
    this.currentUser = userProfile;
    
    // Save to localStorage
    localStorage.setItem('stamp_current_user', JSON.stringify(userProfile));
    localStorage.setItem('stamp_auth_token', this.authToken);
    localStorage.setItem('stamp_user_role', role);
    
    return userProfile;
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
    this.currentUser = null;
    this.authToken = null;
    
    // Clear localStorage
    localStorage.removeItem('stamp_current_user');
    localStorage.removeItem('stamp_auth_token');
    localStorage.removeItem('stamp_user_role');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!(this.currentUser && this.authToken);
  }

  /**
   * Get authentication token
   */
  getToken(): string | null {
    return this.authToken;
  }

  /**
   * Switch between tenant and landlord roles
   */
  async switchRole(role: 'tenant' | 'landlord'): Promise<UserProfile> {
    if (!this.isAuthenticated()) {
      throw new Error('User not authenticated');
    }

    const newProfile = role === 'landlord' ? DEFAULT_LANDLORD_PROFILE : DEFAULT_TENANT_PROFILE;
    this.currentUser = newProfile;
    
    // Update localStorage
    localStorage.setItem('stamp_current_user', JSON.stringify(newProfile));
    localStorage.setItem('stamp_user_role', role);
    
    return newProfile;
  }

  /**
   * Get default credentials (for demo/testing purposes)
   */
  getDefaultCredentials(): { email: string; password: string } {
    return {
      email: DEFAULT_EMAIL,
      password: DEFAULT_PASSWORD
    };
  }

  /**
   * Auto-login with default credentials
   */
  async autoLogin(role: 'tenant' | 'landlord' = 'tenant'): Promise<UserProfile> {
    return this.login(DEFAULT_EMAIL, DEFAULT_PASSWORD, role);
  }
}

// Export singleton instance
export const defaultAuthService = new DefaultAuthService();
export default defaultAuthService;