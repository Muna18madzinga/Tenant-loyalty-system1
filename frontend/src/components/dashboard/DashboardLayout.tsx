import { useQuery } from '@tanstack/react-query';
import { dashboardApi, type DashboardMetrics } from '../../api/dashboard';
import { OverviewSection } from './sections/OverviewSection';
import { LoyaltySection } from './sections/LoyaltySection';
import { SatisfactionSection } from './sections/SatisfactionSection';
import { RetentionSection } from './sections/RetentionSection';
import { CommunitySection } from './sections/CommunitySection';
import { FinancialSection } from './sections/FinancialSection';
import { LeaderboardSection } from './sections/LeaderboardSection';
import { AlertsSection } from './sections/AlertsSection';
import { LoadingSpinner } from '../ui/LoadingSpinner';

export const DashboardLayout = () => {
  const { data: metrics, isLoading, error } = useQuery<DashboardMetrics>({
    queryKey: ['dashboard-metrics'],
    queryFn: () => dashboardApi.getMetrics(),
    refetchInterval: 300000, // Refetch every 5 minutes
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-600 bg-red-100 rounded-lg">
        Error loading dashboard data. Please try again later.
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="p-4 text-gray-600 bg-gray-100 rounded-lg">
        No data available.
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      {/* Alerts Section */}
      <AlertsSection alerts={metrics.alerts} />

      {/* Overview Section */}
      <OverviewSection data={metrics.overview} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Loyalty Section */}
        <div className="lg:col-span-2">
          <LoyaltySection data={metrics.loyalty} />
        </div>

        {/* Satisfaction Section */}
        <div>
          <SatisfactionSection data={metrics.satisfaction} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Retention Section */}
        <div>
          <RetentionSection data={metrics.retention} />
        </div>

        {/* Financial Section */}
        <div>
          <FinancialSection data={metrics.financial} />
        </div>
      </div>

      {/* Community Section */}
      <CommunitySection data={metrics.community} />

      {/* Leaderboard Section */}
      <LeaderboardSection data={metrics.leaderboard} />
    </div>
  );
};

// Re-export all section components for easier imports
export * from './sections/OverviewSection';
export * from './sections/LoyaltySection';
export * from './sections/SatisfactionSection';
export * from './sections/RetentionSection';
export * from './sections/CommunitySection';
export * from './sections/FinancialSection';
export * from './sections/LeaderboardSection';
export * from './sections/AlertsSection';
