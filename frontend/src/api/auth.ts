import apiClient from './client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  full_name: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user_id: number;
}

export interface UserProfile {
  id: string | number; // Support both Firebase UID (string) and backend ID (number)
  email: string;
  full_name: string;
  role: 'tenant' | 'landlord' | 'admin';
  is_active: boolean;
  created_at: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const formData = new FormData();
    formData.append('username', credentials.email);
    formData.append('password', credentials.password);
    
    const response = await apiClient.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    const data = response.data as { access_token: string; token_type: string; user_id: number };
    const { access_token, token_type, user_id } = data;
    localStorage.setItem('auth_token', access_token);
    
    return { access_token, token_type, user_id };
  },
  
  register: async (userData: RegisterData): Promise<UserProfile> => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data as UserProfile;
  },
  
  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/auth/me');
    return response.data as UserProfile;
  },
  
  logout: (): void => {
    localStorage.removeItem('auth_token');
  },
  
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('auth_token');
  },
  
  getAuthHeader: (): { Authorization: string } | Record<string, never> => {
    const token = localStorage.getItem('auth_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  },
};
