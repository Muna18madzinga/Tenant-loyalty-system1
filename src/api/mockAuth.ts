import type { UserProfile, AuthResponse } from './auth';

// Mock users data
const mockUsers: UserProfile[] = [
  {
    id: 1,
    email: 'tenant@example.com',
    full_name: 'John Tenant',
    role: 'tenant',
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    email: 'landlord@example.com',
    full_name: 'Jane Landlord',
    role: 'landlord',
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    email: 'admin@example.com',
    full_name: 'Admin User',
    role: 'admin',
    is_active: true,
    created_at: new Date().toISOString()
  }
];

// Current user storage
let currentUser: UserProfile | null = null;

// Mock loyalty data
const mockLoyaltyData = {
  points: 1250,
  tier: 'Gold',
  nextTier: 'Platinum',
  pointsToNextTier: 250,
  progress: 83,
  transactions: [
    { id: 1, description: 'Monthly Rent', points: 100, date: '2025-08-15', type: 'earned' },
    { id: 2, description: 'Referral Bonus', points: 50, date: '2025-08-10', type: 'earned' },
    { id: 3, description: 'Free Coffee', points: -25, date: '2025-08-05', type: 'redeemed' },
  ]
};

// Mock authentication functions
export const mockAuthApi = {
  register: async (userData: { email: string; password: string; fullName: string; role: 'tenant' | 'landlord' }): Promise<UserProfile> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if user already exists
    if (mockUsers.find(u => u.email === userData.email)) {
      throw new Error('User already exists');
    }
    
    // Create new user
    const newUser: UserProfile = {
      id: mockUsers.length + 1,
      email: userData.email,
      full_name: userData.fullName,
      role: userData.role,
      is_active: true,
      created_at: new Date().toISOString()
    };
    
    mockUsers.push(newUser);
    return newUser;
  },
  login: async (credentials: { email: string; password: string }): Promise<AuthResponse> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Find user by email
    const user = mockUsers.find(u => u.email === credentials.email);
    
    // Simple password check (in real app, this would be properly hashed)
    if (user && credentials.password === 'password123') {
      currentUser = user;
      const token = `mock-jwt-token-${user.id}`;
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_id', user.id.toString());
      
      return {
        access_token: token,
        token_type: 'bearer',
        user_id: user.id
      };
    }
    
    throw new Error('Invalid credentials');
  },
  
  getProfile: async (): Promise<UserProfile> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (currentUser) {
      return currentUser;
    }
    
    // Try to get user from localStorage
    const userId = localStorage.getItem('user_id');
    if (userId) {
      const user = mockUsers.find(u => u.id === parseInt(userId));
      if (user) {
        currentUser = user;
        return user;
      }
    }
    
    throw new Error('User not found');
  },
  
  logout: (): void => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_id');
    currentUser = null;
  },
  
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('auth_token');
  },
  
  // Mock loyalty data
  getLoyaltyData: async () => mockLoyaltyData
};

export default mockAuthApi;
