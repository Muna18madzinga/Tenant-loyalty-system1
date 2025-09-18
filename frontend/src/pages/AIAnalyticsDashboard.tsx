import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  ChartBarIcon,
  UserGroupIcon,
  MapPinIcon,
  LightBulbIcon,
  TrendingUpIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  StarIcon,
  CursorArrowRaysIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

// Mock data for AI Analytics Dashboard
const mockAnalyticsData = {
  overview: {
    totalCustomers: 15420,
    customerGrowth: 12.3,
    avgLifetimeValue: 1247.50,
    churnRate: 8.2,
    engagementScore: 74.5,
    revenueGrowth: 18.7
  },
  customerSegments: [
    {
      segment: 'high_value_loyal',
      name: 'High Value Loyal',
      count: 2150,
      percentage: 13.9,
      avgLtv: 2850.00,
      engagementScore: 92.3,
      churnRisk: 2.1,
      color: 'from-purple-500 to-pink-500',
      icon: '👑'
    },
    {
      segment: 'frequent_buyers',
      name: 'Frequent Buyers',
      count: 4620,
      percentage: 30.0,
      avgLtv: 1420.00,
      engagementScore: 78.9,
      churnRisk: 5.8,
      color: 'from-blue-500 to-cyan-500',
      icon: '🛒'
    },
    {
      segment: 'price_sensitive',
      name: 'Price Sensitive',
      count: 5130,
      percentage: 33.3,
      avgLtv: 680.00,
      engagementScore: 52.1,
      churnRisk: 12.4,
      color: 'from-yellow-500 to-orange-500',
      icon: '💰'
    },
    {
      segment: 'occasional_shoppers',
      name: 'Occasional Shoppers',
      count: 2340,
      percentage: 15.2,
      avgLtv: 890.00,
      engagementScore: 41.7,
      churnRisk: 18.3,
      color: 'from-green-500 to-teal-500',
      icon: '🛍️'
    },
    {
      segment: 'at_risk',
      name: 'At Risk',
      count: 1180,
      percentage: 7.6,
      avgLtv: 320.00,
      engagementScore: 18.2,
      churnRisk: 67.8,
      color: 'from-red-500 to-pink-500',
      icon: '⚠️'
    }
  ],
  aiInsights: [
    {
      type: 'churn_prevention',
      priority: 'high',
      title: 'High Churn Risk Detected',
      description: '1,180 customers showing high churn probability (>60%)',
      recommendation: 'Launch immediate retention campaign with personalized offers',
      impact: 'Potential revenue at risk: $376,000',
      action: 'Create Retention Campaign',
      icon: ExclamationTriangleIcon,
      color: 'text-red-600 bg-red-50'
    },
    {
      type: 'engagement_opportunity',
      priority: 'medium',
      title: 'Engagement Opportunity',
      description: 'Price-sensitive segment shows low engagement (52.1%)',
      recommendation: 'Implement targeted discount campaigns and loyalty challenges',
      impact: 'Potential engagement boost: +15-20%',
      action: 'Design Engagement Campaign',
      icon: TrendingUpIcon,
      color: 'text-blue-600 bg-blue-50'
    },
    {
      type: 'location_optimization',
      priority: 'medium',
      title: 'Location Performance Variance',
      description: 'Downtown location shows 40% higher conversion than suburban stores',
      recommendation: 'Apply downtown strategies to underperforming locations',
      impact: 'Potential revenue increase: 15-25%',
      action: 'Analyze Location Strategies',
      icon: MapPinIcon,
      color: 'text-green-600 bg-green-50'
    },
    {
      type: 'personalization',
      priority: 'low',
      title: 'Personalization Uplift',
      description: 'Personalized recommendations showing 28% higher conversion',
      recommendation: 'Expand AI personalization to all customer touchpoints',
      impact: 'Estimated revenue uplift: $125,000/month',
      action: 'Expand Personalization',
      icon: LightBulbIcon,
      color: 'text-purple-600 bg-purple-50'
    }
  ],
  locationPerformance: [
    {
      id: 1,
      name: 'Downtown Store',
      address: 'Main Street, City Center',
      footTraffic: 2450,
      conversionRate: 23.8,
      avgVisitDuration: 18.5,
      revenuePerSqft: 285.60,
      checkIns: 1850,
      status: 'excellent',
      insights: ['Peak hours: 12-2pm, 5-7pm', 'High loyalty program engagement']
    },
    {
      id: 2,
      name: 'Mall Location',
      address: 'Shopping Mall, Level 2',
      footTraffic: 3100,
      conversionRate: 19.2,
      avgVisitDuration: 22.1,
      revenuePerSqft: 320.45,
      checkIns: 2240,
      status: 'good',
      insights: ['Weekend traffic spike', 'Family-oriented customer base']
    },
    {
      id: 3,
      name: 'Suburban Branch',
      address: 'Residential Area, Plaza',
      footTraffic: 1680,
      conversionRate: 15.3,
      avgVisitDuration: 15.2,
      revenuePerSqft: 180.20,
      checkIns: 980,
      status: 'needs_attention',
      insights: ['Low evening traffic', 'Price-sensitive customers']
    }
  ],
  recentPredictions: [
    {
      customerId: 12847,
      customerName: 'Sarah Johnson',
      predictionType: 'churn_risk',
      probability: 0.78,
      confidence: 0.89,
      factors: ['Declining purchase frequency', 'Low email engagement', 'No recent store visits'],
      recommendation: 'Immediate outreach with personalized 20% discount offer'
    },
    {
      customerId: 9523,
      customerName: 'Michael Chen',
      predictionType: 'lifetime_value',
      predictedValue: 2450.00,
      confidence: 0.82,
      factors: ['High purchase frequency', 'Premium product preference', 'Strong loyalty engagement'],
      recommendation: 'Upgrade to VIP tier with exclusive benefits'
    }
  ]
};

