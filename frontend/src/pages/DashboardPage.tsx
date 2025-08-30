import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { 
  UserGroupIcon, 
  ArrowTrendingUpIcon,
  StarIcon,
  GiftIcon,
  ClockIcon,
  BellIcon,
  Bars3Icon,
  XMarkIcon,
  TrophyIcon,
  HomeIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  WrenchScrewdriverIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  BuildingOfficeIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';

// Mock data for demonstration
const mockStats = [
  {
    title: 'Total Points',
    value: 2547,
    change: '+12%',
    trend: 'up',
    icon: StarIcon,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
  },
  {
    title: 'Rewards Earned',
    value: 23,
    change: '+5',
    trend: 'up',
    icon: GiftIcon,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
  {
    title: 'Active Challenges',
    value: 7,
    change: '2 new',
    trend: 'neutral',
    icon: ArrowTrendingUpIcon,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    title: 'Days Active',
    value: 45,
    change: '5 streak',
    trend: 'up',
    icon: ClockIcon,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
  },
];

const recentActivities = [
  { id: 1, action: 'Earned 50 points', description: 'Monthly payment completed', time: '2 hours ago', type: 'points' },
  { id: 2, action: 'Redeemed reward', description: 'Coffee shop discount used', time: '1 day ago', type: 'reward' },
  { id: 3, action: 'Challenge completed', description: 'Early payment bonus', time: '3 days ago', type: 'challenge' },
  { id: 4, action: 'Earned 25 points', description: 'Referral bonus received', time: '1 week ago', type: 'points' },
];

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            </div>
            
            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <XMarkIcon className="h-6 w-6" />
                ) : (
                  <Bars3Icon className="h-6 w-6" />
                )}
              </Button>
            </div>

            {/* Desktop user info */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-700 font-medium text-sm">
                    {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-700 font-medium text-sm">
                    {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.full_name?.split(' ')[0] || 'User'}! <span className="animate-bounce-gentle inline-block">👋</span>
          </h2>
          <p className="text-gray-600">Here's what's happening with your Stamp account today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {mockStats.map((stat, index) => (
            <Card 
              key={index} 
              className="overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 animate-scale-in group cursor-pointer"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      <AnimatedCounter 
                        end={stat.value} 
                        duration={1500}
                        className="text-2xl font-bold text-gray-900"
                      />
                    </p>
                    <div className="flex items-center mt-2">
                      <Badge 
                        variant={stat.trend === 'up' ? 'default' : 'secondary'} 
                        className="text-xs"
                      >
                        {stat.change}
                      </Badge>
                    </div>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className={`h-6 w-6 ${stat.color} group-hover:animate-pulse-gentle`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2 animate-slide-in-left">
            <Card className="h-fit hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold flex items-center">
                  <ClockIcon className="h-5 w-5 mr-2 text-gray-600" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-200">
                  {recentActivities.map((activity, index) => (
                    <div 
                      key={activity.id} 
                      className="p-6 hover:bg-gray-50 hover:scale-[1.02] transition-all duration-200 animate-fade-in"
                      style={{ animationDelay: `${600 + (index * 100)}ms` }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 mb-1">{activity.action}</p>
                          <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                          <p className="text-xs text-gray-500">{activity.time}</p>
                        </div>
                        <Badge 
                          variant={activity.type === 'points' ? 'default' : 'secondary'}
                          className="ml-2"
                        >
                          {activity.type}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6 animate-slide-in-right">
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link to="/loyalty">
                  <Button className="w-full justify-start hover:scale-105 transition-all duration-200 group" variant="outline">
                    <StarIcon className="h-4 w-4 mr-2 group-hover:text-yellow-500 transition-colors" />
                    View My Rewards
                  </Button>
                </Link>
                <Button className="w-full justify-start hover:scale-105 transition-all duration-200 group" variant="outline">
                  <GiftIcon className="h-4 w-4 mr-2 group-hover:text-green-500 transition-colors" />
                  Redeem Points
                </Button>
                <Button className="w-full justify-start hover:scale-105 transition-all duration-200 group" variant="outline">
                  <UserGroupIcon className="h-4 w-4 mr-2 group-hover:text-blue-500 transition-colors" />
                  Refer Friends
                </Button>
                <Button className="w-full justify-start hover:scale-105 transition-all duration-200 group" variant="outline">
                  <ArrowTrendingUpIcon className="h-4 w-4 mr-2 group-hover:text-purple-500 transition-colors" />
                  View Challenges
                </Button>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center">
                  <BellIcon className="h-5 w-5 mr-2 animate-pulse-gentle" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400 hover:scale-105 transition-transform duration-200 cursor-pointer animate-fade-in" style={{ animationDelay: '800ms' }}>
                  <p className="text-sm font-medium text-blue-900">New Challenge Available!</p>
                  <p className="text-sm text-blue-700 mt-1">Complete 3 payments this month to earn bonus points.</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-400 hover:scale-105 transition-transform duration-200 cursor-pointer animate-fade-in" style={{ animationDelay: '900ms' }}>
                  <p className="text-sm font-medium text-green-900">Reward Expiring Soon</p>
                  <p className="text-sm text-green-700 mt-1">Your coffee discount expires in 5 days.</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-400 hover:scale-105 transition-transform duration-200 cursor-pointer animate-fade-in" style={{ animationDelay: '1000ms' }}>
                  <p className="text-sm font-medium text-yellow-900">Payment Reminder</p>
                  <p className="text-sm text-yellow-700 mt-1">Your next rent payment is due in 3 days.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Progress Section */}
        <div className="mt-8 animate-fade-in" style={{ animationDelay: '1200ms' }}>
          <Card className="hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Progress Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="relative inline-block">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r="30"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-gray-200"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="30"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={`${2 * Math.PI * 30}`}
                        strokeDashoffset={`${2 * Math.PI * 30 * (1 - 0.75)}`}
                        className="text-blue-500"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-blue-600">
                      75%
                    </span>
                  </div>
                  <h3 className="mt-2 font-medium text-gray-900">Monthly Goal</h3>
                  <p className="text-sm text-gray-600">1,875 / 2,500 points</p>
                </div>
                
                <div className="text-center">
                  <div className="relative inline-block">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r="30"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-gray-200"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="30"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={`${2 * Math.PI * 30}`}
                        strokeDashoffset={`${2 * Math.PI * 30 * (1 - 0.6)}`}
                        className="text-green-500"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-green-600">
                      60%
                    </span>
                  </div>
                  <h3 className="mt-2 font-medium text-gray-900">Challenges</h3>
                  <p className="text-sm text-gray-600">3 / 5 completed</p>
                </div>
                
                <div className="text-center">
                  <div className="relative inline-block">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r="30"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-gray-200"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="30"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={`${2 * Math.PI * 30}`}
                        strokeDashoffset={`${2 * Math.PI * 30 * (1 - 0.9)}`}
                        className="text-purple-500"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-purple-600">
                      90%
                    </span>
                  </div>
                  <h3 className="mt-2 font-medium text-gray-900">Loyalty Level</h3>
                  <p className="text-sm text-gray-600">Gold Member</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
