import { v4 as uuidv4 } from 'uuid';

type AgeGroup = '18-24' | '25-34' | '35-44' | '45-54' | '55+';
type Profession = 'Professional' | 'Student' | 'Retired' | 'Self-Employed' | 'Other';
type FamilySize = '1' | '2' | '3' | '4' | '5+';
type LeaseStatus = 'new' | 'renewing' | 'ending_soon' | 'expired';
type Tier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
type FeedbackType = 'maintenance' | 'security' | 'billing' | 'general' | 'amenities';
type EventType = 'social' | 'workshop' | 'meeting' | 'holiday';

interface Tenant {
  id: string;
  name: string;
  email: string;
  ageGroup: AgeGroup;
  profession: Profession;
  familySize: FamilySize;
  leaseStart: string;
  leaseEnd: string;
  leaseStatus: LeaseStatus;
  engagementScore: number;
  points: number;
  tier: Tier;
  satisfactionScore: number;
  nps: number;
  lastPaymentDate: string;
  paymentStatus: 'on_time' | 'late' | 'overdue';
  complaints: number;
  eventsAttended: number;
  referrals: number;
}

interface Reward {
  id: string;
  name: string;
  points: number;
  redemptionCount: number;
  category: string;
}

interface Feedback {
  id: string;
  tenantId: string;
  type: FeedbackType;
  message: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  date: string;
  resolved: boolean;
}

interface Event {
  id: string;
  name: string;
  type: EventType;
  date: string;
  attendees: number;
  maxAttendees: number;
}

// Generate mock tenants
const generateMockTenants = (count: number): Tenant[] => {
  const tenants: Tenant[] = [];
  const professions: Profession[] = ['Professional', 'Student', 'Retired', 'Self-Employed', 'Other'];
  const ageGroups: AgeGroup[] = ['18-24', '25-34', '35-44', '45-54', '55+'];
  const familySizes: FamilySize[] = ['1', '2', '3', '4', '5+'];
  const tiers: Tier[] = ['Bronze', 'Silver', 'Gold', 'Platinum'];
  const leaseStatuses: LeaseStatus[] = ['new', 'renewing', 'ending_soon', 'expired'];
  
  for (let i = 0; i < count; i++) {
    const leaseStart = new Date();
    leaseStart.setMonth(leaseStart.getMonth() - Math.floor(Math.random() * 24));
    const leaseEnd = new Date(leaseStart);
    leaseEnd.setMonth(leaseEnd.getMonth() + 12);
    
    tenants.push({
      id: uuidv4(),
      name: `Tenant ${i + 1}`,
      email: `tenant${i + 1}@example.com`,
      ageGroup: ageGroups[Math.floor(Math.random() * ageGroups.length)],
      profession: professions[Math.floor(Math.random() * professions.length)],
      familySize: familySizes[Math.floor(Math.random() * familySizes.length)],
      leaseStart: leaseStart.toISOString(),
      leaseEnd: leaseEnd.toISOString(),
      leaseStatus: leaseStatuses[Math.floor(Math.random() * leaseStatuses.length)],
      engagementScore: Math.floor(Math.random() * 100),
      points: Math.floor(Math.random() * 5000),
      tier: tiers[Math.floor(Math.random() * tiers.length)] as Tier,
      satisfactionScore: Math.floor(Math.random() * 5) + 1,
      nps: Math.floor(Math.random() * 10) - 5, // NPS range: -5 to 5
      lastPaymentDate: new Date().toISOString(),
      paymentStatus: ['on_time', 'late', 'overdue'][Math.floor(Math.random() * 3)] as 'on_time' | 'late' | 'overdue',
      complaints: Math.floor(Math.random() * 5),
      eventsAttended: Math.floor(Math.random() * 10),
      referrals: Math.floor(Math.random() * 3)
    });
  }
  
  return tenants;
};

// Generate mock rewards
const generateMockRewards = (): Reward[] => [
  { id: '1', name: 'Free Month Rent', points: 5000, redemptionCount: 12, category: 'Rent' },
  { id: '2', name: 'Parking Spot', points: 1000, redemptionCount: 25, category: 'Parking' },
  { id: '3', name: 'Gym Membership', points: 800, redemptionCount: 18, category: 'Amenities' },
  { id: '4', name: 'Cleaning Service', points: 300, redemptionCount: 32, category: 'Services' },
  { id: '5', name: 'Grocery Voucher', points: 200, redemptionCount: 45, category: 'Shopping' },
];

