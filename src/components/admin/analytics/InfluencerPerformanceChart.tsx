import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { getInfluencers, refreshInfluencersData } from '@/lib/influencerStore';

const COLORS = [
  'hsl(217, 91%, 60%)',   // Blue
  'hsl(142, 76%, 36%)',   // Green
  'hsl(280, 65%, 60%)',   // Purple
  'hsl(45, 93%, 47%)',    // Yellow
  'hsl(0, 84%, 60%)',     // Red
  'hsl(var(--muted))',    // Muted
];

const InfluencerPerformanceChart = () => {
  const [chartData, setChartData] = useState<any[]>([]);

  // Calculate and update chart data from real influencer store
  useEffect(() => {
    const updateChart = () => {
      // Refresh influencer data to get latest
      refreshInfluencersData();
      const influencersData = getInfluencers();
      
      // Calculate total revenue
      const totalRevenue = influencersData.reduce((sum, inf) => sum + inf.revenue, 0);
      
      // Calculate percentages for each influencer
      const data = influencersData.map((influencer, index) => ({
        name: influencer.name,
        value: Math.round((influencer.revenue / totalRevenue) * 100),
        revenue: influencer.revenue,
        color: COLORS[index % COLORS.length],
      }));

      // Sort by value descending
      data.sort((a, b) => b.value - a.value);
      
      setChartData(data);
    };

    updateChart();
    
    // Re-calculate every 5 seconds to catch any updates from actions
    const interval = setInterval(updateChart, 5000);
    
    return () => clearInterval(interval);
  }, []);

  if (chartData.length === 0) {
    return (
      <Card className="border-border h-full">
        <CardHeader>
          <CardTitle className="text-lg">Influencer Performance</CardTitle>
          <p className="text-sm text-muted-foreground">Sales contribution by influencer</p>
        </CardHeader>
        <CardContent>
          <div className="h-[280px] flex items-center justify-center">
            <p className="text-muted-foreground">Loading influencer data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border h-full">
      <CardHeader>
        <CardTitle className="text-lg">Influencer Performance</CardTitle>
        <p className="text-sm text-muted-foreground">Real-time sales contribution by influencer</p>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={60}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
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
                formatter={(value: number, name) => {
                  if (name === 'revenue') return [`₹${(value / 100000).toFixed(1)}L`, 'Revenue'];
                  return [`${value}%`, 'Contribution'];
                }}
                labelFormatter={(label) => label}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2 mt-4 max-h-[200px] overflow-y-auto">
          {chartData.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-muted-foreground font-medium">{item.name}</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold">{item.value}%</div>
                <div className="text-xs text-muted-foreground">₹{(item.revenue / 100000).toFixed(1)}L</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default InfluencerPerformanceChart;
