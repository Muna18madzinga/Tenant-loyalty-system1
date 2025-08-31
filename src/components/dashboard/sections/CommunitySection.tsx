import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Calendar, Users, ArrowRight, Award, MessageSquare, ThumbsUp } from 'lucide-react';

interface CommunitySectionProps {
  data: {
    totalEvents: number;
    upcomingEvents: Array<{
      id: string;
      name: string;
      type: string;
      date: string;
      attendees: number;
      maxAttendees: number;
    }>;
    avgEventAttendance: number;
    totalReferrals: number;
    topReferrers: Array<{
      id: string;
      name: string;
      referrals: number;
    }>;
  };
}

const getEventTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case 'social':
      return 'bg-blue-100 text-blue-800';
    case 'workshop':
      return 'bg-green-100 text-green-800';
    case 'meeting':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const CommunitySection = ({ data }: CommunitySectionProps) => {
  const { totalEvents, upcomingEvents, avgEventAttendance, totalReferrals, topReferrers } = data;

  // Prepare data for the event attendance chart
  const eventData = upcomingEvents.map(event => ({
    name: event.name,
    attendance: (event.attendees / event.maxAttendees) * 100,
    max: 100
  }));

  // Sort events by date (closest first)
  const sortedEvents = [...upcomingEvents].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  ).slice(0, 3); // Show only the next 3 events

  return (
    <Card>
      <CardHeader>
        <CardTitle>Community Engagement</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mb-2">
              <Calendar className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">{totalEvents}</div>
            <div className="text-sm text-muted-foreground">Total Events</div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="p-3 rounded-full bg-green-100 text-green-600 mb-2">
              <Users className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">{Math.round(avgEventAttendance)}%</div>
            <div className="text-sm text-muted-foreground">Avg. Attendance</div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600 mb-2">
              <Award className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">{totalReferrals}</div>
            <div className="text-sm text-muted-foreground">Total Referrals</div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
            <div className="p-3 rounded-full bg-amber-100 text-amber-600 mb-2">
              <ThumbsUp className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">
              {Math.round(
                (upcomingEvents.reduce((sum, event) => sum + event.attendees, 0) /
                  upcomingEvents.reduce((sum, event) => sum + event.maxAttendees, 0)) *
                  100 || 0
              )}
              %
            </div>
            <div className="text-sm text-muted-foreground">Avg. Event Fill Rate</div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
            <h3 className="text-sm font-medium mb-3">Upcoming Events</h3>
            <div className="space-y-4">
              {sortedEvents.length > 0 ? (
                sortedEvents.map((event) => (
                  <div key={event.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{event.name}</h4>
                          <Badge className={getEventTypeColor(event.type)} variant="outline">
                            {event.type}
                          </Badge>
                        </div>
                        <div className="flex items-center mt-1 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(event.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>

                    <div className="mt-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">
                          {event.attendees} / {event.maxAttendees} attendees
                        </span>
                        <span className="font-medium">
                          {Math.round((event.attendees / event.maxAttendees) * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            event.attendees / event.maxAttendees > 0.8
                              ? 'bg-green-500'
                              : event.attendees / event.maxAttendees > 0.5
                              ? 'bg-blue-500'
                              : 'bg-yellow-500'
                          }`}
                          style={{
                            width: `${Math.min(100, (event.attendees / event.maxAttendees) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 border rounded-lg">
                  <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No upcoming events scheduled</p>
                </div>
              )}
              <div className="text-right">
                <Button variant="ghost" size="sm" className="text-blue-600">
                  View All Events <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-3">Top Referrers</h3>
            <div className="space-y-4">
              {topReferrers.length > 0 ? (
                <>
                  {topReferrers.map((referrer, index) => (
                    <div key={referrer.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{referrer.name}</p>
                          <p className="text-xs text-muted-foreground">Tenant ID: {referrer.id}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="gap-1">
                        {referrer.referrals} {referrer.referrals === 1 ? 'Referral' : 'Referrals'}
                      </Badge>
                    </div>
                  ))}
                  <div className="text-right">
                    <Button variant="ghost" size="sm" className="text-blue-600">
                      View All Referrals <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 border rounded-lg">
                  <Users className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No referral data available</p>
                </div>
              )}
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-medium mb-3">Event Attendance</h3>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={eventData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis dataKey="name" type="category" width={80} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Attendance']} />
                    <Bar dataKey="attendance" name="Attendance" radius={[0, 4, 4, 0]}>
                      {eventData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.attendance > 80
                              ? '#10B981' // green
                              : entry.attendance > 50
                              ? '#3B82F6' // blue
                              : '#F59E0B' // amber
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommunitySection;
