import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { 
  StarIcon,
  GiftIcon,
  TrophyIcon,
  HomeIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  WrenchScrewdriverIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  ClockIcon,
  ArrowRightIcon,
  BellIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';

// Mock tenant data
const mockTenantData = {
  property: {
    name: 'Sunset Apartments',
    address: '123 Samora Machel Avenue, Harare, Zimbabwe',
    unit: 'Unit A1',
    landlord: 'Jane Landlord',
    leaseStart: '2024-01-01',
    leaseEnd: '2024-12-31',
    monthlyRent: 2000,
    nextPaymentDue: '2024-03-01'
  },
  rentHistory: [
    { month: 'February 2024', amount: 2000, status: 'paid', pointsEarned: 100, dueDate: '2024-02-01', paidDate: '2024-01-30' },
    { month: 'January 2024', amount: 2000, status: 'paid', pointsEarned: 100, dueDate: '2024-01-01', paidDate: '2023-12-28' },
    { month: 'December 2023', amount: 2000, status: 'paid', pointsEarned: 100, dueDate: '2023-12-01', paidDate: '2023-11-29' },
  ],
  maintenanceRequests: [
    { id: 1, title: 'Kitchen faucet repair', status: 'completed', priority: 'medium', submittedDate: '2024-02-15', completedDate: '2024-02-18' },
    { id: 2, title: 'Air conditioning service', status: 'in_progress', priority: 'high', submittedDate: '2024-02-20' },
    { id: 3, title: 'Bathroom light fixture', status: 'pending', priority: 'low', submittedDate: '2024-02-22' },
  ],
  loyaltyStats: {
    totalPoints: 2547,
    currentTier: 'Gold',
    nextTier: 'Platinum',
    pointsToNextTier: 453,
    rewardsEarned: 23,
    activeChallenges: 7,
    daysActive: 142
  }
};

const TenantDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [showAllPayments] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [newMaintenanceRequest, setNewMaintenanceRequest] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    category: 'general'
  });

  const handleViewAllPayments = () => {
    alert('Payment history modal would open here showing all payments');
  };

  const handleNewMaintenanceRequest = () => {
    setShowMaintenanceModal(true);
  };

  const handleSubmitMaintenanceRequest = () => {
    if (!newMaintenanceRequest.title.trim()) {
      alert('Please enter a title for your maintenance request');
      return;
    }

    // Simulate saving the request
    const requestData = {
      ...newMaintenanceRequest,
      id: Date.now(),
      status: 'submitted',
      submittedDate: new Date().toISOString(),
      tenant: user?.full_name || 'Unknown Tenant'
    };

    // In a real app, this would be sent to an API
    console.log('Maintenance request submitted:', requestData);

    // Show success feedback
    setSubmissionSuccess(true);
    setTimeout(() => setSubmissionSuccess(false), 3000);

    // Reset form and close modal
    setNewMaintenanceRequest({
      title: '',
      description: '',
      priority: 'medium',
      category: 'general'
    });
    setShowMaintenanceModal(false);
  };

  const handleMaintenanceQuickAction = () => {
    setShowMaintenanceModal(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'paid': return 'text-green-600 bg-green-50 border-green-200';
      case 'in_progress': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'overdue': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between animate-fade-in">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.full_name || 'Tenant'}!
              </h1>
              <p className="text-gray-600">Here's what's happening with your tenancy and rewards</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Badge className="px-4 py-2 text-sm font-semibold text-yellow-700 bg-yellow-50 border border-yellow-200">
                <TrophyIcon className="h-4 w-4 mr-2" />
                {mockTenantData.loyaltyStats.currentTier} Member
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Notification */}
        {submissionSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-green-400 mr-2" />
              <p className="text-sm text-green-800">
                Maintenance request submitted successfully! We'll review it and get back to you soon.
              </p>
            </div>
          </div>
        )}

        {/* Property Information */}
        <Card className="mb-8 animate-scale-in" style={{ animationDelay: '200ms' }}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <BuildingOfficeIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-1">{mockTenantData.property.name}</h2>
                  <div className="flex items-center text-gray-600 mb-1">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    {mockTenantData.property.address}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <HomeIcon className="h-4 w-4 mr-1" />
                    {mockTenantData.property.unit} • Landlord: {mockTenantData.property.landlord}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{formatCurrency(mockTenantData.property.monthlyRent)}</div>
                <div className="text-sm text-gray-500">Monthly Rent</div>
                <div className="text-sm text-blue-600 font-medium mt-1">
                  Next due: {formatDate(mockTenantData.property.nextPaymentDue)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="animate-scale-in" style={{ animationDelay: '300ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Loyalty Points</p>
                  <p className="text-3xl font-bold text-gray-900">
                    <AnimatedCounter 
                      end={mockTenantData.loyaltyStats.totalPoints} 
                      duration={2000}
                      className="text-3xl font-bold text-gray-900"
                    />
                  </p>
                  <p className="text-sm text-yellow-600 font-medium mt-1">{mockTenantData.loyaltyStats.currentTier} tier</p>
                </div>
                <div className="p-3 rounded-full bg-yellow-50">
                  <StarIcon className="h-8 w-8 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '400ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Rewards Earned</p>
                  <p className="text-3xl font-bold text-gray-900">{mockTenantData.loyaltyStats.rewardsEarned}</p>
                  <p className="text-sm text-green-600 font-medium mt-1">+5 this month</p>
                </div>
                <div className="p-3 rounded-full bg-green-50">
                  <GiftIcon className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '500ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Active Challenges</p>
                  <p className="text-3xl font-bold text-gray-900">{mockTenantData.loyaltyStats.activeChallenges}</p>
                  <p className="text-sm text-blue-600 font-medium mt-1">2 expiring soon</p>
                </div>
                <div className="p-3 rounded-full bg-blue-50">
                  <TrophyIcon className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '600ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">On-time Payments</p>
                  <p className="text-3xl font-bold text-gray-900">{mockTenantData.rentHistory.length}</p>
                  <p className="text-sm text-purple-600 font-medium mt-1">Perfect record!</p>
                </div>
                <div className="p-3 rounded-full bg-purple-50">
                  <CheckCircleIcon className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Rent History */}
          <Card className="animate-slide-in-from-left" style={{ animationDelay: '700ms' }}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Recent Payments
              </CardTitle>
              <Button variant="outline" size="sm" onClick={handleViewAllPayments}>
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTenantData.rentHistory.map((payment, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-full bg-green-100">
                        <CheckCircleIcon className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{payment.month}</p>
                        <p className="text-sm text-gray-500">Paid on {formatDate(payment.paidDate)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatCurrency(payment.amount)}</p>
                      <div className="flex items-center text-sm text-green-600">
                        <StarIcon className="h-3 w-3 mr-1" />
                        +{payment.pointsEarned} pts
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Maintenance Requests */}
          <Card className="animate-slide-in-from-right" style={{ animationDelay: '800ms' }}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center">
                <WrenchScrewdriverIcon className="h-5 w-5 mr-2" />
                Maintenance Requests
              </CardTitle>
              <Button size="sm" onClick={handleNewMaintenanceRequest}>
                New Request
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTenantData.maintenanceRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-full ${
                        request.status === 'completed' ? 'bg-green-100' :
                        request.status === 'in_progress' ? 'bg-blue-100' : 'bg-yellow-100'
                      }`}>
                        {request.status === 'completed' && <CheckCircleIcon className="h-4 w-4 text-green-600" />}
                        {request.status === 'in_progress' && <ClockIcon className="h-4 w-4 text-blue-600" />}
                        {request.status === 'pending' && <ExclamationTriangleIcon className="h-4 w-4 text-yellow-600" />}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{request.title}</p>
                        <p className="text-sm text-gray-500">Submitted {formatDate(request.submittedDate)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={`text-xs border ${getStatusColor(request.status)}`}>
                        {request.status.replace('_', ' ')}
                      </Badge>
                      <div className="mt-1">
                        <Badge className={`text-xs border ${getPriorityColor(request.priority)}`}>
                          {request.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-8 animate-fade-in" style={{ animationDelay: '900ms' }}>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link 
                to="/loyalty"
                className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-200 hover:scale-105"
              >
                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                  <StarIcon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">My Rewards</p>
                  <p className="text-sm text-gray-500">View points & redeem</p>
                </div>
                <ArrowRightIcon className="h-4 w-4 text-gray-400 ml-auto" />
              </Link>

              <Link 
                to="/challenges"
                className="flex items-center p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200 hover:shadow-md transition-all duration-200 hover:scale-105"
              >
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <TrophyIcon className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Challenges</p>
                  <p className="text-sm text-gray-500">Earn bonus points</p>
                </div>
                <ArrowRightIcon className="h-4 w-4 text-gray-400 ml-auto" />
              </Link>

              <Link 
                to="/referrals"
                className="flex items-center p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200 hover:shadow-md transition-all duration-200 hover:scale-105"
              >
                <div className="p-2 bg-purple-100 rounded-lg mr-3">
                  <GiftIcon className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Refer Friends</p>
                  <p className="text-sm text-gray-500">Earn referral bonuses</p>
                </div>
                <ArrowRightIcon className="h-4 w-4 text-gray-400 ml-auto" />
              </Link>

              <button 
                className="flex items-center p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200 hover:shadow-md transition-all duration-200 hover:scale-105"
                onClick={handleMaintenanceQuickAction}
              >
                <div className="p-2 bg-orange-100 rounded-lg mr-3">
                  <WrenchScrewdriverIcon className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Maintenance</p>
                  <p className="text-sm text-gray-500">Submit new request</p>
                </div>
                <ArrowRightIcon className="h-4 w-4 text-gray-400 ml-auto" />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Loyalty Progress */}
        <Card className="mt-8 animate-fade-in" style={{ animationDelay: '1000ms' }}>
          <CardHeader>
            <CardTitle>Loyalty Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-medium text-gray-900">{mockTenantData.loyaltyStats.currentTier}</span>
              <span className="text-lg font-medium text-gray-900">{mockTenantData.loyaltyStats.nextTier}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${((3000 - mockTenantData.loyaltyStats.pointsToNextTier) / 3000) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-sm text-gray-600 mt-2">
              <span>Current: {(3000 - mockTenantData.loyaltyStats.pointsToNextTier).toLocaleString()} points</span>
              <span>Need: {mockTenantData.loyaltyStats.pointsToNextTier.toLocaleString()} more</span>
            </div>
          </CardContent>
        </Card>

        {/* Maintenance Request Modal */}
        {showMaintenanceModal && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md bg-white shadow-2xl border-0 rounded-xl">
              <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-xl">
                <CardTitle className="text-xl font-semibold">New Maintenance Request</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-6 bg-white rounded-b-xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <input
                    type="text"
                    value={newMaintenanceRequest.title}
                    onChange={(e) => setNewMaintenanceRequest(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Brief description of the issue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={newMaintenanceRequest.description}
                    onChange={(e) => setNewMaintenanceRequest(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Detailed description of the issue"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={newMaintenanceRequest.category}
                      onChange={(e) => setNewMaintenanceRequest(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="general">General</option>
                      <option value="plumbing">Plumbing</option>
                      <option value="electrical">Electrical</option>
                      <option value="hvac">HVAC</option>
                      <option value="appliances">Appliances</option>
                      <option value="pest_control">Pest Control</option>
                      <option value="painting">Painting</option>
                      <option value="flooring">Flooring</option>
                      <option value="security">Security</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={newMaintenanceRequest.priority}
                      onChange={(e) => setNewMaintenanceRequest(prev => ({ ...prev, priority: e.target.value as 'low' | 'medium' | 'high' }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="low">Low - Can wait a week</option>
                      <option value="medium">Medium - Within a few days</option>
                      <option value="high">High - Urgent/Emergency</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                  <Button
                    variant="outline"
                    onClick={() => setShowMaintenanceModal(false)}
                    className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitMaintenanceRequest}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium shadow-lg"
                  >
                    Submit Request
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default TenantDashboardPage;