import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  UserGroupIcon,
  GiftIcon,
  ShareIcon,
  ClipboardDocumentIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  ChatBubbleBottomCenterTextIcon,
  CheckIcon,
  StarIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface Referral {
  id: number;
  name: string;
  email: string;
  status: 'pending' | 'joined' | 'completed';
  joinedDate?: string;
  pointsEarned: number;
  tier?: string;
}

const ReferralPage: React.FC = () => {
  const { user } = useAuth();
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');

  // Mock referral data
  const [referralStats] = useState({
    totalReferrals: 12,
    activeReferrals: 8,
    totalPointsEarned: 1200,
    pendingRewards: 150,
    completionRate: 67
  });

  const [myReferrals] = useState<Referral[]>([
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      status: 'completed',
      joinedDate: '2024-01-15',
      pointsEarned: 200,
      tier: 'Silver'
    },
    {
      id: 2,
      name: 'Mike Chen',
      email: 'mike@example.com', 
      status: 'joined',
      joinedDate: '2024-01-20',
      pointsEarned: 100,
      tier: 'Bronze'
    },
    {
      id: 3,
      name: 'Emma Wilson',
      email: 'emma@example.com',
      status: 'pending',
      pointsEarned: 0
    },
    {
      id: 4,
      name: 'David Brown',
      email: 'david@example.com',
      status: 'completed',
      joinedDate: '2024-01-10',
      pointsEarned: 250,
      tier: 'Gold'
    }
  ]);

  // Generate referral code based on user email
  const referralCode = user?.email ? user.email.split('@')[0].toUpperCase() + '2024' : 'USER2024';
  const referralLink = `https://stamp.app/register?ref=${referralCode}`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToClipboard(true);
    setTimeout(() => setCopiedToClipboard(false), 2000);
  };

  const handleInviteByEmail = () => {
    if (!inviteEmail) return;
    
    // In a real app, this would send an API request
    console.log('Sending invite to:', inviteEmail, 'with message:', inviteMessage);
    setInviteEmail('');
    setInviteMessage('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'joined': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completed First Purchase';
      case 'joined': return 'Joined';
      case 'pending': return 'Pending';
      default: return 'Unknown';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between animate-fade-in">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Referral Program</h1>
              <p className="text-gray-600">Invite friends and earn rewards together</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Badge className="px-4 py-2 text-sm font-semibold text-purple-700 bg-purple-50 border border-purple-200">
                <GiftIcon className="h-4 w-4 mr-2" />
                {referralStats.totalPointsEarned} Points Earned
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="animate-scale-in" style={{ animationDelay: '200ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Referrals</p>
                  <p className="text-3xl font-bold text-gray-900">{referralStats.totalReferrals}</p>
                </div>
                <div className="p-3 rounded-full bg-purple-50">
                  <UserGroupIcon className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '300ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Active Users</p>
                  <p className="text-3xl font-bold text-gray-900">{referralStats.activeReferrals}</p>
                </div>
                <div className="p-3 rounded-full bg-green-50">
                  <CheckIcon className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '400ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Points Earned</p>
                  <p className="text-3xl font-bold text-gray-900">{referralStats.totalPointsEarned.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-full bg-blue-50">
                  <StarIcon className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: '500ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Success Rate</p>
                  <p className="text-3xl font-bold text-gray-900">{referralStats.completionRate}%</p>
                </div>
                <div className="p-3 rounded-full bg-orange-50">
                  <CurrencyDollarIcon className="h-8 w-8 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Referral Link Section */}
          <Card className="animate-slide-in-from-left" style={{ animationDelay: '600ms' }}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShareIcon className="h-5 w-5 mr-2" />
                Your Referral Link
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg border">
                <p className="text-sm text-gray-600 mb-2">Your unique referral code:</p>
                <div className="flex items-center justify-between">
                  <code className="text-lg font-mono font-bold text-purple-600">{referralCode}</code>
                  <Button
                    onClick={() => copyToClipboard(referralCode)}
                    variant="outline"
                    size="sm"
                    className="ml-2"
                  >
                    {copiedToClipboard ? <CheckIcon className="h-4 w-4" /> : <ClipboardDocumentIcon className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border">
                <p className="text-sm text-gray-600 mb-2">Full referral link:</p>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={referralLink}
                    readOnly
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md bg-white"
                  />
                  <Button
                    onClick={() => copyToClipboard(referralLink)}
                    variant="outline"
                    size="sm"
                  >
                    {copiedToClipboard ? <CheckIcon className="h-4 w-4" /> : <ClipboardDocumentIcon className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button
                  onClick={() => window.open(`mailto:?subject=Join Stamp&body=Use my referral link: ${referralLink}`, '_blank')}
                  variant="outline"
                  className="flex items-center justify-center"
                >
                  <EnvelopeIcon className="h-4 w-4 mr-1" />
                  Email
                </Button>
                <Button
                  onClick={() => window.open(`sms:?body=Join Stamp with my referral link: ${referralLink}`, '_blank')}
                  variant="outline"
                  className="flex items-center justify-center"
                >
                  <DevicePhoneMobileIcon className="h-4 w-4 mr-1" />
                  SMS
                </Button>
                <Button
                  onClick={() => copyToClipboard(`Join Stamp with my referral link: ${referralLink}`)}
                  variant="outline"
                  className="flex items-center justify-center"
                >
                  <ChatBubbleBottomCenterTextIcon className="h-4 w-4 mr-1" />
                  Copy
                </Button>
              </div>

              {copiedToClipboard && (
                <p className="text-sm text-green-600 text-center animate-fade-in">
                  Copied to clipboard!
                </p>
              )}
            </CardContent>
          </Card>

          {/* Direct Invitation */}
          <Card className="animate-slide-in-from-right" style={{ animationDelay: '700ms' }}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <EnvelopeIcon className="h-5 w-5 mr-2" />
                Send Direct Invitation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label htmlFor="inviteEmail" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  id="inviteEmail"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="inviteMessage" className="block text-sm font-medium text-gray-700 mb-2">
                  Personal Message (Optional)
                </label>
                <textarea
                  id="inviteMessage"
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder="Hey! I've been using Stamp and thought you'd love it too..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <Button
                onClick={handleInviteByEmail}
                disabled={!inviteEmail}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                Send Invitation
              </Button>

              <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                <p className="text-sm text-purple-700">
                  <GiftIcon className="h-4 w-4 inline mr-1" />
                  You'll earn 100 points when they join and complete their first purchase!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral History */}
        <Card className="mt-8 animate-fade-in" style={{ animationDelay: '800ms' }}>
          <CardHeader>
            <CardTitle>Your Referrals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myReferrals.map((referral) => (
                <div key={referral.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-purple-400 to-blue-500 flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {referral.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{referral.name}</h4>
                      <p className="text-sm text-gray-500">{referral.email}</p>
                      {referral.joinedDate && (
                        <p className="text-xs text-gray-400">Joined {formatDate(referral.joinedDate)}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">+{referral.pointsEarned} pts</p>
                      {referral.tier && (
                        <p className="text-xs text-gray-500">{referral.tier} tier</p>
                      )}
                    </div>
                    <Badge className={`border ${getStatusColor(referral.status)}`}>
                      {getStatusText(referral.status)}
                    </Badge>
                  </div>
                </div>
              ))}
              
              {myReferrals.length === 0 && (
                <div className="text-center py-12">
                  <UserGroupIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No referrals yet</h3>
                  <p className="text-gray-500">Start inviting friends to earn rewards!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <Card className="mt-8 animate-fade-in" style={{ animationDelay: '900ms' }}>
          <CardHeader>
            <CardTitle>How the Referral Program Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="h-16 w-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShareIcon className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">1. Share Your Link</h3>
                <p className="text-sm text-gray-600">Send your unique referral link to friends via email, SMS, or social media</p>
              </div>
              
              <div className="text-center">
                <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserGroupIcon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">2. Friend Joins</h3>
                <p className="text-sm text-gray-600">Your friend signs up using your link and becomes a Stamp member</p>
              </div>
              
              <div className="text-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <GiftIcon className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">3. Earn Rewards</h3>
                <p className="text-sm text-gray-600">Get 100 points when they join, plus bonus rewards for their activity</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ReferralPage;