const AIAnalyticsDashboard: React.FC = () => {
  const { user } = useAuth();
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [isLoading, setIsLoading] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'needs_attention': return 'text-orange-600 bg-orange-50 border-orange-200';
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
                <ChartBarIcon className="h-8 w-8 mr-3 text-blue-600" />
                AI Analytics Dashboard
              </h1>
              <p className="text-gray-600">Advanced customer intelligence and predictive insights</p>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>
              <Badge className="px-4 py-2 text-sm font-semibold text-green-700 bg-green-50 border border-green-200">
                <CheckCircleIcon className="h-4 w-4 mr-2" />
                AI Models Active
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="animate-scale-in">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Customers</p>
                  <p className="text-3xl font-bold text-gray-900">{mockAnalyticsData.overview.totalCustomers.toLocaleString()}</p>
                  <p className="text-sm text-green-600 font-medium mt-1">
                    +{mockAnalyticsData.overview.customerGrowth}% this month
                  </p>
                </div>
                <div className="p-3 rounded-full bg-blue-50">
                  <UserGroupIcon className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '100ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Avg Lifetime Value</p>
                  <p className="text-3xl font-bold text-gray-900">{formatCurrency(mockAnalyticsData.overview.avgLifetimeValue)}</p>
                  <p className="text-sm text-green-600 font-medium mt-1">
                    +{mockAnalyticsData.overview.revenueGrowth}% revenue growth
                  </p>
                </div>
                <div className="p-3 rounded-full bg-green-50">
                  <TrendingUpIcon className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '200ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Engagement Score</p>
                  <p className="text-3xl font-bold text-gray-900">{mockAnalyticsData.overview.engagementScore}</p>
                  <p className="text-sm text-yellow-600 font-medium mt-1">
                    {mockAnalyticsData.overview.churnRate}% churn rate
                  </p>
                </div>
                <div className="p-3 rounded-full bg-yellow-50">
                  <StarIcon className="h-8 w-8 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <Card className="mb-8 animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center">
              <LightBulbIcon className="h-5 w-5 mr-2" />
              AI-Powered Insights & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAnalyticsData.aiInsights.map((insight, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className={`p-2 rounded-lg ${insight.color}`}>
                        <insight.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                          <Badge className={`text-xs border ${getPriorityColor(insight.priority)}`}>
                            {insight.priority}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-2">{insight.description}</p>
                        <p className="text-sm text-blue-600 font-medium mb-2">{insight.recommendation}</p>
                        <p className="text-sm text-green-600">{insight.impact}</p>
                      </div>
                    </div>
                    <Button size="sm" className="ml-4">
                      {insight.action}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Customer Segments */}
          <Card className="animate-slide-in-from-left">
            <CardHeader>
              <CardTitle className="flex items-center">
                <UserGroupIcon className="h-5 w-5 mr-2" />
                AI Customer Segmentation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockAnalyticsData.customerSegments.map((segment, index) => (
                  <div key={segment.segment} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{segment.icon}</span>
                        <div>
                          <h3 className="font-semibold text-gray-900">{segment.name}</h3>
                          <p className="text-sm text-gray-500">{segment.count.toLocaleString()} customers ({segment.percentage}%)</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-600">Avg LTV</p>
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(segment.avgLtv)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Engagement</p>
                        <p className="font-medium text-green-600">{formatPercentage(segment.engagementScore)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Churn Risk</p>
                        <p className={`font-medium ${segment.churnRisk > 15 ? 'text-red-600' : segment.churnRisk > 8 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {formatPercentage(segment.churnRisk)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className={`h-2 bg-gradient-to-r ${segment.color} rounded-full`} style={{ width: `${segment.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Location Performance */}
          <Card className="animate-slide-in-from-right">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPinIcon className="h-5 w-5 mr-2" />
                Location Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockAnalyticsData.locationPerformance.map((location, index) => (
                  <div key={location.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">{location.name}</h3>
                        <p className="text-sm text-gray-500">{location.address}</p>
                      </div>
                      <Badge className={`text-xs border ${getStatusColor(location.status)}`}>
                        {location.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                      <div>
                        <p className="text-gray-500">Foot Traffic</p>
                        <p className="font-medium text-gray-900">{location.footTraffic.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Conversion</p>
                        <p className="font-medium text-gray-900">{formatPercentage(location.conversionRate)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Avg Visit</p>
                        <p className="font-medium text-gray-900">{location.avgVisitDuration}m</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Check-ins</p>
                        <p className="font-medium text-gray-900">{location.checkIns.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {location.insights.map((insight, idx) => (
                        <p key={idx} className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          {insight}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent AI Predictions */}
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center">
              <CursorArrowRaysIcon className="h-5 w-5 mr-2" />
              Recent AI Predictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAnalyticsData.recentPredictions.map((prediction, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{prediction.customerName}</h3>
                        <Badge className={`text-xs border ${prediction.predictionType === 'churn_risk' ? 'text-red-600 bg-red-50 border-red-200' : 'text-green-600 bg-green-50 border-green-200'}`}>
                          {prediction.predictionType.replace('_', ' ')}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          Confidence: {(prediction.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="mb-3">
                        {prediction.predictionType === 'churn_risk' ? (
                          <p className="text-lg font-bold text-red-600">
                            {(prediction.probability * 100).toFixed(1)}% churn risk
                          </p>
                        ) : (
                          <p className="text-lg font-bold text-green-600">
                            ${prediction.predictedValue?.toLocaleString()} predicted LTV
                          </p>
                        )}
                      </div>
                      <div className="mb-3">
                        <p className="text-sm font-medium text-gray-600 mb-1">Key Factors:</p>
                        <div className="flex flex-wrap gap-1">
                          {prediction.factors.map((factor, idx) => (
                            <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              {factor}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-blue-600 font-medium">{prediction.recommendation}</p>
                    </div>
                    <Button size="sm" variant="outline">
                      Take Action
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AIAnalyticsDashboard;