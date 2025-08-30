import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Badge } from '../../../components/ui/Badge';
import { ArrowUp, ArrowDown, DollarSign, TrendingUp, TrendingDown, CreditCard, Percent } from 'lucide-react';

interface FinancialSectionProps {
  data: {
    onTimePaymentRate: number;
    totalMonthlyRent: number;
    revenueFromAddons: number;
    discountRedemptions: number;
    paymentTrend: number[];
  };
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const getTrendIcon = (value: number) => {
  const Icon = value >= 0 ? ArrowUp : ArrowDown;
  const color = value >= 0 ? 'text-green-500' : 'text-red-500';
  return <Icon className={`h-4 w-4 ${color}`} />;
};

export const FinancialSection = ({ data }: FinancialSectionProps) => {
  const { onTimePaymentRate, totalMonthlyRent, revenueFromAddons, discountRedemptions, paymentTrend } = data;

  // Generate monthly payment trend data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = new Date().getMonth();
  const paymentTrendData = months.map((month, index) => ({
    name: month,
    payments: paymentTrend[index] || 0,
    trend: index <= currentMonth ? (paymentTrend[index] || 0) : null,
  }));

  // Calculate month-over-month change
  const currentMonthPayments = paymentTrend[currentMonth] || 0;
  const previousMonthPayments = currentMonth > 0 ? paymentTrend[currentMonth - 1] : 0;
  const momChange = previousMonthPayments 
    ? ((currentMonthPayments - previousMonthPayments) / previousMonthPayments) * 100 
    : 0;

  // Calculate revenue metrics
  const totalRevenue = totalMonthlyRent + revenueFromAddons;
  const revenueFromRentPercentage = (totalMonthlyRent / totalRevenue) * 100;
  const revenueFromAddonsPercentage = (revenueFromAddons / totalRevenue) * 100;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Financial Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                <DollarSign className="h-5 w-5" />
              </div>
              <div className="flex items-center">
                {getTrendIcon(momChange)}
                <span className={`text-sm font-medium ${momChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {Math.abs(momChange).toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="mt-3">
              <p className="text-sm text-muted-foreground">Total Monthly Revenue</p>
              <p className="text-xl font-semibold">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-green-100 text-green-600">
                <CreditCard className="h-5 w-5" />
              </div>
              <Badge variant={onTimePaymentRate > 90 ? 'default' : 'destructive'} className="text-xs">
                {onTimePaymentRate > 90 ? 'Good' : 'Needs Attention'}
              </Badge>
            </div>
            <div className="mt-3">
              <p className="text-sm text-muted-foreground">On-Time Payments</p>
              <p className="text-xl font-semibold">{onTimePaymentRate}%</p>
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                <TrendingUp className="h-5 w-5" />
              </div>
              <Badge variant="outline" className="text-xs">
                {revenueFromAddons > 0 ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="mt-3">
              <p className="text-sm text-muted-foreground">Add-on Revenue</p>
              <p className="text-xl font-semibold">{formatCurrency(revenueFromAddons)}</p>
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
                <TrendingDown className="h-5 w-5" />
              </div>
              <div className="text-xs text-muted-foreground">
                {discountRedemptions} redemptions
              </div>
            </div>
            <div className="mt-3">
              <p className="text-sm text-muted-foreground">Discounts Applied</p>
              <p className="text-xl font-semibold">{formatCurrency(discountRedemptions * 50)}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium mb-3">Revenue Breakdown</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={[
                    { name: 'Rent', value: revenueFromRentPercentage },
                    { name: 'Add-ons', value: revenueFromAddonsPercentage },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis unit="%" domain={[0, 100]} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-sm text-muted-foreground">Rent</p>
                <p className="font-medium">{formatCurrency(totalMonthlyRent)}</p>
                <p className="text-xs text-muted-foreground">{revenueFromRentPercentage.toFixed(1)}% of total</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Add-ons</p>
                <p className="font-medium">{formatCurrency(revenueFromAddons)}</p>
                <p className="text-xs text-muted-foreground">{revenueFromAddonsPercentage.toFixed(1)}% of total</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-3">Payment Trends</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={paymentTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Payments']} />
                  <Line
                    type="monotone"
                    dataKey="payments"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="p-3 border rounded-lg">
                <p className="text-sm text-muted-foreground">Current Month</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-semibold">{formatCurrency(currentMonthPayments)}</span>
                  {currentMonth > 0 && (
                    <span className={`text-xs ${momChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {momChange >= 0 ? '+' : ''}{momChange.toFixed(1)}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">vs previous month</p>
              </div>
              <div className="p-3 border rounded-lg">
                <p className="text-sm text-muted-foreground">Avg. Payment</p>
                <p className="text-xl font-semibold">
                  {formatCurrency(
                    paymentTrend.slice(0, currentMonth + 1).reduce((a, b) => a + b, 0) / Math.max(1, currentMonth + 1)
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-1">per month</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FinancialSection;
