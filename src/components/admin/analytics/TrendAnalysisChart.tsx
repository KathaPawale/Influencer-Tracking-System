import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';

const trendData = [
  { month: 'Jan', revenue: 320000, orders: 45, avgOrderValue: 7111 },
  { month: 'Feb', revenue: 280000, orders: 38, avgOrderValue: 7368 },
  { month: 'Mar', revenue: 410000, orders: 62, avgOrderValue: 6613 },
  { month: 'Apr', revenue: 380000, orders: 55, avgOrderValue: 6909 },
  { month: 'May', revenue: 520000, orders: 78, avgOrderValue: 6667 },
  { month: 'Jun', revenue: 480000, orders: 72, avgOrderValue: 6667 },
  { month: 'Jul', revenue: 560000, orders: 85, avgOrderValue: 6588 },
  { month: 'Aug', revenue: 620000, orders: 92, avgOrderValue: 6739 },
  { month: 'Sep', revenue: 580000, orders: 88, avgOrderValue: 6591 },
  { month: 'Oct', revenue: 710000, orders: 105, avgOrderValue: 6762 },
  { month: 'Nov', revenue: 825000, orders: 118, avgOrderValue: 6992 },
  { month: 'Dec', revenue: 890000, orders: 132, avgOrderValue: 6742 },
];

const TrendAnalysisChart = () => {
  const currentRevenue = trendData[trendData.length - 1].revenue;
  const previousRevenue = trendData[trendData.length - 2].revenue;
  const growthPercent = ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1);

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Sales Trend Analysis
          </CardTitle>
          <p className="text-sm text-muted-foreground">12-month performance overview</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-foreground">₹{(currentRevenue / 100000).toFixed(1)}L</p>
          <p className="text-sm text-green-600">↑ {growthPercent}% vs last month</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis 
                dataKey="month" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                yAxisId="left"
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'Revenue') return [`₹${value.toLocaleString('en-IN')}`, name];
                  return [value, name];
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="revenue" 
                stroke="hsl(217, 91%, 60%)" 
                strokeWidth={3}
                dot={{ fill: 'hsl(217, 91%, 60%)', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                name="Revenue"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="orders" 
                stroke="hsl(142, 76%, 36%)" 
                strokeWidth={2}
                dot={{ fill: 'hsl(142, 76%, 36%)', strokeWidth: 2 }}
                name="Orders"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default TrendAnalysisChart;
