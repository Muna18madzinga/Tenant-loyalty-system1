/**
 * AI Service for Real API Integration
 * Connects to the backend AI endpoints for customer analytics and insights
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1/ai-real';

// Configure axios defaults
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor for auth token if needed
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface CustomerAnalysis {
  customer_id: number;
  behavior_metrics: {
    total_transactions: number;
    avg_points_per_transaction: number;
    days_since_last_activity: number;
    account_age_days: number;
    activity_frequency: number;
    points_balance: number;
    total_points_earned: number;
    current_tier: string;
  };
  churn_risk: {
    probability: number;
    risk_level: string;
    confidence: number;
    factors: string[];
  };
  lifetime_value_prediction: {
    predicted_ltv: number;
    predicted_lifespan_months: number;
    monthly_point_earning: number;
    confidence: number;
    current_value: number;
  };
  customer_segment: {
    segment: string;
    description: string;
    confidence: number;
  };
  engagement_score: number;
  recommendations: Array<{
    type: string;
    priority: string;
    title: string;
    description: string;
    action: string;
    expected_impact: string;
  }>;
  analysis_timestamp: string;
}

export interface ChurnPrediction {
  customer_id: number;
  churn_probability: number;
  risk_level: string;
  confidence: number;
  factors: string[];
  recommendations: string[];
  analysis_date: string;
}

export interface LifetimeValuePrediction {
  customer_id: number;
  predicted_ltv: number;
  current_value: number;
  confidence: number;
  factors: {
    account_age_months: number;
    monthly_activity: number;
    current_tier: string;
    total_points_earned: number;
  };
  tier_impact: number;
  analysis_date: string;
}

export interface CustomerRecommendations {
  customer_id: number;
  total_recommendations: number;
  recommendations: Array<{
    type: string;
    priority: string;
    title: string;
    description: string;
    action: string;
    potential_value?: string;
    benefit?: string;
    expiry?: string;
  }>;
  generated_at: string;
}

export interface SegmentAnalytics {
  time_period: string;
  total_customers: number;
  new_customers_this_week: number;
  growth_rate: number;
  tier_distribution: {
    [key: string]: {
      count: number;
      percentage: number;
      avg_points_balance: number;
      avg_total_earned: number;
      estimated_ltv: number;
    };
  };
  insights: string[];
  analysis_date: string;
}

export interface TransactionHistory {
  customer_id: number;
  transactions: Array<{
    id: number;
    points: number;
    type: string;
    status: string;
    description: string;
    created_at: string;
    processed_at: string | null;
    reference_id: string;
  }>;
  total_count: number;
  returned_count: number;
  has_more: boolean;
}

export interface PointAwardResult {
  success: boolean;
  customer_id: number;
  points_awarded: number;
  reason: string;
  new_balance: number;
  total_earned: number;
  transaction_id: number;
  tier_upgraded: boolean;
  new_tier?: string;
  tier_message?: string;
  timestamp: string;
}

class AIService {
  /**
   * Get comprehensive AI analysis for a customer
   */
  async getCustomerAnalysis(customerId: number): Promise<CustomerAnalysis> {
    try {
      const response = await api.get(`/customers/${customerId}/analysis`);
      return response.data;
    } catch (error) {
      console.error('Error fetching customer analysis:', error);
      throw new Error('Failed to fetch customer analysis');
    }
  }

  /**
   * Get churn prediction for a customer
   */
  async getChurnPrediction(customerId: number): Promise<ChurnPrediction> {
    try {
      const response = await api.get(`/customers/${customerId}/churn-prediction`);
      return response.data;
    } catch (error) {
      console.error('Error fetching churn prediction:', error);
      throw new Error('Failed to fetch churn prediction');
    }
  }

  /**
   * Get lifetime value prediction for a customer
   */
  async getLifetimeValuePrediction(customerId: number): Promise<LifetimeValuePrediction> {
    try {
      const response = await api.get(`/customers/${customerId}/lifetime-value`);
      return response.data;
    } catch (error) {
      console.error('Error fetching LTV prediction:', error);
      throw new Error('Failed to fetch lifetime value prediction');
    }
  }

  /**
   * Get personalized recommendations for a customer
   */
  async getCustomerRecommendations(customerId: number): Promise<CustomerRecommendations> {
    try {
      const response = await api.get(`/customers/${customerId}/recommendations`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      throw new Error('Failed to fetch customer recommendations');
    }
  }

  /**
   * Get segment analytics
   */
  async getSegmentAnalytics(timePeriod: '7d' | '30d' | '90d' | '1y' = '30d'): Promise<SegmentAnalytics> {
    try {
      const response = await api.get(`/analytics/segments`, {
        params: { time_period: timePeriod }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching segment analytics:', error);
      throw new Error('Failed to fetch segment analytics');
    }
  }

  /**
   * Award points to a customer
   */
  async awardPoints(customerId: number, points: number, reason: string): Promise<PointAwardResult> {
    try {
      const response = await api.post(`/customers/${customerId}/award-points`, null, {
        params: { points, reason }
      });
      return response.data;
    } catch (error) {
      console.error('Error awarding points:', error);
      throw new Error('Failed to award points');
    }
  }

  /**
   * Get customer transaction history
   */
  async getTransactionHistory(
    customerId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<TransactionHistory> {
    try {
      const response = await api.get(`/customers/${customerId}/transaction-history`, {
        params: { limit, offset }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      throw new Error('Failed to fetch transaction history');
    }
  }

  /**
   * Get multiple customers' churn predictions (batch processing)
   */
  async getBatchChurnPredictions(customerIds: number[]): Promise<ChurnPrediction[]> {
    try {
      const promises = customerIds.map(id => this.getChurnPrediction(id));
      const results = await Promise.allSettled(promises);

      return results
        .filter((result): result is PromiseFulfilledResult<ChurnPrediction> =>
          result.status === 'fulfilled'
        )
        .map(result => result.value);
    } catch (error) {
      console.error('Error fetching batch churn predictions:', error);
      throw new Error('Failed to fetch batch churn predictions');
    }
  }

  /**
   * Search customers at risk of churning
   */
  async getHighRiskCustomers(limit: number = 20): Promise<ChurnPrediction[]> {
    try {
      // For now, we'll get segment analytics and simulate high-risk customers
      // In a real implementation, this would be a dedicated endpoint
      const mockHighRiskCustomers: ChurnPrediction[] = [];

      for (let i = 1; i <= limit; i++) {
        try {
          const prediction = await this.getChurnPrediction(i);
          if (prediction.risk_level === 'high') {
            mockHighRiskCustomers.push(prediction);
          }
        } catch {
          // Skip customers that don't exist
          continue;
        }

        if (mockHighRiskCustomers.length >= limit) break;
      }

      return mockHighRiskCustomers;
    } catch (error) {
      console.error('Error fetching high-risk customers:', error);
      throw new Error('Failed to fetch high-risk customers');
    }
  }

  /**
   * Format currency values
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  /**
   * Format percentage values
   */
  formatPercentage(value: number): string {
    return `${(value * 100).toFixed(1)}%`;
  }

  /**
   * Get risk level color
   */
  getRiskLevelColor(riskLevel: string): string {
    switch (riskLevel) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  }

  /**
   * Get priority color
   */
  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  }
}

// Export singleton instance
export const aiService = new AIService();
export default aiService;