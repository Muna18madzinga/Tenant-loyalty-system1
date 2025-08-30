import React from 'react';
import { 
  TrophyIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

interface PointsSummaryProps {
  totalEarned: number;
  totalRedeemed: number;
  currentBalance: number;
  nextTier?: string;
  pointsToNextTier?: number;
  className?: string;
  isLoading?: boolean;
}

const PointsSummary: React.FC<PointsSummaryProps> = ({
  totalEarned,
  totalRedeemed,
  currentBalance,
  nextTier,
  pointsToNextTier,
  className = '',
  isLoading = false,
}) => {
  // Format number with commas
  const formatNumber = (num: number) => num.toLocaleString();

  if (isLoading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Points Earned',
      value: formatNumber(totalEarned),
      icon: ArrowTrendingUpIcon,
      iconColor: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      name: 'Total Points Redeemed',
      value: formatNumber(totalRedeemed),
      icon: ArrowTrendingDownIcon,
      iconColor: 'text-red-500',
      bgColor: 'bg-red-50',
    },
    {
      name: 'Current Balance',
      value: formatNumber(currentBalance),
      icon: TrophyIcon,
      iconColor: 'text-yellow-500',
      bgColor: 'bg-yellow-50',
    },
    {
      name: 'Next Tier',
      value: nextTier || 'Max Tier',
      icon: SparklesIcon,
      iconColor: 'text-purple-500',
      bgColor: 'bg-purple-50',
      subtitle: pointsToNextTier !== undefined ? `${formatNumber(pointsToNextTier)} points needed` : 'You\'ve reached the top tier!',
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
              <p className="text-2xl font-semibold text-gray-900">
                {item.name === 'Next Tier' && pointsToNextTier !== undefined 
                  ? `${formatNumber(pointsToNextTier)}` 
                  : item.value}
              </p>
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
