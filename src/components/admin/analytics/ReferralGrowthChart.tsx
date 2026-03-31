import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { TrendingUp } from 'lucide-react';

const referralGrowthData = [
  { month: 'Jul', revenue: 8200, customers: 12, referrals: 45, clicks: 320 },
  { month: 'Aug', revenue: 15400, customers: 28, referrals: 89, clicks: 580 },
  { month: 'Sep', revenue: 24800, customers: 45, referrals: 156, clicks: 920 },
  { month: 'Oct', revenue: 38500, customers: 72, referrals: 278, clicks: 1450 },
  { month: 'Nov', revenue: 56200, customers: 118, referrals: 412, clicks: 2100 },
  { month: 'Dec', revenue: 82500, customers: 169, referrals: 601, clicks: 3200 },
  { month: 'Jan', revenue: 106700, customers: 195, referrals: 712, clicks: 4100 },
];

const summaryStats = [
  { label: 'Revenue', value: '₹10.67L', highlight: false },
  { label: 'New Customers', value: '195', highlight: false },
  { label: 'New Referrals', value: '712', highlight: true },
  { label: 'Clicks', value: '4,100', highlight: false },
  { label: 'Cancellations', value: '3', highlight: false },
];

const ReferralGrowthChart = () => {
  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Referral Growth Overview
          </CardTitle>
          <p className="text-sm text-muted-foreground">Cumulative referral performance over time</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Timeframe:</span>
          <select className="text-xs border border-primary/30 text-primary rounded-full px-3 py-1 bg-primary/5 font-medium">
            <option>01 Jul 2025 – 31 Jan 2026</option>
            <option>Last 6 months</option>
            <option>Last 12 months</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={referralGrowthData}>
              <defs>
                <linearGradient id="colorReferrals" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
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
              />
              <Area 
                type="monotone" 
                dataKey="referrals" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2.5} 
                fill="url(#colorReferrals)" 
                name="Referrals"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Stats Row */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
          {summaryStats.map((stat) => (
            <div 
              key={stat.label} 
              className={`text-center px-3 py-2 rounded-lg ${stat.highlight ? 'bg-primary/10 border border-primary/20' : ''}`}
            >
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className={`text-lg font-bold ${stat.highlight ? 'text-primary' : 'text-foreground'}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReferralGrowthChart;
