import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Copy,
  Share2
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatPrice } from '@/lib/servicesStore';
import { getInfluencers, refreshInfluencersData } from '@/lib/influencerStore';
import { getAllOrders } from '@/lib/ordersStore';
import SalesTrendChart from '@/components/admin/analytics/SalesTrendChart';
import RevenueDistributionChart from '@/components/admin/analytics/RevenueDistributionChart';
import TrendingPromoters from '@/components/admin/analytics/TrendingPromoters';
import { RefreshCw } from 'lucide-react';

const AdminDashboard = () => {
  const [topInfluencers, setTopInfluencers] = useState<Array<{ name: string; code: string; sales: number; revenue: number }>>([]);
  const [recentSalesData, setRecentSalesData] = useState<any[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  
  // Real stats from actual data
  const [realStats, setRealStats] = useState([
    { label: 'Total Revenue', value: 0, change: 0, icon: DollarSign, format: 'currency' },
    { label: 'Total Sales', value: 0, change: 0, icon: ShoppingBag, format: 'number' },
    { label: 'Active Influencers', value: 0, change: 0, icon: Users, format: 'number' },
    { label: 'Avg Order Value', value: 0, change: 0, icon: TrendingUp, format: 'currency' },
  ]);
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Calculate real stats from data
  const calculateRealStats = () => {
    try {
      refreshInfluencersData();
      const influencers = getInfluencers();
      const allOrders = getAllOrders();

      // Filter only influencer-referred orders (exclude direct sales)
      const influencerOrders = allOrders.filter((order: any) => order.influencerId && order.influencerId > 0);
      
      // Calculate totals from influencer orders only (using finalPrice - actual amount paid after discount)
      const totalRevenue = influencerOrders.reduce((sum: number, order: any) => sum + (order.finalPrice || 0), 0);
      const totalSales = influencerOrders.length;
      const activeInfluencers = influencers.filter((inf: any) => inf.sales > 0).length;
      const avgOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;
      
      // Calculate total commission paid to influencers
      const totalCommissionPaid = influencerOrders.reduce((sum: number, order: any) => {
        const orderInfluencer = influencers.find((inf: any) => inf.id === order.influencerId);
        if (orderInfluencer) {
          // Find tier based on influencer's current referral count
          const stat = getInfluencers().find((inf: any) => inf.id === order.influencerId);
          if (stat) {
            // Find commission tier based on sales count
            const { COMMISSION_TIERS } = require('@/lib/commissionCalculator');
            const tier = COMMISSION_TIERS.find((t: any) => stat.sales >= t.minReferrals && stat.sales <= t.maxReferrals);
            if (tier) {
              const commissionRate = tier.commissionRate + (tier.bonus || 0);
              const commission = (order.finalPrice * commissionRate) / 100;
              return sum + commission;
            }
          }
        }
        return sum + (order.commissionAmount || 0);
      }, 0);

      setRealStats([
        { label: 'Total Influencer Revenue', value: totalRevenue, change: 0, icon: DollarSign, format: 'currency' },
        { label: 'Influencer Sales', value: totalSales, change: 0, icon: ShoppingBag, format: 'number' },
        { label: 'Total Commission Paid', value: totalCommissionPaid, change: 0, icon: TrendingUp, format: 'currency' },
        { label: 'Active Influencers', value: activeInfluencers, change: 0, icon: Users, format: 'number' },
      ]);
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  // Load fresh data
  useEffect(() => {
    const loadData = () => {
      console.log('🔄 Dashboard loadData() called');
      setIsRefreshing(true);
      
      // Calculate real stats
      calculateRealStats();
      
      // Load influencer data
      refreshInfluencersData();
      const influencers = getInfluencers();
      console.log('📊 Influencers loaded:', influencers.length);
      
      const top = influencers
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 3)
        .map(inf => ({
          name: inf.name,
          code: inf.code,
          sales: inf.sales,
          revenue: inf.revenue
        }));
      
      console.log('📊 Top influencers:', top);
      setTopInfluencers(top);

      // Load real orders data for recent sales
      const allOrders = getAllOrders();
      console.log('📦 Total orders loaded:', allOrders.length);
      console.log('📦 Raw orders sample:', allOrders.slice(0, 2));
      
      const sortedOrders = allOrders
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5)
        .map((order, idx) => {
          try {
            const sale = {
              id: order.orderId || `ORD-${idx}`,
              customer: order.customerName || 'Unknown',
              service: order.serviceName || 'Unknown Service',
              amount: order.finalPrice || order.amount || 0,
              referrer: order.influencerName || 'Direct',
              date: order.timestamp ? new Date(order.timestamp).toLocaleDateString('en-IN') : 'N/A',
            };
            console.log(`📊 Mapped order ${idx}:`, sale);
            return sale;
          } catch (error) {
            console.error(`❌ Error mapping order ${idx}:`, error, order);
            return null;
          }
        })
        .filter(Boolean);
      
      console.log('📊 Recent sales to display:', sortedOrders.length);
      console.log('📊 Recent sales data:', sortedOrders);
      setRecentSalesData(sortedOrders);
      
      setLastUpdated(new Date());
      setIsRefreshing(false);
    };

    // Initial load
    console.log('🚀 Dashboard mounted, initial load starting...');
    loadData();

    // Listen for real-time payment events
    const handlePaymentProcessed = () => {
      console.log('📊 Payment processed, refreshing dashboard...');
      loadData();
    };

    const handleCommissionUpdated = () => {
      console.log('📊 Commission updated, refreshing dashboard...');
      loadData();
    };

    // Add event listeners for instant updates
    window.addEventListener('paymentProcessed', handlePaymentProcessed);
    window.addEventListener('commissionUpdated', handleCommissionUpdated);

    // Listen to localStorage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_orders' || e.key === 'pitch_powerhouse_influencers') {
        console.log('📊 Data updated in storage, refreshing dashboard...');
        loadData();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Fallback: Refresh every 2 seconds
    const interval = setInterval(loadData, 2000);

    return () => {
      window.removeEventListener('paymentProcessed', handlePaymentProcessed);
      window.removeEventListener('commissionUpdated', handleCommissionUpdated);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleExport = () => {
    const csvContent = "Customer,Service,Amount,Referrer,Date\n" +
      recentSalesData.map(s => `${s.customer},${s.service},${s.amount},${s.referrer},${s.date}`).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sales-report.csv';
    a.click();
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">NIKHIL PARMAR • Welcome back! Here's your business overview. • 🔄 Real-time data</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 items-start sm:items-center">
          <div className="text-right text-xs text-muted-foreground">
            <p>Last updated: {lastUpdated.toLocaleTimeString('en-IN')}</p>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:shadow-lg transition-all text-sm sm:text-base"
          >
            <Download size={18} />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {realStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="stat-card"
          >
            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div className="p-2 sm:p-3 rounded-xl bg-primary/10">
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <span className={`flex items-center gap-1 text-xs sm:text-sm font-medium ${
                stat.change >= 0 ? 'text-success' : 'text-destructive'
              }`}>
                {stat.change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {Math.abs(stat.change)}%
              </span>
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold text-foreground mb-1">
              {stat.format === 'currency' ? formatPrice(stat.value) : stat.value.toLocaleString()}
            </div>
            <div className="text-muted-foreground text-xs sm:text-sm">{stat.label}</div>
          </motion.div>
        ))}
      </div>


      <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Recent Sales */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-card p-4 sm:p-6"
        >
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">Recent Sales</h2>
            <span className="badge-primary text-xs">Last 7 days</span>
          </div>

          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 sm:px-2 text-xs sm:text-sm font-medium text-muted-foreground">Customer</th>
                  <th className="text-left py-3 px-2 text-xs sm:text-sm font-medium text-muted-foreground hidden sm:table-cell">Service</th>
                  <th className="text-left py-3 px-2 text-xs sm:text-sm font-medium text-muted-foreground">Amount</th>
                  <th className="text-left py-3 px-2 text-xs sm:text-sm font-medium text-muted-foreground">Referrer</th>
                </tr>
              </thead>
              <tbody>
                {recentSalesData && recentSalesData.length > 0 ? (
                  recentSalesData.map((sale) => (
                    <tr key={sale.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                      <td className="py-3 px-4 sm:px-2">
                        <div className="font-medium text-foreground text-sm">{sale.customer}</div>
                        <div className="text-xs text-muted-foreground sm:hidden">{sale.service}</div>
                      </td>
                      <td className="py-3 px-2 text-sm text-muted-foreground hidden sm:table-cell">{sale.service}</td>
                      <td className="py-3 px-2 font-semibold text-foreground text-sm">{formatPrice(sale.amount)}</td>
                      <td className="py-3 px-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          sale.referrer === 'Direct' 
                            ? 'bg-secondary text-secondary-foreground'
                            : 'bg-primary/10 text-primary'
                        }`}>
                          {sale.referrer}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-muted-foreground">
                      <div className="text-sm">No sales data yet. Create a sale to see it here.</div>
                      <div className="text-xs text-muted-foreground/70 mt-1">
                        (Orders: {recentSalesData?.length || 0}) Check console for logs
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Top Influencers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-4 sm:p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-foreground">Top Performers</h2>
          </div>

          <div className="space-y-3">
            {topInfluencers.map((influencer, index) => (
              <div 
                key={influencer.code}
                className="flex items-center justify-between py-3 px-3 border border-border/20 rounded-lg hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  {/* Number */}
                  <div className="text-base font-bold text-muted-foreground min-w-6">
                    {index + 1}
                  </div>

                  {/* Name & Sales */}
                  <div className="flex-1">
                    <div className="font-semibold text-foreground text-sm">{influencer.name}</div>
                    <div className="text-xs text-muted-foreground">{influencer.sales} sales</div>
                  </div>
                </div>

                {/* Revenue */}
                <div className="text-right">
                  <div className="font-semibold text-success text-sm sm:text-base">{formatPrice(influencer.revenue)}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Analytics Charts */}
      <SalesTrendChart />
      
      <div className="grid lg:grid-cols-2 gap-6">
        <RevenueDistributionChart />
        <TrendingPromoters />
      </div>
    </div>
  );
};

export default AdminDashboard;
