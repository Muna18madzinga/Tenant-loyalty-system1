import apiClient from './client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  full_name: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user_id: number;
}

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  role: 'tenant' | 'admin';
  is_active: boolean;
  created_at: string;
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
    
    const { access_token, token_type, user_id } = response.data;
    localStorage.setItem('auth_token', access_token);
    
    return { access_token, token_type, user_id };
  },
  
  register: async (userData: RegisterData): Promise<UserProfile> => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },
  
  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
  
  logout: (): void => {
    localStorage.removeItem('auth_token');
  },
  
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('auth_token');
  },
  
  getAuthHeader: (): { Authorization: string } | {} => {
    const token = localStorage.getItem('auth_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  },
};
