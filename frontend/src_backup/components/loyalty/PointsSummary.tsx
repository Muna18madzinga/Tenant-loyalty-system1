import React from 'react';
import { 
  ArrowUpIcon, 
  ArrowDownIcon, 
  ClockIcon, 
  TrophyIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

interface PointsSummaryProps {
  totalEarned: number;
  totalRedeemed: number;
  currentBalance: number;
  pointsExpiringSoon?: number;
  nextExpiryDate?: string;
  className?: string;
}

const PointsSummary: React.FC<PointsSummaryProps> = ({
  totalEarned,
  totalRedeemed,
  currentBalance,
  pointsExpiringSoon = 0,
  nextExpiryDate,
  className = '',
}) => {
  // Format number with commas
  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  // Format date to a readable format
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const stats = [
    {
      name: 'Total Points Earned',
      value: formatNumber(totalEarned),
      icon: ArrowTrendingUpIcon,
      iconColor: 'text-green-500',
      bgColor: 'bg-green-100',
      trend: 'up',
    },
    {
      name: 'Total Points Redeemed',
      value: formatNumber(totalRedeemed),
      icon: ArrowTrendingDownIcon,
      iconColor: 'text-red-500',
      bgColor: 'bg-red-100',
      trend: 'down',
    },
    {
      name: 'Current Balance',
      value: formatNumber(currentBalance),
      icon: TrophyIcon,
      iconColor: 'text-yellow-500',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Points Expiring Soon',
      value: formatNumber(pointsExpiringSoon),
      icon: ClockIcon,
      iconColor: 'text-amber-500',
      bgColor: 'bg-amber-100',
      subtitle: nextExpiryDate ? `by ${formatDate(nextExpiryDate)}` : 'No expiring points',
    },
  ];

  return (
    <div className={`${className}`}>
      <h3 className="text-lg font-medium text-gray-900 mb-4">Points Overview</h3>
      <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.name}
            className="relative bg-white pt-5 px-4 pb-5 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
          >
            <dt>
              <div className="absolute rounded-md p-3">
                <item.icon className={`h-6 w-6 ${item.iconColor}`} aria-hidden="true" />
              </div>
              <p className="ml-16 text-sm font-medium text-gray-500 truncate">
                {item.name}
              </p>
            </dt>
            <dd className="ml-16 pb-3 flex items-baseline">
              <p className="text-2xl font-semibold text-gray-900">{item.value}</p>
              {item.trend === 'up' && (
                <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                  <ArrowUpIcon
                    className="self-center flex-shrink-0 h-4 w-4 text-green-500"
                    aria-hidden="true"
                  />
                  <span className="sr-only">Increased by</span>
                </div>
              )}
              {item.trend === 'down' && (
                <div className="ml-2 flex items-baseline text-sm font-semibold text-red-600">
                  <ArrowDownIcon
                    className="self-center flex-shrink-0 h-4 w-4 text-red-500"
                    aria-hidden="true"
                  />
                  <span className="sr-only">Decreased by</span>
                </div>
              )}
            </dd>
            {item.subtitle && (
              <div className="ml-16 text-xs text-gray-500">
                {item.subtitle}
              </div>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
};

export default PointsSummary;
