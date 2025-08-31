import { apiClient } from './client';

export interface LoyaltyAccount {
  id: number;
  user_id: number;
  points_balance: number;
  total_points_earned: number;
  tier: string;
  created_at: string;
  updated_at: string;
}

export interface LoyaltyTransaction {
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
  getMyAccount: (): Promise<LoyaltyAccount> => {
    return apiClient.get<LoyaltyAccount>('/loyalty/me');
  },

  // Get transaction history for the current user
  getMyTransactions: (params?: {
    page?: number;
    limit?: number;
    type?: string;
  }) => {
    return apiClient.get<{ transactions: LoyaltyTransaction[]; total: number }>(
      '/loyalty/me/transactions',
      { params }
    );
  },

  // Get a specific transaction by ID
  getTransaction: (id: number) => {
    return apiClient.get<LoyaltyTransaction>(`/loyalty/transactions/${id}`);
  },

  // Get points summary (total earned, redeemed, expired, etc.)
  getPointsSummary: () => {
    return apiClient.get<{
      total_earned: number;
      total_redeemed: number;
      total_expired: number;
      current_balance: number;
      points_expiring_soon: number;
      next_tier?: string;
      points_to_next_tier?: number;
    }>('/loyalty/me/summary');
  },

  // Get points history (grouped by month)
  getPointsHistory: (params?: {
    months?: number;
  }) => {
    type PointsHistoryItem = {
      month: string;
      points_earned: number;
      points_redeemed: number;
    };
    
    return apiClient.get<PointsHistoryItem[]>(
      '/loyalty/me/points/history',
      { params }
    );
  },
};
