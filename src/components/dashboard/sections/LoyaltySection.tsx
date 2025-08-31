import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Progress } from '../../../components/ui/Progress';
import { Badge } from '../../../components/ui/Badge';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

interface LoyaltySectionProps {
  data: {
    totalPointsEarned: number;
    totalPointsRedeemed: number;
    redemptionRate: number;
    topRewards: Array<{
      id: string;
      name: string;
      points: number;
      redemptionCount: number;
      category: string;
    }>;
    tierDistribution: Record<string, number>;
    pointsByTier: Record<string, number>;
  };
}

const TierProgress = ({ tier, points, totalPoints }: { tier: string; points: number; totalPoints: number }) => {
  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'bronze':
        return 'bg-amber-600';
      case 'silver':
        return 'bg-gray-400';
      case 'gold':
        return 'bg-yellow-400';
      case 'platinum':
        return 'bg-blue-400';
      default:
        return 'bg-gray-200';
    }
  };

  const getNextTier = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'bronze':
        return { name: 'Silver', pointsNeeded: 1000 };
      case 'silver':
        return { name: 'Gold', pointsNeeded: 2500 };
      case 'gold':
        return { name: 'Platinum', pointsNeeded: 5000 };
      default:
        return { name: 'Max Tier', pointsNeeded: 0 };
    }
  };

  const nextTier = getNextTier(tier);
  const progress = Math.min(Math.round((points / nextTier.pointsNeeded) * 100), 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{tier} Tier</span>
        <span className="text-muted-foreground">{points} / {nextTier.pointsNeeded} points</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="w-full">
          <Progress value={progress} className={`h-2 ${getTierColor(tier)}`} />
        </div>
        <span className="text-xs text-muted-foreground w-12">{progress}%</span>
      </div>
      <div className="text-xs text-muted-foreground">
        {nextTier.pointsNeeded - points} points to {nextTier.name}
      </div>
    </div>
  );
};

export const LoyaltySection = ({ data }: LoyaltySectionProps) => {
  const { totalPointsEarned, totalPointsRedeemed, redemptionRate, topRewards, tierDistribution, pointsByTier } = data;

  const tierData = Object.entries(tierDistribution).map(([name, value]) => ({
    name,
    value,
  }));

  const pointsData = Object.entries(pointsByTier).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Loyalty Program</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Points Summary</h3>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Earned</span>
                <span className="font-medium">{totalPointsEarned.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Redeemed</span>
                <span className="font-medium">{totalPointsRedeemed.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Redemption Rate</span>
                <span className="font-medium">{redemptionRate}%</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium">Tier Distribution</h3>
            <div className="h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={tierData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={50}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {tierData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium">Points by Tier</h3>
            <div className="h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pointsData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={50}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {pointsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, 'Points']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Top Rewards</h3>
            <div className="space-y-2">
              {topRewards.map((reward) => (
                <div key={reward.id} className="flex items-center justify-between p-2 border rounded-md">
                  <div>
                    <p className="font-medium">{reward.name}</p>
                    <p className="text-xs text-muted-foreground">{reward.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{reward.points} pts</p>
                    <p className="text-xs text-muted-foreground">{reward.redemptionCount} redemptions</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-medium">Tier Progress</h3>
            <div className="space-y-4">
              {Object.entries(pointsByTier).map(([tier, points]) => (
                <TierProgress key={tier} tier={tier} points={points} totalPoints={totalPointsEarned} />
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LoyaltySection;
