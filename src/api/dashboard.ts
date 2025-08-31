import { mockDashboardApi } from './mockDashboardData';

export interface DashboardMetrics {
  overview: {
    totalTenants: number;
    activeTenants: number;
    avgEngagementScore: number;
    tenantDemographics: {
      ageGroups: Record<string, number>;
      professions: Record<string, number>;
      familySizes: Record<string, number>;
    };
    leaseStatus: Record<string, number>;
  };
  loyalty: {
    totalPointsEarned: number;
    totalPointsRedeemed: number;
    redemptionRate: number;
    topRewards: Array<{
      id: string;
      name: string;
      points: number;
      redemptionCount: number;
      category: string;
    }>;
    tierDistribution: Record<string, number>;
    pointsByTier: Record<string, number>;
  };
  satisfaction: {
    avgSatisfactionScore: number;
    nps: number;
    feedbackByType: Record<string, number>;
    feedbackSentiment: Record<string, number>;
    recentFeedback: Array<{
      id: string;
      tenantId: string;
      type: string;
      message: string;
      sentiment: string;
      date: string;
      resolved: boolean;
    }>;
  };
  retention: {
    renewalRate: number;
    avgTenure: string;
    atRiskTenants: number;
    churnRate: number;
    leaseRenewalTrend: number[];
  };
  community: {
    totalEvents: number;
    upcomingEvents: Array<{
      id: string;
      name: string;
      type: string;
      date: string;
      attendees: number;
      maxAttendees: number;
    }>;
    avgEventAttendance: number;
    totalReferrals: number;
    topReferrers: Array<{
      id: string;
      name: string;
      referrals: number;
    }>;
  };
  financial: {
    onTimePaymentRate: number;
    totalMonthlyRent: number;
    revenueFromAddons: number;
    discountRedemptions: number;
    paymentTrend: number[];
  };
  leaderboard: {
    topEngaged: Array<{
      id: string;
      name: string;
      engagementScore: number;
    }>;
    topPoints: Array<{
      id: string;
      name: string;
      points: number;
    }>;
    mostReferrals: Array<{
      id: string;
      name: string;
      referrals: number;
    }>;
  };
  alerts: Array<{
    id: string;
    type: string;
    message: string;
    priority: 'low' | 'medium' | 'high';
    date: string;
  }>;
}

export const dashboardApi = {
  getMetrics: async (): Promise<DashboardMetrics> => {
    return mockDashboardApi.getDashboardMetrics();
  },
  
  // Add more methods as needed for real API integration
};

export default dashboardApi;
