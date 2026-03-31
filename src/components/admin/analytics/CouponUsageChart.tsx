import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Ticket } from 'lucide-react';

const couponData = [
  { code: 'STARTUP50', uses: 245, savings: 612500, color: 'hsl(217, 91%, 60%)' },
  { code: 'EARLY20', uses: 189, savings: 378000, color: 'hsl(142, 76%, 36%)' },
  { code: 'PITCH25', uses: 156, savings: 390000, color: 'hsl(280, 65%, 60%)' },
  { code: 'VIP30', uses: 98, savings: 294000, color: 'hsl(45, 93%, 47%)' },
  { code: 'NEWUSER', uses: 67, savings: 134000, color: 'hsl(0, 84%, 60%)' },
];

const formatCurrency = (value: number) => {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return `₹${value.toLocaleString('en-IN')}`;
};

const CouponUsageChart = () => {
  const totalUses = couponData.reduce((acc, curr) => acc + curr.uses, 0);
  const totalSavings = couponData.reduce((acc, curr) => acc + curr.savings, 0);

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Ticket className="w-5 h-5" />
          Coupon Usage Analysis
        </CardTitle>
        <p className="text-sm text-muted-foreground">Most used coupon codes</p>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={couponData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis 
                type="number"
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                type="category"
                dataKey="code" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={80}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                formatter={(value: number, name: string) => [value, 'Uses']}
              />
              <Bar 
                dataKey="uses" 
                radius={[0, 4, 4, 0]}
              >
                {couponData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <p className="text-2xl font-bold text-foreground">{totalUses}</p>
            <p className="text-xs text-muted-foreground">Total Redemptions</p>
          </div>
          <div className="text-center p-3 bg-muted/30 rounded-lg">
            <p className="text-2xl font-bold text-foreground">{formatCurrency(totalSavings)}</p>
            <p className="text-xs text-muted-foreground">Customer Savings</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CouponUsageChart;
