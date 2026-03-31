import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, 
  Bar, 
  LineChart,
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { getAllOrders } from '@/lib/ordersStore';

const SalesTrendChart = () => {
  const [view, setView] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);

  // Calculate real data from orders
  useEffect(() => {
    const calculateTrendData = () => {
      const allOrders = getAllOrders();
      
      // ===== DAILY DATA (Last 7 days) =====
      const today = new Date();
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dailyMap = new Map<string, number>();
      
      Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - i));
        const dayStr = dayNames[date.getDay()];
        const dateStr = date.toDateString();
        
        const dayTotal = allOrders
          .filter(o => new Date(o.timestamp).toDateString() === dateStr)
          .reduce((sum, o) => sum + (o.finalPrice || 0), 0);
        
        dailyMap.set(dayStr, dayTotal);
      });
      
      const newDailyData = Array.from(dailyMap.entries()).map(([name, sales]) => ({
        name,
        revenue: sales,
        orders: allOrders.filter(o => dayNames[new Date(o.timestamp).getDay()] === name).length
      }));
      
      setDailyData(newDailyData);
      
      // ===== WEEKLY DATA (Last 4 weeks) =====
      const weeklyMap = new Map<string, { revenue: number; count: number }>();
      
      Array.from({ length: 4 }, (_, wIdx) => {
        const weekNum = 4 - wIdx;
        const weekStart = new Date(today);
        weekStart.setDate(weekStart.getDate() - (wIdx * 7 + 6));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        const weekTotal = allOrders
          .filter(o => {
            const oDate = new Date(o.timestamp);
            return oDate >= weekStart && oDate <= weekEnd;
          })
          .reduce((sum, o) => sum + (o.finalPrice || 0), 0);
        
        const weekOrders = allOrders.filter(o => {
          const oDate = new Date(o.timestamp);
          return oDate >= weekStart && oDate <= weekEnd;
        }).length;
        
        weeklyMap.set(`Week ${weekNum}`, { revenue: weekTotal, count: weekOrders });
      });
      
      const newWeeklyData = Array.from(weeklyMap.entries()).map(([name, data]) => ({
        name,
        revenue: data.revenue,
        orders: data.count
      }));
      
      setWeeklyData(newWeeklyData);
      
      // ===== MONTHLY DATA (12 months) =====
      const monthlyMap = new Map<string, { revenue: number; count: number }>();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      Array.from({ length: 12 }, (_, i) => {
        const monthIdx = (new Date().getMonth() - 11 + i) % 12;
        const yearOffset = Math.floor((new Date().getMonth() - 11 + i) / 12);
        const monthName = monthNames[monthIdx];
        
        const monthTotal = allOrders
          .filter(o => {
            const oDate = new Date(o.timestamp);
            return oDate.getMonth() === monthIdx && 
                   oDate.getFullYear() === new Date().getFullYear() + yearOffset;
          })
          .reduce((sum, o) => sum + (o.finalPrice || 0), 0);
        
        const monthOrders = allOrders.filter(o => {
          const oDate = new Date(o.timestamp);
          return oDate.getMonth() === monthIdx && 
                 oDate.getFullYear() === new Date().getFullYear() + yearOffset;
        }).length;
        
        monthlyMap.set(monthName, { revenue: monthTotal, count: monthOrders });
      });
      
      const newMonthlyData = Array.from(monthlyMap.entries()).map(([name, data]) => ({
        name,
        revenue: data.revenue,
        orders: data.count
      }));
      
      setMonthlyData(newMonthlyData);
    };
    
    calculateTrendData();
    
    // Refresh on storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_orders') {
        calculateTrendData();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('paymentProcessed', calculateTrendData);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('paymentProcessed', calculateTrendData);
    };
  }, []);

  const getData = () => {
    switch (view) {
      case 'weekly': return weeklyData;
      case 'monthly': return monthlyData;
      default: return dailyData;
    }
  };

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Sales Trend Analysis</CardTitle>
        <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
          <TabsList className="h-8">
            <TabsTrigger value="daily" className="text-xs px-3">Daily</TabsTrigger>
            <TabsTrigger value="weekly" className="text-xs px-3">Weekly</TabsTrigger>
            <TabsTrigger value="monthly" className="text-xs px-3">Monthly</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={getData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis 
                dataKey="name" 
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
                yAxisId="left"
                tickFormatter={(value) => `₹${(value / 100000).toFixed(1)}L`}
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
                formatter={(value: number) => (typeof value === 'number' ? value.toLocaleString('en-IN') : value)}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone"
                dataKey="revenue" 
                stroke="hsl(217, 91%, 60%)" 
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Revenue"
              />
              <Line 
                yAxisId="right"
                type="monotone"
                dataKey="orders" 
                stroke="hsl(142, 71%, 45%)" 
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Orders"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default SalesTrendChart;
