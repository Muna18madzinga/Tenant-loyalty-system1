import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Trophy, Award, Star, TrendingUp, ArrowRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/Tabs';
import { Button } from '../../../components/ui/Button';

interface LeaderboardSectionProps {
  data: {
    topEngaged: Array<{
      id: string;
      name: string;
      engagementScore: number;
    }>;
    topPoints: Array<{
      id: string;
      name: string;
      points: number;
    }>;
    mostReferrals: Array<{
      id: string;
      name: string;
      referrals: number;
    }>;
  };
}

const LeaderboardItem = ({
  rank,
  name,
  value,
  valueSuffix = '',
  isHighlighted = false,
}: {
  rank: number;
  name: string;
  value: number;
  valueSuffix?: string;
  isHighlighted?: boolean;
}) => (
  <div className={`flex items-center justify-between p-3 rounded-lg ${isHighlighted ? 'bg-blue-50' : ''}`}>
    <div className="flex items-center gap-4">
      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${rank <= 3 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100'}`}>
        {rank}
      </div>
      <div>
        <p className="font-medium">{name}</p>
        <p className="text-xs text-muted-foreground">Tenant ID: {name.split(' ')[1]}</p>
      </div>
    </div>
    <div className="text-right">
      <p className="font-medium">
        {value.toLocaleString()}
        {valueSuffix}
      </p>
      {rank <= 3 && (
        <Badge variant={rank === 1 ? 'default' : 'outline'} className="text-xs mt-1">
          {rank === 1 ? 'Top Performer' : rank === 2 ? 'Runner Up' : 'Third Place'}
        </Badge>
      )}
    </div>
  </div>
);

export const LeaderboardSection = ({ data }: LeaderboardSectionProps) => {
  const { topEngaged, topPoints, mostReferrals } = data;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Leaderboards</CardTitle>
          <Button variant="ghost" size="sm" className="text-blue-600">
            View All <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="engagement" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="engagement" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Engagement
            </TabsTrigger>
            <TabsTrigger value="points" className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              Points
            </TabsTrigger>
            <TabsTrigger value="referrals" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Referrals
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="engagement" className="mt-4">
            <div className="space-y-2">
              {topEngaged.map((tenant, index) => (
                <LeaderboardItem
                  key={tenant.id}
                  rank={index + 1}
                  name={tenant.name}
                  value={tenant.engagementScore}
                  valueSuffix="%"
                  isHighlighted={index < 3}
                />
              ))}
              {topEngaged.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  No engagement data available
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="points" className="mt-4">
            <div className="space-y-2">
              {topPoints.map((tenant, index) => (
                <LeaderboardItem
                  key={tenant.id}
                  rank={index + 1}
                  name={tenant.name}
                  value={tenant.points}
                  valueSuffix=" pts"
                  isHighlighted={index < 3}
                />
              ))}
              {topPoints.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  No points data available
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="referrals" className="mt-4">
            <div className="space-y-2">
              {mostReferrals.map((referrer, index) => (
                <LeaderboardItem
                  key={referrer.id}
                  rank={index + 1}
                  name={referrer.name}
                  value={referrer.referrals}
                  valueSuffix={referrer.referrals === 1 ? ' referral' : ' referrals'}
                  isHighlighted={index < 3}
                />
              ))}
              {mostReferrals.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  No referral data available
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="mt-6 border-t pt-4">
          <h3 className="text-sm font-medium mb-3">This Month's Top Performer</h3>
          {topEngaged.length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-xl font-bold">
                    1
                  </div>
                  <div>
                    <p className="font-medium">{topEngaged[0].name}</p>
                    <p className="text-sm text-muted-foreground">Top Engaged Tenant</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold flex items-center justify-end gap-1">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    {topEngaged[0].engagementScore}%
                  </p>
                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 mt-1">
                    Engagement Score
                  </Badge>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-blue-200">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Points</p>
                    <p className="font-medium">
                      {topPoints.find(t => t.id === topEngaged[0].id)?.points.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Referrals</p>
                    <p className="font-medium">
                      {mostReferrals.find(r => r.id === topEngaged[0].id)?.referrals || '0'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Rank</p>
                    <p className="font-medium">#1</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default LeaderboardSection;
