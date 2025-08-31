import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Badge } from '../../../components/ui/Badge';
import { Separator } from '../../../components/ui/Separator';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

interface SatisfactionSectionProps {
  data: {
    avgSatisfactionScore: number;
    nps: number;
    feedbackByType: Record<string, number>;
    feedbackSentiment: Record<string, number>;
    recentFeedback: Array<{
      id: string;
      tenantId: string;
      type: string;
      message: string;
      sentiment: string;
      date: string;
      resolved: boolean;
    }>;
  };
}

const getSentimentColor = (sentiment: string) => {
  switch (sentiment.toLowerCase()) {
    case 'positive':
      return 'bg-green-100 text-green-800';
    case 'negative':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getNpsColor = (score: number) => {
  if (score >= 8) return 'bg-green-100 text-green-800';
  if (score >= 6) return 'bg-blue-100 text-blue-800';
  if (score >= 4) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
};

export const SatisfactionSection = ({ data }: SatisfactionSectionProps) => {
  const { avgSatisfactionScore, nps, feedbackByType, feedbackSentiment, recentFeedback } = data;

  const feedbackTypeData = Object.entries(feedbackByType).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const sentimentData = Object.entries(feedbackSentiment).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  // Calculate NPS category
  const getNpsCategory = (score: number) => {
    if (score >= 8) return 'Promoter';
    if (score >= 6) return 'Passive';
    return 'Detractor';
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Tenant Satisfaction</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="text-3xl font-bold">{avgSatisfactionScore.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Avg. Satisfaction</div>
            <div className="mt-2">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-yellow-400">
                  {i < Math.floor(avgSatisfactionScore) ? '★' : '☆'}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold">{nps}</span>
              <span className="text-sm text-muted-foreground">/ 10</span>
            </div>
            <div className="text-sm text-muted-foreground">Net Promoter Score</div>
            <div className="mt-2">
              <Badge className={getNpsColor(nps)}>{getNpsCategory(nps)}</Badge>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="text-3xl font-bold">
              {Math.round(
                (feedbackSentiment.positive / Object.values(feedbackSentiment).reduce((a, b) => a + b, 0)) * 100
              )}
              %
            </div>
            <div className="text-sm text-muted-foreground">Positive Feedback</div>
            <div className="mt-2 flex gap-1">
              <Badge className="bg-green-100 text-green-800">
                {feedbackSentiment.positive || 0} Positive
              </Badge>
              <Badge className="bg-red-100 text-red-800">
                {feedbackSentiment.negative || 0} Negative
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium mb-2">Feedback by Type</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feedbackTypeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8">
                    {feedbackTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-2">Sentiment Analysis</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sentimentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8">
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium mb-2">Recent Feedback</h3>
          <div className="space-y-4">
            {recentFeedback.map((feedback) => (
              <div key={feedback.id} className="border rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Tenant {feedback.tenantId.substring(0, 6)}</span>
                      <Badge variant="outline" className="text-xs">
                        {feedback.type}
                      </Badge>
                      <Badge className={`text-xs ${getSentimentColor(feedback.sentiment)}`}>
                        {feedback.sentiment}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm">{feedback.message}</p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(feedback.date).toLocaleDateString()}
                  </div>
                </div>
                <div className="mt-2 flex justify-between items-center">
                  <div className="text-xs text-muted-foreground">
                    {feedback.resolved ? (
                      <span className="text-green-600">Resolved</span>
                    ) : (
                      <span className="text-amber-600">Pending</span>
                    )}
                  </div>
                  <button className="text-xs text-blue-600 hover:underline">
                    {feedback.resolved ? 'View Details' : 'Resolve'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SatisfactionSection;
