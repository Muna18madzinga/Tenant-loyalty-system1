import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  TrophyIcon,
  FireIcon,
  CalendarIcon,
  ClockIcon,
  StarIcon,
  BoltIcon,
  SparklesIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChevronRightIcon,
  GiftIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface Challenge {
  id: number;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'milestone';
  difficulty: 'easy' | 'medium' | 'hard';
  reward: number;
  progress: number;
  target: number;
  status: 'active' | 'completed' | 'locked';
  expiresAt?: string;
  icon: 'fire' | 'star' | 'bolt' | 'gift' | 'dollar' | 'trophy';
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  category: 'loyalty' | 'social' | 'spending' | 'engagement';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  unlockedAt?: string;
  progress: number;
  target: number;
  reward: number;
  isUnlocked: boolean;
}

const ChallengesPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'challenges' | 'achievements'>('challenges');

  // Mock challenges data
  const [challenges] = useState<Challenge[]>([
    {
      id: 1,
      title: 'Daily Check-in',
      description: 'Open the app and check your points',
      type: 'daily',
      difficulty: 'easy',
      reward: 10,
      progress: 1,
      target: 1,
      status: 'completed',
      icon: 'fire'
    },
    {
      id: 2,
      title: 'Weekly Spender',
      description: 'Make 3 purchases this week',
      type: 'weekly',
      difficulty: 'medium',
      reward: 150,
      progress: 2,
      target: 3,
      status: 'active',
      expiresAt: '2024-02-04',
      icon: 'dollar'
    },
    {
      id: 3,
      title: 'Loyalty Streak',
      description: 'Maintain a 7-day activity streak',
      type: 'weekly',
      difficulty: 'medium',
      reward: 200,
      progress: 5,
      target: 7,
      status: 'active',
      expiresAt: '2024-02-02',
      icon: 'bolt'
    },
    {
      id: 4,
      title: 'Social Butterfly',
      description: 'Refer 2 friends this month',
      type: 'monthly',
      difficulty: 'hard',
      reward: 500,
      progress: 1,
      target: 2,
      status: 'active',
      expiresAt: '2024-02-29',
      icon: 'star'
    },
    {
      id: 5,
      title: 'Big Spender',
      description: 'Spend over $500 in total',
      type: 'milestone',
      difficulty: 'hard',
      reward: 1000,
      progress: 350,
      target: 500,
      status: 'active',
      icon: 'trophy'
    }
  ]);

  // Mock achievements data
  const [achievements] = useState<Achievement[]>([
    {
      id: 1,
      title: 'First Steps',
      description: 'Complete your first purchase',
      category: 'loyalty',
      tier: 'bronze',
      unlockedAt: '2024-01-15',
      progress: 1,
      target: 1,
      reward: 50,
      isUnlocked: true
    },
    {
      id: 2,
      title: 'Loyal Customer',
      description: 'Make 10 purchases',
      category: 'loyalty',
      tier: 'silver',
      unlockedAt: '2024-01-25',
      progress: 10,
      target: 10,
      reward: 200,
      isUnlocked: true
    },
    {
      id: 3,
      title: 'Social Ambassador',
      description: 'Refer 5 friends successfully',
      category: 'social',
      tier: 'gold',
      progress: 3,
      target: 5,
      reward: 500,
      isUnlocked: false
    },
    {
      id: 4,
      title: 'High Roller',
      description: 'Spend $1000 in a single month',
      category: 'spending',
      tier: 'platinum',
      progress: 750,
      target: 1000,
      reward: 1000,
      isUnlocked: false
    },
    {
      id: 5,
      title: 'Engagement Master',
      description: 'Use the app for 30 consecutive days',
      category: 'engagement',
      tier: 'gold',
      progress: 22,
      target: 30,
      reward: 300,
      isUnlocked: false
    }
  ]);

  const getIcon = (iconType: string) => {
    switch (iconType) {
      case 'fire': return FireIcon;
      case 'star': return StarIcon;
      case 'bolt': return BoltIcon;
      case 'gift': return GiftIcon;
      case 'dollar': return CurrencyDollarIcon;
      case 'trophy': return TrophyIcon;
      default: return StarIcon;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'silver': return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'gold': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'platinum': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const formatTimeRemaining = (expiresAt?: string) => {
    if (!expiresAt) return null;
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return 'Expired';
    if (days === 0) return 'Expires today';
    if (days === 1) return '1 day left';
    return `${days} days left`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const completedChallenges = challenges.filter(c => c.status === 'completed').length;
  const activeChallenges = challenges.filter(c => c.status === 'active').length;
  const unlockedAchievements = achievements.filter(a => a.isUnlocked).length;
  const totalPointsFromChallenges = challenges.filter(c => c.status === 'completed').reduce((sum, c) => sum + c.reward, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between animate-fade-in">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Challenges & Achievements</h1>
              <p className="text-gray-600">Complete challenges and unlock achievements to earn extra rewards</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Badge className="px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200">
                <TrophyIcon className="h-4 w-4 mr-2" />
                {totalPointsFromChallenges} Points Earned
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gray-200 bg-white">
          <nav className="-mb-px flex space-x-8">
            {[
              { key: 'challenges', label: 'Active Challenges', icon: FireIcon },
              { key: 'achievements', label: 'Achievements', icon: TrophyIcon }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="animate-scale-in" style={{ animationDelay: '200ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Active Challenges</p>
                  <p className="text-3xl font-bold text-gray-900">{activeChallenges}</p>
                </div>
                <div className="p-3 rounded-full bg-blue-50">
                  <FireIcon className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '300ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Completed</p>
                  <p className="text-3xl font-bold text-gray-900">{completedChallenges}</p>
                </div>
                <div className="p-3 rounded-full bg-green-50">
                  <CheckCircleIcon className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '400ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Achievements</p>
                  <p className="text-3xl font-bold text-gray-900">{unlockedAchievements}/{achievements.length}</p>
                </div>
                <div className="p-3 rounded-full bg-purple-50">
                  <TrophyIcon className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '500ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Challenge Points</p>
                  <p className="text-3xl font-bold text-gray-900">{totalPointsFromChallenges}</p>
                </div>
                <div className="p-3 rounded-full bg-orange-50">
                  <StarIcon className="h-8 w-8 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {activeTab === 'challenges' && (
          <div className="space-y-6">
            {/* Challenge Categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {challenges.map((challenge) => {
                const IconComponent = getIcon(challenge.icon);
                const progressPercentage = (challenge.progress / challenge.target) * 100;
                
                return (
                  <Card 
                    key={challenge.id} 
                    className={`transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-scale-in ${
                      challenge.status === 'completed' ? 'bg-green-50 border-green-200' : 
                      challenge.status === 'locked' ? 'bg-gray-50 border-gray-200 opacity-60' : ''
                    }`}
                    style={{ animationDelay: `${600 + challenge.id * 100}ms` }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${
                            challenge.status === 'completed' ? 'bg-green-100' :
                            challenge.status === 'locked' ? 'bg-gray-100' : 'bg-blue-100'
                          }`}>
                            <IconComponent className={`h-6 w-6 ${
                              challenge.status === 'completed' ? 'text-green-600' :
                              challenge.status === 'locked' ? 'text-gray-400' : 'text-blue-600'
                            }`} />
                          </div>
                          <div>
                            <Badge className={`text-xs border ${getDifficultyColor(challenge.difficulty)}`}>
                              {challenge.difficulty}
                            </Badge>
                            <Badge className="text-xs ml-2 border border-gray-200 text-gray-600 bg-gray-50">
                              {challenge.type}
                            </Badge>
                          </div>
                        </div>
                        {challenge.status === 'completed' && (
                          <CheckCircleIcon className="h-6 w-6 text-green-500" />
                        )}
                        {challenge.status === 'locked' && (
                          <XCircleIcon className="h-6 w-6 text-gray-400" />
                        )}
                      </div>

                      <h3 className="font-semibold text-gray-900 mb-2">{challenge.title}</h3>
                      <p className="text-sm text-gray-600 mb-4">{challenge.description}</p>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-medium">{challenge.progress}/{challenge.target}</span>
                        </div>
                        
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${
                              challenge.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-green-600">
                            <StarIcon className="h-4 w-4 mr-1" />
                            {challenge.reward} points
                          </div>
                          {challenge.expiresAt && (
                            <div className="text-xs text-gray-500">
                              <ClockIcon className="h-3 w-3 inline mr-1" />
                              {formatTimeRemaining(challenge.expiresAt)}
                            </div>
                          )}
                        </div>
                      </div>

                      {challenge.status === 'completed' && (
                        <Button className="w-full mt-4 bg-green-600 hover:bg-green-700" disabled>
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Completed
                        </Button>
                      )}
                      {challenge.status === 'active' && (
                        <Button className="w-full mt-4" variant="outline">
                          View Progress
                          <ChevronRightIcon className="h-4 w-4 ml-2" />
                        </Button>
                      )}
                      {challenge.status === 'locked' && (
                        <Button className="w-full mt-4" disabled variant="outline">
                          Locked
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="space-y-6">
            {/* Achievement Categories */}
            <div className="grid grid-cols-1 gap-4">
              {achievements.map((achievement) => (
                <Card 
                  key={achievement.id}
                  className={`transition-all duration-300 hover:shadow-lg animate-fade-in ${
                    achievement.isUnlocked ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' : ''
                  }`}
                  style={{ animationDelay: `${600 + achievement.id * 100}ms` }}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className={`p-4 rounded-full ${
                        achievement.isUnlocked ? 'bg-yellow-100' : 'bg-gray-100'
                      }`}>
                        <TrophyIcon className={`h-8 w-8 ${
                          achievement.isUnlocked ? 'text-yellow-600' : 'text-gray-400'
                        }`} />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">{achievement.title}</h3>
                          <Badge className={`border ${getTierColor(achievement.tier)}`}>
                            {achievement.tier}
                          </Badge>
                          {achievement.isUnlocked && (
                            <SparklesIcon className="h-5 w-5 text-yellow-500" />
                          )}
                        </div>
                        
                        <p className="text-gray-600 mb-3">{achievement.description}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="text-sm">
                              <span className="text-gray-600">Progress: </span>
                              <span className="font-medium">{achievement.progress}/{achievement.target}</span>
                            </div>
                            <div className="flex items-center text-sm text-green-600">
                              <StarIcon className="h-4 w-4 mr-1" />
                              {achievement.reward} points
                            </div>
                          </div>
                          
                          {achievement.isUnlocked && achievement.unlockedAt && (
                            <div className="text-sm text-gray-500">
                              Unlocked {formatDate(achievement.unlockedAt)}
                            </div>
                          )}
                        </div>

                        {!achievement.isUnlocked && (
                          <div className="mt-3">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Weekly Challenges Spotlight */}
        {activeTab === 'challenges' && (
          <Card className="mt-8 animate-fade-in" style={{ animationDelay: '1000ms' }}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CalendarIcon className="h-5 w-5 mr-2" />
                This Week's Special Challenges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-purple-900">Double Points Weekend</h4>
                    <Badge className="text-purple-700 bg-purple-100 border border-purple-300">
                      Limited Time
                    </Badge>
                  </div>
                  <p className="text-sm text-purple-700 mb-3">
                    Earn 2x points on all purchases this weekend
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-purple-600">
                      <ClockIcon className="h-4 w-4 inline mr-1" />
                      2 days left
                    </span>
                    <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                      Learn More
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-green-900">Community Challenge</h4>
                    <Badge className="text-green-700 bg-green-100 border border-green-300">
                      Team Event
                    </Badge>
                  </div>
                  <p className="text-sm text-green-700 mb-3">
                    Help reach 10,000 community purchases this month
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-green-600">
                      7,234 / 10,000 purchases
                    </span>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                      Contribute
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default ChallengesPage;