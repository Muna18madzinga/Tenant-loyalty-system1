import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  StarIcon, 
  GiftIcon, 
  ChartBarIcon, 
  ClockIcon,
  TrophyIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';

// Mock transaction data for demonstration
const mockTransactions = [
  {
    id: 1,
    type: 'earned',
    points: 50,
    description: 'Monthly rent payment',
    date: '2024-01-15',
    status: 'completed'
  },
  {
    id: 2,
    type: 'redeemed',
    points: -25,
    description: 'Coffee shop discount',
    date: '2024-01-10',
    status: 'completed'
  },
  {
    id: 3,
    type: 'earned',
    points: 100,
    description: 'Early payment bonus',
    date: '2024-01-05',
    status: 'completed'
  },
  {
    id: 4,
    type: 'earned',
    points: 30,
    description: 'Referral bonus',
    date: '2024-01-01',
    status: 'completed'
  }
];

const availableRewards = [
  {
    id: 1,
    title: 'Coffee Shop Discount',
    description: '20% off at local coffee shops',
    points: 100,
    category: 'Food & Drink',
    expires: '30 days'
  },
  {
    id: 2,
    title: 'Movie Theater Ticket',
    description: 'Free movie ticket at participating theaters',
    points: 500,
    category: 'Entertainment',
    expires: '60 days'
  },
  {
    id: 3,
    title: 'Grocery Store Voucher',
    description: '$10 voucher for grocery shopping',
    points: 200,
    category: 'Shopping',
    expires: '45 days'
  },
  {
    id: 4,
    title: 'Fitness Class Pass',
    description: 'One free fitness class session',
    points: 150,
    category: 'Health & Fitness',
    expires: '90 days'
  }
];

const LoyaltyDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'rewards'>('overview');

  // Mock data for demonstration
  const mockAccount = {
    points_balance: 2547,
    total_points_earned: 3200,
    tier: 'Gold',
    points_to_next_tier: 453
  };

  const mockPointsSummary = {
    total_earned: 3200,
    total_redeemed: 653,
    current_balance: 2547,
    points_expiring_soon: 120,
    next_tier: 'Platinum',
    points_to_next_tier: 453
  };

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'bronze': return 'text-orange-600 bg-orange-50';
      case 'silver': return 'text-gray-600 bg-gray-50';
      case 'gold': return 'text-yellow-600 bg-yellow-50';
      case 'platinum': return 'text-purple-600 bg-purple-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between animate-fade-in">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Rewards</h1>
              <p className="text-gray-600">Track your Stamp points, redeem rewards, and level up your membership</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Badge className={`px-4 py-2 text-lg font-semibold ${getTierColor(mockAccount.tier)}`}>
                <TrophyIcon className="h-5 w-5 mr-2" />
                {mockAccount.tier} Member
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
              { key: 'overview', label: 'Overview', icon: ChartBarIcon },
              { key: 'transactions', label: 'Transactions', icon: ClockIcon },
              { key: 'rewards', label: 'Available Rewards', icon: GiftIcon }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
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
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Points Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 animate-scale-in" style={{ animationDelay: '200ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Current Balance</p>
                      <p className="text-3xl font-bold text-gray-900">
                        <AnimatedCounter 
                          end={mockAccount.points_balance} 
                          duration={2000}
                          className="text-3xl font-bold text-gray-900"
                        />
                      </p>
                      <p className="text-sm text-green-600 font-medium mt-1">Available to spend</p>
                    </div>
                    <div className="p-3 rounded-full bg-blue-50">
                      <StarIcon className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Total Earned</p>
                      <p className="text-3xl font-bold text-gray-900">{mockPointsSummary.total_earned.toLocaleString()}</p>
                      <p className="text-sm text-gray-500 mt-1">Lifetime points</p>
                    </div>
                    <div className="p-3 rounded-full bg-green-50">
                      <ArrowUpIcon className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Total Redeemed</p>
                      <p className="text-3xl font-bold text-gray-900">{mockPointsSummary.total_redeemed.toLocaleString()}</p>
                      <p className="text-sm text-gray-500 mt-1">Points spent</p>
                    </div>
                    <div className="p-3 rounded-full bg-purple-50">
                      <GiftIcon className="h-8 w-8 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">To Next Tier</p>
                      <p className="text-3xl font-bold text-gray-900">{mockPointsSummary.points_to_next_tier.toLocaleString()}</p>
                      <p className="text-sm text-orange-600 font-medium mt-1">{mockPointsSummary.next_tier} level</p>
                    </div>
                    <div className="p-3 rounded-full bg-orange-50">
                      <TrophyIcon className="h-8 w-8 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Tier Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-medium text-gray-900">{mockAccount.tier}</span>
                    <span className="text-lg font-medium text-gray-900">{mockPointsSummary.next_tier}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${((3000 - mockPointsSummary.points_to_next_tier) / 3000) * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Current: {(3000 - mockPointsSummary.points_to_next_tier).toLocaleString()} points</span>
                    <span>Need: {mockPointsSummary.points_to_next_tier.toLocaleString()} more</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions Preview */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-semibold">Recent Activity</CardTitle>
                <Button 
                  variant="outline" 
                  onClick={() => setActiveTab('transactions')}
                >
                  View All
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockTransactions.slice(0, 3).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${
                          transaction.type === 'earned' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {transaction.type === 'earned' ? (
                            <ArrowUpIcon className="h-4 w-4 text-green-600" />
                          ) : (
                            <ArrowDownIcon className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{transaction.description}</p>
                          <p className="text-sm text-gray-500">{formatDate(transaction.date)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'earned' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'earned' ? '+' : ''}{transaction.points} points
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'transactions' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTransactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-full ${
                        transaction.type === 'earned' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {transaction.type === 'earned' ? (
                          <ArrowUpIcon className="h-5 w-5 text-green-600" />
                        ) : (
                          <ArrowDownIcon className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{transaction.description}</p>
                        <p className="text-sm text-gray-500">{formatDate(transaction.date)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-semibold ${
                        transaction.type === 'earned' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'earned' ? '+' : ''}{transaction.points} points
                      </p>
                      <Badge variant="secondary" className="mt-1">
                        {transaction.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'rewards' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableRewards.map((reward) => (
                <Card key={reward.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{reward.title}</h3>
                        <p className="text-gray-600 text-sm mb-3">{reward.description}</p>
                        <Badge variant="outline" className="mb-3">
                          {reward.category}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-blue-600 mb-1">{reward.points} points</p>
                        <p className="text-xs text-gray-500">Expires in {reward.expires}</p>
                      </div>
                      <Button 
                        className="ml-4"
                        disabled={mockAccount.points_balance < reward.points}
                      >
                        {mockAccount.points_balance >= reward.points ? 'Redeem' : 'Not enough points'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LoyaltyDashboardPage;