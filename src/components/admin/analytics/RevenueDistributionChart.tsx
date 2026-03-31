import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { getServices } from '@/lib/servicesStore';

const revenueData = [
  { name: 'Pitch Deck Creation', value: 245000, color: 'hsl(217, 91%, 60%)' },
  { name: 'Premium Pitch Deck', value: 198000, color: 'hsl(142, 76%, 36%)' },
  { name: 'Financial Model', value: 156000, color: 'hsl(280, 65%, 60%)' },
  { name: 'Business Valuation', value: 89000, color: 'hsl(45, 93%, 47%)' },
  { name: 'Investor Connect', value: 312000, color: 'hsl(0, 84%, 60%)' },
  { name: 'Strategy Session', value: 67000, color: 'hsl(200, 70%, 50%)' },
];

const totalRevenue = revenueData.reduce((acc, curr) => acc + curr.value, 0);

const formatCurrency = (value: number) => {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return `₹${value.toLocaleString('en-IN')}`;
};

const RevenueDistributionChart = () => {
  return (
    <Card className="border-border h-full">
      <CardHeader>
        <CardTitle className="text-lg">Revenue Distribution</CardTitle>
        <p className="text-sm text-muted-foreground">Revenue by service category</p>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center">
          <div className="relative">
            <ResponsiveContainer width={200} height={200}>
              <PieChart>
                <Pie
                  data={revenueData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {revenueData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-muted-foreground">Total</span>
              <span className="text-lg font-bold text-foreground">{formatCurrency(totalRevenue)}</span>
            </div>
          </div>
        </div>
        <div className="space-y-2 mt-4">
          {revenueData.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-muted-foreground truncate max-w-[120px]">{item.name}</span>
              </div>
              <span className="text-xs font-medium">{formatCurrency(item.value)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RevenueDistributionChart;
