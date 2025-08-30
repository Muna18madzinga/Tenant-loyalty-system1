import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { type UserProfile } from '../api/auth';
import { pythonBackendAuthService } from '../services/pythonBackendAuth';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, role?: 'tenant' | 'landlord', locationData?: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Initialize the bridge service
        await pythonBackendAuthService.initialize();
        
        // Check if user is authenticated
        if (pythonBackendAuthService.isAuthenticated()) {
          const userProfile = await pythonBackendAuthService.getProfile();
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

  const login = async (email: string, password: string) => {
    try {
      const userProfile = await pythonBackendAuthService.login(email, password);
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, fullName: string, role: 'tenant' | 'landlord' = 'tenant', locationData?: any) => {
    try {
      const userProfile = await pythonBackendAuthService.register(email, password, fullName, role, locationData);
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Registration failed', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await pythonBackendAuthService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed', error);
      // Force update state even if logout fails
      setUser(null);
      setIsAuthenticated(false);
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
    checkAuth: fetchUser,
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