// Generate mock feedback
const generateMockFeedback = (tenants: Tenant[], count: number): Feedback[] => {
  const feedbackTypes: FeedbackType[] = ['maintenance', 'security', 'billing', 'general', 'amenities'];
  const feedback: Feedback[] = [];
  
  for (let i = 0; i < count; i++) {
    const tenant = tenants[Math.floor(Math.random() * tenants.length)];
    const type = feedbackTypes[Math.floor(Math.random() * feedbackTypes.length)];
    const sentiment = ['positive', 'neutral', 'negative'][Math.floor(Math.random() * 3)] as 'positive' | 'neutral' | 'negative';
    
    feedback.push({
      id: uuidv4(),
      tenantId: tenant.id,
      type,
      message: `This is a ${sentiment} feedback about ${type} from ${tenant.name}`,
      sentiment,
      date: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
      resolved: Math.random() > 0.5
    });
  }
  
  return feedback;
};

// Generate mock events
const generateMockEvents = (count: number): Event[] => {
  const events: Event[] = [];
  const eventTypes: EventType[] = ['social', 'workshop', 'meeting', 'holiday'];
  
  for (let i = 0; i < count; i++) {
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const maxAttendees = [20, 30, 50, 100][Math.floor(Math.random() * 4)];
    
    events.push({
      id: uuidv4(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Event ${i + 1}`,
      type,
      date: new Date(Date.now() + Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
      attendees: Math.floor(Math.random() * maxAttendees),
      maxAttendees
    });
  }
  
  return events;
};

// Generate all mock data
const mockTenants = generateMockTenants(50);
const mockRewards = generateMockRewards();
const mockFeedback = generateMockFeedback(mockTenants, 100);
const mockEvents = generateMockEvents(10);

// Calculate dashboard metrics
const calculateDashboardMetrics = () => {
  const totalTenants = mockTenants.length;
  const activeTenants = mockTenants.filter(t => t.leaseStatus !== 'expired').length;
  const avgEngagementScore = Math.round(mockTenants.reduce((sum, t) => sum + t.engagementScore, 0) / totalTenants);
  const avgSatisfactionScore = Number((mockTenants.reduce((sum, t) => sum + t.satisfactionScore, 0) / totalTenants).toFixed(1));
  const avgNPS = Number((mockTenants.reduce((sum, t) => sum + t.nps, 0) / totalTenants).toFixed(1));
  const renewalRate = Math.round((mockTenants.filter(t => t.leaseStatus === 'renewing').length / totalTenants) * 100);
  const onTimePaymentRate = Math.round((mockTenants.filter(t => t.paymentStatus === 'on_time').length / totalTenants) * 100);
  
  // Calculate points statistics
  const totalPointsEarned = mockTenants.reduce((sum, t) => sum + t.points, 0);
  const totalPointsRedeemed = mockRewards.reduce((sum, r) => sum + (r.points * r.redemptionCount), 0);
  const redemptionRate = Math.round((totalPointsRedeemed / (totalPointsEarned || 1)) * 100);
  
  // Calculate tenant distribution by tier
  const tierDistribution = mockTenants.reduce((acc, t) => {
    acc[t.tier] = (acc[t.tier] || 0) + 1;
    return acc;
  }, {} as Record<Tier, number>);
  
  // Calculate feedback statistics
  const feedbackByType = mockFeedback.reduce((acc, f) => {
    acc[f.type] = (acc[f.type] || 0) + 1;
    return acc;
  }, {} as Record<FeedbackType, number>);
  
  const feedbackSentiment = mockFeedback.reduce((acc, f) => {
    acc[f.sentiment] = (acc[f.sentiment] || 0) + 1;
    return acc;
  }, {} as Record<'positive' | 'neutral' | 'negative', number>);
  
  return {
    overview: {
      totalTenants,
      activeTenants,
      avgEngagementScore,
      tenantDemographics: {
        ageGroups: mockTenants.reduce((acc, t) => {
          acc[t.ageGroup] = (acc[t.ageGroup] || 0) + 1;
          return acc;
        }, {} as Record<AgeGroup, number>),
        professions: mockTenants.reduce((acc, t) => {
          acc[t.profession] = (acc[t.profession] || 0) + 1;
          return acc;
        }, {} as Record<Profession, number>),
        familySizes: mockTenants.reduce((acc, t) => {
          acc[t.familySize] = (acc[t.familySize] || 0) + 1;
          return acc;
        }, {} as Record<FamilySize, number>)
      },
      leaseStatus: mockTenants.reduce((acc, t) => {
        acc[t.leaseStatus] = (acc[t.leaseStatus] || 0) + 1;
        return acc;
      }, {} as Record<LeaseStatus, number>)
    },
    loyalty: {
      totalPointsEarned,
      totalPointsRedeemed,
      redemptionRate,
      topRewards: [...mockRewards].sort((a, b) => b.redemptionCount - a.redemptionCount).slice(0, 5),
      tierDistribution,
      pointsByTier: mockTenants.reduce((acc, t) => {
        acc[t.tier] = (acc[t.tier] || 0) + t.points;
        return acc;
      }, {} as Record<Tier, number>)
    },
    satisfaction: {
      avgSatisfactionScore,
      nps: avgNPS,
      feedbackByType,
      feedbackSentiment,
      recentFeedback: [...mockFeedback].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)
    },
    retention: {
      renewalRate,
      avgTenure: '2.5', // Mock average tenure in years
      atRiskTenants: mockTenants.filter(t => t.leaseStatus === 'ending_soon' || t.complaints > 2).length,
      churnRate: 8, // Mock churn rate percentage
      leaseRenewalTrend: [65, 72, 68, 75, 78, 74, 80] // Mock trend data
    },
    community: {
      totalEvents: mockEvents.length,
      upcomingEvents: mockEvents.filter(e => new Date(e.date) > new Date()),
      avgEventAttendance: Math.round(mockEvents.reduce((sum, e) => sum + e.attendees, 0) / mockEvents.length),
      totalReferrals: mockTenants.reduce((sum, t) => sum + t.referrals, 0),
      topReferrers: [...mockTenants].sort((a, b) => b.referrals - a.referrals).slice(0, 5)
    },
    financial: {
      onTimePaymentRate,
      totalMonthlyRent: activeTenants * 1500, // Mock average rent
      revenueFromAddons: 12500, // Mock additional revenue
      discountRedemptions: mockRewards.reduce((sum, r) => sum + (r.redemptionCount * r.points * 0.1), 0), // Mock discount value
      paymentTrend: [95, 93, 94, 96, 95, 97, 96] // Mock payment trend data
    },
    leaderboard: {
      topEngaged: [...mockTenants].sort((a, b) => b.engagementScore - a.engagementScore).slice(0, 5),
      topPoints: [...mockTenants].sort((a, b) => b.points - a.points).slice(0, 5),
      mostReferrals: [...mockTenants].sort((a, b) => b.referrals - a.referrals).slice(0, 5)
    },
    alerts: [
      ...mockTenants
        .filter(t => t.leaseStatus === 'ending_soon')
        .map(t => ({
          id: `lease-${t.id}`,
          type: 'lease' as const,
          message: `Lease for ${t.name} is ending soon (${new Date(t.leaseEnd).toLocaleDateString()})`,
          priority: 'high' as const,
          date: t.leaseEnd
        })),
      ...mockTenants
        .filter(t => t.paymentStatus === 'overdue')
        .map(t => ({
          id: `payment-${t.id}`,
          type: 'payment' as const,
          message: `Overdue payment from ${t.name}`,
          priority: 'high' as const,
          date: t.lastPaymentDate
        })),
      ...mockTenants
        .filter(t => t.complaints > 2)
        .map(t => ({
          id: `complaint-${t.id}`,
          type: 'complaint' as const,
          message: `${t.name} has ${t.complaints} unresolved complaints`,
          priority: 'medium' as const,
          date: new Date().toISOString()
        }))
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  };
};

export const dashboardMetrics = calculateDashboardMetrics();

export const mockDashboardApi = {
  getDashboardMetrics: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return dashboardMetrics;
  },
  
  getTenants: async (page = 1, pageSize = 10) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return {
      data: mockTenants.slice(start, end),
      total: mockTenants.length,
      page,
      pageSize,
      totalPages: Math.ceil(mockTenants.length / pageSize)
    };
  },
  
  getFeedback: async (page = 1, pageSize = 10) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return {
      data: [...mockFeedback].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(start, end),
      total: mockFeedback.length,
      page,
      pageSize,
      totalPages: Math.ceil(mockFeedback.length / pageSize)
    };
  },
  
  getEvents: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockEvents;
  }
};

export default mockDashboardApi;
