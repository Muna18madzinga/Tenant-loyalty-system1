export interface LoyaltyAccount {
  points_balance: number;
  tier: string;
  points_to_next_tier: number;
}

export interface PointsSummary {
  total_earned: number;
  total_redeemed: number;
  current_balance: number;
  points_expiring_soon: number;
  next_expiry_date: string | null;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  points: number;
  type: 'earn' | 'redeem' | 'expire';
  status: 'pending' | 'completed' | 'cancelled';
}

export interface PaginatedTransactions {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
