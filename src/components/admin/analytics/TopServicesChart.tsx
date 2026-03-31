import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy } from 'lucide-react';

const topServicesData = [
  { name: 'Investor Connect', sales: 312000, units: 45, color: 'hsl(217, 91%, 60%)' },
  { name: 'Pitch Deck Creation', sales: 245000, units: 89, color: 'hsl(142, 76%, 36%)' },
  { name: 'Premium Pitch Deck', sales: 198000, units: 34, color: 'hsl(280, 65%, 60%)' },
  { name: 'Financial Model', sales: 156000, units: 62, color: 'hsl(45, 93%, 47%)' },
  { name: 'Business Valuation', sales: 89000, units: 28, color: 'hsl(0, 84%, 60%)' },
  { name: 'Strategy Session', sales: 67000, units: 156, color: 'hsl(200, 70%, 50%)' },
];

const formatCurrency = (value: number) => {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return `₹${(value / 1000).toFixed(0)}K`;
};

const TopServicesChart = () => {
  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Top Selling Services
        </CardTitle>
        <p className="text-sm text-muted-foreground">Best performers by revenue</p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topServicesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
                tickLine={false}
                axisLine={false}
                angle={-25}
                textAnchor="end"
                height={80}
                interval={0}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                formatter={(value: number, name: string) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
              />
              <Bar 
                dataKey="sales" 
                radius={[4, 4, 0, 0]}
              >
                {topServicesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2 mt-4 pt-4 border-t border-border">
          {topServicesData.slice(0, 3).map((service, index) => (
            <div key={service.name} className="flex items-center justify-between p-2 rounded-lg bg-muted/20">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <span className="text-sm font-medium">{service.name}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">{formatCurrency(service.sales)}</p>
                <p className="text-xs text-muted-foreground">{service.units} units</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default TopServicesChart;
