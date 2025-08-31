import { apiClient } from './client';

interface LoyaltyAccount {
  id: number;
  user_id: number;
  points_balance: number;
  total_points_earned: number;
  tier: string;
  created_at: string;
  updated_at: string;
}

interface LoyaltyTransaction {
  id: number;
  account_id: number;
  points: number;
  transaction_type: 'earn' | 'redeem' | 'adjustment' | 'expiry';
  description: string;
  reference_id?: string;
  created_at: string;
  updated_at: string;
}

export const loyaltyApi = {
  // Get the current user's loyalty account
  getMyAccount: async (): Promise<LoyaltyAccount> => {
    const response = await apiClient.get('/loyalty/me');
    return response.data;
  },

  // Get transaction history for the current user
  getMyTransactions: async (params?: {
    page?: number;
    limit?: number;
    type?: string;
  }): Promise<{ transactions: LoyaltyTransaction[]; total: number }> => {
    const response = await apiClient.get('/loyalty/me/transactions', { params });
    return response.data;
  },

  // Get a specific transaction by ID
  getTransaction: async (id: number): Promise<LoyaltyTransaction> => {
    const response = await apiClient.get(`/loyalty/transactions/${id}`);
    return response.data;
  },

  // Get points summary (total earned, redeemed, expired, etc.)
  getPointsSummary: async (): Promise<{
    total_earned: number;
    total_redeemed: number;
    total_expired: number;
    current_balance: number;
    next_expiry_date?: string;
    points_expiring_soon: number;
  }> => {
    const response = await apiClient.get('/loyalty/me/points/summary');
    return response.data;
  },

  // Get points history (grouped by month)
  getPointsHistory: async (params?: {
    months?: number;
  }): Promise<Array<{ month: string; points_earned: number; points_redeemed: number }>> => {
    const response = await apiClient.get('/loyalty/me/points/history', { params });
    return response.data;
  },
};
