import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { paymentService } from '../services/paymentService';
import type { PaymentMethod, PaymentTransaction, BillingSettings } from '../services/paymentService';

// User State
interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'tenant' | 'landlord';
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  dateOfBirth?: string;
  memberSince: string;
  tier: string;
  totalPoints: number;
  lifetimePoints: number;
}

interface UserState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  setProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
}

// Payment State
interface PaymentState {
  paymentMethods: PaymentMethod[];
  paymentHistory: PaymentTransaction[];
  billingSettings: BillingSettings | null;
  isProcessingPayment: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchPaymentMethods: () => Promise<void>;
  addPaymentMethod: (cardData: any) => Promise<void>;
  removePaymentMethod: (id: string) => Promise<void>;
  processPayment: (paymentData: any) => Promise<void>;
  fetchPaymentHistory: () => Promise<void>;
  fetchBillingSettings: () => Promise<void>;
  updateBillingSettings: (settings: Partial<BillingSettings>) => Promise<void>;
}

// Dashboard State
interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  submittedDate: string;
  completedDate?: string;
}

interface DashboardState {
  maintenanceRequests: MaintenanceRequest[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchMaintenanceRequests: () => Promise<void>;
  submitMaintenanceRequest: (request: Omit<MaintenanceRequest, 'id' | 'submittedDate'>) => Promise<void>;
  updateMaintenanceRequest: (id: string, updates: Partial<MaintenanceRequest>) => Promise<void>;
}

// Notifications State
interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  
  // Actions
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

// Combined Store
interface AppState {
  user: UserState;
  payment: PaymentState;
  dashboard: DashboardState;
  notifications: NotificationState;
}

// Create User Store
export const useUserStore = create<UserState>()(
  devtools(
    persist(
      (set, get) => ({
        profile: null,
        isLoading: false,
        error: null,

        setProfile: (profile) => set({ profile }),

        updateProfile: async (updates) => {
          set({ isLoading: true, error: null });
          try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const currentProfile = get().profile;
            if (currentProfile) {
              const updatedProfile = { ...currentProfile, ...updates };
              set({ profile: updatedProfile, isLoading: false });
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
          }
        },

        clearProfile: () => set({ profile: null, error: null }),
      }),
      {
        name: 'user-storage',
        partialize: (state) => ({ profile: state.profile }),
      }
    )
  )
);

// Create Payment Store
export const usePaymentStore = create<PaymentState>()(
  devtools((set, get) => ({
    paymentMethods: [],
    paymentHistory: [],
    billingSettings: null,
    isProcessingPayment: false,
    isLoading: false,
    error: null,

    fetchPaymentMethods: async () => {
      set({ isLoading: true, error: null });
      try {
        const methods = await paymentService.getPaymentMethods();
        set({ paymentMethods: methods, isLoading: false });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },

    addPaymentMethod: async (cardData) => {
      set({ isLoading: true, error: null });
      try {
        const newMethod = await paymentService.addPaymentMethod(cardData);
        const currentMethods = get().paymentMethods;
        set({ 
          paymentMethods: [...currentMethods, newMethod], 
          isLoading: false 
        });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
        throw error;
      }
    },

    removePaymentMethod: async (id) => {
      set({ isLoading: true, error: null });
      try {
        await paymentService.removePaymentMethod(id);
        const currentMethods = get().paymentMethods;
        set({ 
          paymentMethods: currentMethods.filter(method => method.id !== id),
          isLoading: false 
        });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
        throw error;
      }
    },

    processPayment: async (paymentData) => {
      set({ isProcessingPayment: true, error: null });
      try {
        const transaction = await paymentService.processPayment(paymentData);
        const currentHistory = get().paymentHistory;
        set({ 
          paymentHistory: [transaction, ...currentHistory],
          isProcessingPayment: false 
        });
      } catch (error) {
        set({ error: (error as Error).message, isProcessingPayment: false });
        throw error;
      }
    },

    fetchPaymentHistory: async () => {
      set({ isLoading: true, error: null });
      try {
        const history = await paymentService.getPaymentHistory();
        set({ paymentHistory: history, isLoading: false });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },

    fetchBillingSettings: async () => {
      set({ isLoading: true, error: null });
      try {
        const settings = await paymentService.getBillingSettings();
        set({ billingSettings: settings, isLoading: false });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },

    updateBillingSettings: async (updates) => {
      set({ isLoading: true, error: null });
      try {
        const updatedSettings = await paymentService.updateBillingSettings(updates);
        set({ billingSettings: updatedSettings, isLoading: false });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
        throw error;
      }
    },
  }))
);

// Create Dashboard Store
export const useDashboardStore = create<DashboardState>()(
  devtools((set, get) => ({
    maintenanceRequests: [],
    isLoading: false,
    error: null,

    fetchMaintenanceRequests: async () => {
      set({ isLoading: true, error: null });
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock data
        const requests: MaintenanceRequest[] = [
          {
            id: '1',
            title: 'Kitchen faucet repair',
            description: 'The kitchen faucet is leaking and needs repair',
            priority: 'medium',
            status: 'completed',
            submittedDate: '2024-02-15',
            completedDate: '2024-02-18'
          },
          {
            id: '2',
            title: 'Air conditioning service',
            description: 'AC unit not cooling properly',
            priority: 'high',
            status: 'in_progress',
            submittedDate: '2024-02-20'
          }
        ];
        
        set({ maintenanceRequests: requests, isLoading: false });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
      }
    },

    submitMaintenanceRequest: async (requestData) => {
      set({ isLoading: true, error: null });
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const newRequest: MaintenanceRequest = {
          ...requestData,
          id: Date.now().toString(),
          status: 'pending',
          submittedDate: new Date().toISOString().split('T')[0]
        };
        
        const currentRequests = get().maintenanceRequests;
        set({ 
          maintenanceRequests: [newRequest, ...currentRequests],
          isLoading: false 
        });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
        throw error;
      }
    },

    updateMaintenanceRequest: async (id, updates) => {
      set({ isLoading: true, error: null });
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const currentRequests = get().maintenanceRequests;
        const updatedRequests = currentRequests.map(request => 
          request.id === id ? { ...request, ...updates } : request
        );
        
        set({ maintenanceRequests: updatedRequests, isLoading: false });
      } catch (error) {
        set({ error: (error as Error).message, isLoading: false });
        throw error;
      }
    },
  }))
);

// Create Notification Store
export const useNotificationStore = create<NotificationState>()(
  devtools(
    persist(
      (set, get) => ({
        notifications: [],
        unreadCount: 0,

        addNotification: (notificationData) => {
          const notification: Notification = {
            ...notificationData,
            id: Date.now().toString(),
            timestamp: Date.now(),
            isRead: false
          };
          
          const currentNotifications = get().notifications;
          const newNotifications = [notification, ...currentNotifications];
          const unreadCount = newNotifications.filter(n => !n.isRead).length;
          
          set({ 
            notifications: newNotifications,
            unreadCount 
          });
        },

        markAsRead: (id) => {
          const currentNotifications = get().notifications;
          const updatedNotifications = currentNotifications.map(n => 
            n.id === id ? { ...n, isRead: true } : n
          );
          const unreadCount = updatedNotifications.filter(n => !n.isRead).length;
          
          set({ 
            notifications: updatedNotifications,
            unreadCount 
          });
        },

        markAllAsRead: () => {
          const currentNotifications = get().notifications;
          const updatedNotifications = currentNotifications.map(n => ({ ...n, isRead: true }));
          
          set({ 
            notifications: updatedNotifications,
            unreadCount: 0 
          });
        },

        removeNotification: (id) => {
          const currentNotifications = get().notifications;
          const filteredNotifications = currentNotifications.filter(n => n.id !== id);
          const unreadCount = filteredNotifications.filter(n => !n.isRead).length;
          
          set({ 
            notifications: filteredNotifications,
            unreadCount 
          });
        },

        clearAllNotifications: () => {
          set({ notifications: [], unreadCount: 0 });
        },
      }),
      {
        name: 'notifications-storage',
        partialize: (state) => ({ notifications: state.notifications, unreadCount: state.unreadCount }),
      }
    )
  )
);

// Export combined store hook
export const useAppStore = () => ({
  user: useUserStore(),
  payment: usePaymentStore(),
  dashboard: useDashboardStore(),
  notifications: useNotificationStore(),
});