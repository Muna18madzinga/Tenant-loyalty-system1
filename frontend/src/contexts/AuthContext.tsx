import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { type UserProfile } from '../api/auth';
import { firebaseAuthService } from '../services/firebaseAuth';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string, role?: 'tenant' | 'landlord') => Promise<void>;
  register: (email: string, password: string, fullName: string, role?: 'tenant' | 'landlord', locationData?: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  switchRole: (role: 'tenant' | 'landlord') => Promise<void>;
  autoLogin: (role?: 'tenant' | 'landlord') => Promise<void>;
  signInWithGoogle: (role?: 'tenant' | 'landlord') => Promise<void>;
  signInWithFacebook: (role?: 'tenant' | 'landlord') => Promise<void>;
  createTestUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Initialize the Firebase auth service
        await firebaseAuthService.initialize();

        // Check if user is authenticated
        if (firebaseAuthService.isAuthenticated()) {
          const userProfile = await firebaseAuthService.getProfile();
          setUser(userProfile);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Failed to initialize auth', error);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string, role?: 'tenant' | 'landlord') => {
    try {
      const userProfile = await firebaseAuthService.login(email, password, role);
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, fullName: string, role: 'tenant' | 'landlord' = 'tenant', locationData?: any) => {
    try {
      const userProfile = await firebaseAuthService.register(email, password, fullName, role, locationData);
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Registration failed', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await firebaseAuthService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed', error);
      // Force update state even if logout fails
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const switchRole = async (role: 'tenant' | 'landlord') => {
    try {
      const userProfile = await firebaseAuthService.switchRole(role);
      setUser(userProfile);
    } catch (error) {
      console.error('Role switch failed', error);
      throw error;
    }
  };

  const autoLogin = async (role: 'tenant' | 'landlord' = 'tenant') => {
    try {
      const userProfile = await firebaseAuthService.autoLogin(role);
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Auto-login failed', error);
      throw error;
    }
  };

  const signInWithGoogle = async (role?: 'tenant' | 'landlord') => {
    try {
      const userProfile = await firebaseAuthService.signInWithGoogle(role);
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Google sign-in failed', error);
      throw error;
    }
  };

  const signInWithFacebook = async (role?: 'tenant' | 'landlord') => {
    try {
      const userProfile = await firebaseAuthService.signInWithFacebook(role);
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Facebook sign-in failed', error);
      throw error;
    }
  };

  const createTestUsers = async () => {
    try {
      await firebaseAuthService.createTestUsers();
    } catch (error) {
      console.error('Failed to create test users', error);
      throw error;
    }
  };

  // Function to fetch the current user's profile
  const fetchUser = async () => {
    try {
      const userProfile = await firebaseAuthService.getProfile();
      setUser(userProfile);
      setIsAuthenticated(true);
      return userProfile;
    } catch (error) {
      console.error('Failed to fetch user profile', error);
      await logout();
      throw error;
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    switchRole,
    autoLogin,
    signInWithGoogle,
    signInWithFacebook,
    createTestUsers,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
