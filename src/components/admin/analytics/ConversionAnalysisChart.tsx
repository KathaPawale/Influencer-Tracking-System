import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const conversionData = [
  { name: 'Pitch Deck', clicks: 2450, purchases: 89, rate: 3.6 },
  { name: 'Premium Pack', clicks: 1820, purchases: 45, rate: 2.5 },
  { name: 'Financial Model', clicks: 1560, purchases: 62, rate: 4.0 },
  { name: 'Valuation', clicks: 980, purchases: 28, rate: 2.9 },
  { name: 'Investor Connect', clicks: 3200, purchases: 34, rate: 1.1 },
  { name: 'Strategy', clicks: 890, purchases: 156, rate: 17.5 },
];

const ConversionAnalysisChart = () => {
  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg">Conversion Analysis</CardTitle>
        <p className="text-sm text-muted-foreground">Clicks vs Successful Purchases</p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={conversionData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                angle={-20}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                yAxisId="left"
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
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
              />
              <Legend />
              <Bar 
                yAxisId="left"
                dataKey="clicks" 
                fill="hsl(217, 91%, 60%)" 
                radius={[4, 4, 0, 0]}
                name="Clicks"
              />
              <Bar 
                yAxisId="right"
                dataKey="purchases" 
                fill="hsl(142, 76%, 36%)" 
                radius={[4, 4, 0, 0]}
                name="Purchases"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">10,900</p>
            <p className="text-xs text-muted-foreground">Total Clicks</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">414</p>
            <p className="text-xs text-muted-foreground">Total Purchases</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">3.8%</p>
            <p className="text-xs text-muted-foreground">Avg. Conversion</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ConversionAnalysisChart;
