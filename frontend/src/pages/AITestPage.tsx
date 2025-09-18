import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  ChartBarIcon,
  UserIcon,
  ExclamationTriangleIcon,
  TrendingUpIcon,
  StarIcon,
  GiftIcon,
  RefreshIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import aiService, {
  CustomerAnalysis,
  ChurnPrediction,
  LifetimeValuePrediction,
  CustomerRecommendations,
  SegmentAnalytics,
  TransactionHistory
} from '../services/aiService';

const AITestPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<number>(1);

  // State for different API responses
  const [customerAnalysis, setCustomerAnalysis] = useState<CustomerAnalysis | null>(null);
  const [churnPrediction, setChurnPrediction] = useState<ChurnPrediction | null>(null);
  const [ltvPrediction, setLtvPrediction] = useState<LifetimeValuePrediction | null>(null);
  const [recommendations, setRecommendations] = useState<CustomerRecommendations | null>(null);
  const [segmentAnalytics, setSegmentAnalytics] = useState<SegmentAnalytics | null>(null);
  const [transactionHistory, setTransactionHistory] = useState<TransactionHistory | null>(null);

  const handleGetCustomerAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await aiService.getCustomerAnalysis(customerId);
      setCustomerAnalysis(analysis);
    } catch (err) {
      setError('Failed to fetch customer analysis');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetChurnPrediction = async () => {
    setLoading(true);
    setError(null);
    try {
      const prediction = await aiService.getChurnPrediction(customerId);
      setChurnPrediction(prediction);
    } catch (err) {
      setError('Failed to fetch churn prediction');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetLTVPrediction = async () => {
    setLoading(true);
    setError(null);
    try {
      const ltv = await aiService.getLifetimeValuePrediction(customerId);
      setLtvPrediction(ltv);
    } catch (err) {
      setError('Failed to fetch LTV prediction');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const recs = await aiService.getCustomerRecommendations(customerId);
      setRecommendations(recs);
    } catch (err) {
      setError('Failed to fetch recommendations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetSegmentAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await aiService.getSegmentAnalytics('30d');
      setSegmentAnalytics(analytics);
    } catch (err) {
      setError('Failed to fetch segment analytics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetTransactionHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const history = await aiService.getTransactionHistory(customerId, 10);
      setTransactionHistory(history);
    } catch (err) {
      setError('Failed to fetch transaction history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAwardPoints = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await aiService.awardPoints(customerId, 100, 'Test bonus points');
      alert(`Successfully awarded 100 points! New balance: ${result.new_balance}`);
      // Refresh the customer analysis
      handleGetCustomerAnalysis();
    } catch (err) {
      setError('Failed to award points');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
                <ChartBarIcon className="h-8 w-8 mr-3 text-blue-600" />
                Real AI API Test Page
              </h1>
              <p className="text-gray-600">Test the real AI endpoints with actual database data</p>
            </div>
            <Badge className="px-4 py-2 text-sm font-semibold text-green-700 bg-green-50 border border-green-200">
              Live API
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Customer ID Input */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Test Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div>
                <label htmlFor="customerId" className="block text-sm font-medium text-gray-700 mb-2">
                  Customer ID
                </label>
                <input
                  id="customerId"
                  type="number"
                  value={customerId}
                  onChange={(e) => setCustomerId(parseInt(e.target.value) || 1)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleAwardPoints} disabled={loading} className="bg-green-600 hover:bg-green-700">
                  Award 100 Points
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mr-2" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        )}

        {/* API Test Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <Button
            onClick={handleGetCustomerAnalysis}
            disabled={loading}
            className="flex items-center justify-center"
          >
            <UserIcon className="h-5 w-5 mr-2" />
            Get Customer Analysis
            {loading && <RefreshIcon className="h-4 w-4 ml-2 animate-spin" />}
          </Button>

          <Button
            onClick={handleGetChurnPrediction}
            disabled={loading}
            variant="outline"
            className="flex items-center justify-center"
          >
            <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
            Get Churn Prediction
          </Button>

          <Button
            onClick={handleGetLTVPrediction}
            disabled={loading}
            variant="outline"
            className="flex items-center justify-center"
          >
            <TrendingUpIcon className="h-5 w-5 mr-2" />
            Get LTV Prediction
          </Button>

          <Button
            onClick={handleGetRecommendations}
            disabled={loading}
            variant="outline"
            className="flex items-center justify-center"
          >
            <GiftIcon className="h-5 w-5 mr-2" />
            Get Recommendations
          </Button>

          <Button
            onClick={handleGetSegmentAnalytics}
            disabled={loading}
            variant="outline"
            className="flex items-center justify-center"
          >
            <ChartBarIcon className="h-5 w-5 mr-2" />
            Get Segment Analytics
          </Button>

          <Button
            onClick={handleGetTransactionHistory}
            disabled={loading}
            variant="outline"
            className="flex items-center justify-center"
          >
            <StarIcon className="h-5 w-5 mr-2" />
            Get Transaction History
          </Button>
        </div>

        {/* Results Display */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Customer Analysis */}
          {customerAnalysis && (
            <Card>
              <CardHeader>
                <CardTitle>Customer Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Behavior Metrics</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Total Transactions: {customerAnalysis.behavior_metrics.total_transactions}</div>
                      <div>Points Balance: {customerAnalysis.behavior_metrics.points_balance}</div>
                      <div>Current Tier: {customerAnalysis.behavior_metrics.current_tier}</div>
                      <div>Activity Frequency: {customerAnalysis.behavior_metrics.activity_frequency}</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Churn Risk</h4>
                    <div className="flex items-center space-x-2">
                      <Badge className={`text-xs border ${aiService.getRiskLevelColor(customerAnalysis.churn_risk.risk_level)}`}>
                        {customerAnalysis.churn_risk.risk_level}
                      </Badge>
                      <span className="text-sm">{(customerAnalysis.churn_risk.probability * 100).toFixed(1)}%</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Segment</h4>
                    <p className="text-sm">{customerAnalysis.customer_segment.segment}</p>
                    <p className="text-xs text-gray-600">{customerAnalysis.customer_segment.description}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Engagement Score</h4>
                    <div className="flex items-center">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${customerAnalysis.engagement_score}%` }}
                        ></div>
                      </div>
                      <span className="ml-2 text-sm font-medium">{customerAnalysis.engagement_score}/100</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Churn Prediction */}
          {churnPrediction && (
            <Card>
              <CardHeader>
                <CardTitle>Churn Prediction</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900 mb-2">
                      {(churnPrediction.churn_probability * 100).toFixed(1)}%
                    </div>
                    <Badge className={`text-sm border ${aiService.getRiskLevelColor(churnPrediction.risk_level)}`}>
                      {churnPrediction.risk_level} risk
                    </Badge>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Risk Factors</h4>
                    <ul className="space-y-1">
                      {churnPrediction.factors.map((factor, idx) => (
                        <li key={idx} className="text-sm text-gray-600">• {factor}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Recommended Actions</h4>
                    <ul className="space-y-1">
                      {churnPrediction.recommendations.map((rec, idx) => (
                        <li key={idx} className="text-sm text-blue-600">• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* LTV Prediction */}
          {ltvPrediction && (
            <Card>
              <CardHeader>
                <CardTitle>Lifetime Value Prediction</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      {aiService.formatCurrency(ltvPrediction.predicted_ltv)}
                    </div>
                    <p className="text-sm text-gray-600">Predicted LTV</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium">Current Value</p>
                      <p>{aiService.formatCurrency(ltvPrediction.current_value)}</p>
                    </div>
                    <div>
                      <p className="font-medium">Confidence</p>
                      <p>{(ltvPrediction.confidence * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <p className="font-medium">Monthly Activity</p>
                      <p>{ltvPrediction.factors.monthly_activity}</p>
                    </div>
                    <div>
                      <p className="font-medium">Current Tier</p>
                      <p>{ltvPrediction.factors.current_tier}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {recommendations && (
            <Card>
              <CardHeader>
                <CardTitle>Personalized Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.recommendations.map((rec, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{rec.title}</h4>
                        <Badge className={`text-xs border ${aiService.getPriorityColor(rec.priority)}`}>
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{rec.description}</p>
                      <p className="text-sm text-blue-600 font-medium">{rec.action}</p>
                      {rec.potential_value && (
                        <p className="text-xs text-green-600 mt-1">Value: {rec.potential_value}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Segment Analytics */}
          {segmentAnalytics && (
            <Card>
              <CardHeader>
                <CardTitle>Segment Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium">Total Customers</p>
                      <p>{segmentAnalytics.total_customers.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="font-medium">Growth Rate</p>
                      <p>{segmentAnalytics.growth_rate}%</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Tier Distribution</h4>
                    <div className="space-y-2">
                      {Object.entries(segmentAnalytics.tier_distribution).map(([tier, data]) => (
                        <div key={tier} className="flex justify-between items-center">
                          <span className="text-sm capitalize">{tier}</span>
                          <div className="text-right">
                            <div className="text-sm font-medium">{data.count}</div>
                            <div className="text-xs text-gray-500">{data.percentage}%</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Insights</h4>
                    <ul className="space-y-1">
                      {segmentAnalytics.insights.map((insight, idx) => (
                        <li key={idx} className="text-sm text-gray-600">• {insight}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Transaction History */}
          {transactionHistory && (
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600 mb-3">
                    Showing {transactionHistory.returned_count} of {transactionHistory.total_count} transactions
                  </div>

                  <div className="space-y-2">
                    {transactionHistory.transactions.map((txn) => (
                      <div key={txn.id} className="border border-gray-200 rounded p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">{txn.description}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(txn.created_at).toLocaleDateString()} • {txn.type}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">{txn.points > 0 ? '+' : ''}{txn.points}</p>
                            <Badge className={`text-xs ${txn.status === 'completed' ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-700'}`}>
                              {txn.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* API Documentation */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>API Endpoints Available</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2">GET Endpoints</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• GET /api/v1/ai-real/customers/{`{id}`}/analysis</li>
                  <li>• GET /api/v1/ai-real/customers/{`{id}`}/churn-prediction</li>
                  <li>• GET /api/v1/ai-real/customers/{`{id}`}/lifetime-value</li>
                  <li>• GET /api/v1/ai-real/customers/{`{id}`}/recommendations</li>
                  <li>• GET /api/v1/ai-real/analytics/segments</li>
                  <li>• GET /api/v1/ai-real/customers/{`{id}`}/transaction-history</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">POST Endpoints</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• POST /api/v1/ai-real/customers/{`{id}`}/award-points</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AITestPage;