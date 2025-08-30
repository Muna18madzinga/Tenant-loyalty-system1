import React from 'react';
import { TrophyIcon, SparklesIcon, ClockIcon, ArrowPathRoundedSquareIcon } from '@heroicons/react/24/outline';

interface PointsDisplayProps {
  points: number;
  tier: string;
  pointsToNextTier?: number;
  className?: string;
}

export const PointsDisplay: React.FC<PointsDisplayProps> = ({
  points,
  tier,
  pointsToNextTier,
  className = '',
}) => {
  // Function to get tier color based on tier name
  const getTierColor = (tierName: string) => {
    switch (tierName.toLowerCase()) {
      case 'bronze':
        return 'bg-amber-600';
      case 'silver':
        return 'bg-gray-400';
      case 'gold':
        return 'bg-yellow-500';
      case 'platinum':
        return 'bg-indigo-600';
      default:
        return 'bg-gray-600';
    }
  };

  // Function to format points with commas
  const formatPoints = (value: number) => {
    return value.toLocaleString();
  };

  return (
    <div className={`bg-white overflow-hidden shadow rounded-lg ${className}`}>
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-primary-500 rounded-md p-3">
            <TrophyIcon className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                Current Points Balance
              </dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">
                  {formatPoints(points)}
                </div>
                <div className="ml-2 flex items-baseline text-sm font-semibold text-primary-600">
                  <span className="sr-only">points</span>
                </div>
              </dd>
            </dl>
          </div>
        </div>
        
        <div className="mt-5">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span className="flex items-center">
              <SparklesIcon className="h-4 w-4 mr-1 text-amber-500" />
              Tier: {tier}
            </span>
            {pointsToNextTier !== undefined && pointsToNextTier > 0 && (
              <span className="flex items-center">
                <ArrowPathRoundedSquareIcon className="h-4 w-4 mr-1 text-primary-500" />
                {formatPoints(pointsToNextTier)} to next tier
              </span>
            )}
            {pointsToNextTier === 0 && (
              <span className="flex items-center text-green-600">
                <TrophyIcon className="h-4 w-4 mr-1" />
                Highest tier achieved!
              </span>
            )}
          </div>
          
          {pointsToNextTier !== undefined && pointsToNextTier > 0 && (
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className={`h-2.5 rounded-full ${getTierColor(tier)}`}
                style={{
                  width: `${Math.min(100, ((points / (points + pointsToNextTier)) * 100).toFixed(2))}%`
                }}
              ></div>
            </div>
          )}
          
          {pointsToNextTier !== undefined && pointsToNextTier > 0 && (
            <p className="mt-2 text-xs text-gray-500">
              You're {formatPoints(pointsToNextTier)} points away from the next tier
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PointsDisplay;
