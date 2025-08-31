import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Badge } from '../../../components/ui/Badge';

interface RetentionSectionProps {
  data: {
    renewalRate: number;
    avgTenure: string;
    atRiskTenants: number;
    churnRate: number;
    leaseRenewalTrend: number[];
  };
}

export const RetentionSection = ({ data }: RetentionSectionProps) => {
  const { renewalRate, avgTenure, atRiskTenants, churnRate, leaseRenewalTrend } = data;

  // Generate trend data for the last 12 months
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  const currentMonth = new Date().getMonth();
  const trendData = Array.from({ length: 12 }, (_, i) => {
    const monthIndex = (currentMonth - 11 + i + 12) % 12;
    return {
      name: months[monthIndex],
      RenewalRate: leaseRenewalTrend[monthIndex] || 0,
    };
  });

  // Calculate churn risk level
  const getChurnRiskLevel = (rate: number) => {
    if (rate < 5) return { level: 'Low', color: 'bg-green-100 text-green-800' };
    if (rate < 10) return { level: 'Moderate', color: 'bg-yellow-100 text-yellow-800' };
    return { level: 'High', color: 'bg-red-100 text-red-800' };
  };

  const churnRisk = getChurnRiskLevel(churnRate);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Retention & Churn</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="text-3xl font-bold">{renewalRate}%</div>
            <div className="text-sm text-muted-foreground">Lease Renewal Rate</div>
            <div className="mt-1">
              <Badge variant="outline" className="text-xs">
                {renewalRate > 80 ? 'Excellent' : renewalRate > 60 ? 'Good' : 'Needs Improvement'}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="text-3xl font-bold">{avgTenure}</div>
            <div className="text-sm text-muted-foreground">Avg. Tenant Tenure</div>
            <div className="mt-1">
              <Badge variant="outline" className="text-xs">
                {parseInt(avgTenure) > 24 ? 'Long-term' : 'Short-term'}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="text-3xl font-bold">{atRiskTenants}</div>
            <div className="text-sm text-muted-foreground">At Risk Tenants</div>
            <div className="mt-1">
              <Badge variant={atRiskTenants > 5 ? 'destructive' : 'default'} className="text-xs">
                {atRiskTenants > 5 ? 'Action Needed' : 'Stable'}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="text-3xl font-bold">{churnRate}%</div>
            <div className="text-sm text-muted-foreground">Churn Rate</div>
            <div className="mt-1">
              <Badge className={`text-xs ${churnRisk.color}`}>
                {churnRisk.level} Risk
              </Badge>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium mb-2">12-Month Renewal Trend</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => [`${value}%`, 'Renewal Rate']} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="RenewalRate"
                  name="Renewal Rate"
                  stroke="#8884d8"
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium mb-2">Churn Risk Factors</h3>
            <div className="space-y-3">
              {[
                { factor: 'Lease Expiring Soon', count: Math.round(atRiskTenants * 0.6), trend: 'up' },
                { factor: 'Payment Issues', count: Math.round(atRiskTenants * 0.4), trend: 'down' },
                { factor: 'Maintenance Complaints', count: Math.round(atRiskTenants * 0.3), trend: 'up' },
                { factor: 'Low Engagement', count: Math.round(atRiskTenants * 0.5), trend: 'same' },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.factor}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{item.count}</span>
                    {item.trend === 'up' && <span className="text-red-500">↑</span>}
                    {item.trend === 'down' && <span className="text-green-500">↓</span>}
                    {item.trend === 'same' && <span className="text-gray-500">→</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-2">Retention Strategies</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                'Offer lease renewal incentives',
                'Address maintenance requests promptly',
                'Implement tenant appreciation events',
                'Provide flexible lease terms',
                'Gather feedback regularly'
              ].map((strategy, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <span>{strategy}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RetentionSection;
