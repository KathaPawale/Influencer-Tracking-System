import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { DollarSign } from 'lucide-react';

const revenueTimeline = [
  { week: 'W1', gross: 42000, net: 35700, commissions: 6300 },
  { week: 'W2', gross: 58000, net: 49300, commissions: 8700 },
  { week: 'W3', gross: 51000, net: 43350, commissions: 7650 },
  { week: 'W4', gross: 72000, net: 61200, commissions: 10800 },
  { week: 'W5', gross: 85000, net: 72250, commissions: 12750 },
  { week: 'W6', gross: 68000, net: 57800, commissions: 10200 },
  { week: 'W7', gross: 95000, net: 80750, commissions: 14250 },
  { week: 'W8', gross: 110000, net: 93500, commissions: 16500 },
];

const RevenueTimelineChart = () => {
  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-primary" />
          Revenue vs Commissions Timeline
        </CardTitle>
        <p className="text-sm text-muted-foreground">Weekly gross revenue, net revenue, and commissions paid</p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenueTimeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis 
                dataKey="week" 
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
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))', 
                  borderRadius: '8px', 
                  fontSize: '12px' 
                }} 
                formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, '']} 
              />
              <Legend />
              <Line type="monotone" dataKey="gross" name="Gross Revenue" stroke="hsl(217, 91%, 60%)" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="net" name="Net Revenue" stroke="hsl(142, 76%, 36%)" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="commissions" name="Commissions" stroke="hsl(0, 84%, 60%)" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default RevenueTimelineChart;
