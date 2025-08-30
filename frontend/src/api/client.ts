import axios from 'axios';

type AxiosConfig = {
  headers?: Record<string, string>;
  [key: string]: any;
};

const API_BASE_URL = 'http://localhost:8000/api/v1';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add a request interceptor to include the Firebase auth token
api.interceptors.request.use(
  (config) => {
    // For now, use localStorage token for compatibility with Python backend
    const token = localStorage.getItem('auth_token');
    if (token) {
      // Ensure headers exist
      if (!config.headers) {
        config.headers = {};
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized errors (e.g., token expired)
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Create a simpler API client that works with axios v1.11.0
export const apiClient = {
  get: async <T = any>(url: string, config?: AxiosConfig) => {
    const response = await api.get<T>(url, config);
    return response.data;
  },
  
  post: async <T = any>(url: string, data?: any, config?: AxiosConfig) => {
    const response = await api.post<T>(url, data, config);
    return response.data;
  },
  
  put: async <T = any>(url: string, data?: any, config?: AxiosConfig) => {
    const response = await api.put<T>(url, data, config);
    return response.data;
  },
  
  delete: async <T = any>(url: string, config?: AxiosConfig) => {
    const response = await api.delete<T>(url, config);
    return response.data;
  },
  
  patch: async <T = any>(url: string, data?: any, config?: AxiosConfig) => {
    const response = await api.patch<T>(url, data, config);
    return response.data;
  }
};

export default api;
