import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  Users, 
  CreditCard,
  BarChart3,
  PieChart as PieChartIcon,
  Calculator,
  Link2,
  RefreshCw,
  Download
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useAnalyticsData } from '@/hooks/useAnalyticsData';
import { analytics } from '@/lib/analyticsService';
import { exportAnalyticsCSV, exportAnalyticsExcel } from '@/lib/csvExport';

// Import chart components
import InfluencerPerformanceChart from '@/components/admin/analytics/InfluencerPerformanceChart';
import RevenueDistributionChart from '@/components/admin/analytics/RevenueDistributionChart';
import TrendAnalysisChart from '@/components/admin/analytics/TrendAnalysisChart';
import TopServicesChart from '@/components/admin/analytics/TopServicesChart';
import CommissionSection from '@/components/admin/analytics/CommissionSection';
import AffiliateCommissionCalculator from '@/components/admin/analytics/AffiliateCommissionCalculator';
import ReferralGrowthChart from '@/components/admin/analytics/ReferralGrowthChart';
import TrendingPromoters from '@/components/admin/analytics/TrendingPromoters';
import PendingActionsCard from '@/components/admin/analytics/PendingActionsCard';
import CommissionDonutChart from '@/components/admin/analytics/CommissionDonutChart';
import RevenueTimelineChart from '@/components/admin/analytics/RevenueTimelineChart';

const AdminAnalytics = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { analyticsSummary, isLoading, loadAnalyticsData, getRevenue } = useAnalyticsData();
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  // Track page view
  useEffect(() => {
    analytics.trackEvent({
      eventType: 'page_view',
      eventName: 'Admin Analytics Page Loaded',
      data: { page: 'admin/analytics' }
    });
  }, []);

  // Auto-refresh analytics every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      loadAnalyticsData();
      setLastRefresh(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, [loadAnalyticsData]);

  // Manual refresh
  const handleManualRefresh = async () => {
    analytics.trackButtonClick('Refresh Analytics');
    await loadAnalyticsData();
    setLastRefresh(new Date());
  };

  // Build dynamic stats
  const revenue = getRevenue('week');

  const topStats = [
    { 
      title: 'Total Revenue', 
      value: `₹${(analyticsSummary.totalRevenue / 100000).toFixed(1)}L`, 
      change: `${revenue.change > 0 ? '+' : ''}${revenue.change.toFixed(1)}%`,
      isUp: revenue.change > 0,
      icon: DollarSign,
      iconBg: 'bg-success/10',
      iconColor: 'text-success'
    },
    { 
      title: 'Total Orders', 
      value: analyticsSummary.totalOrders.toString(), 
      change: '+8.2%',
      isUp: true,
      icon: CreditCard,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary'
    },
    { 
      title: 'Paying Customers', 
      value: analyticsSummary.totalCustomers.toString(), 
      change: '+12.5%',
      isUp: true,
      icon: Users,
      iconBg: 'bg-accent/20',
      iconColor: 'text-accent-foreground'
    },
    { 
      title: 'Active Referrals', 
      value: analyticsSummary.totalReferrals.toString(), 
      change: '+24.1%',
      isUp: true,
      icon: Link2,
      iconBg: 'bg-amber-500/10',
      iconColor: 'text-amber-600'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Real-time sales, referral, and performance insights</p>
          <p className="text-xs text-muted-foreground mt-1">⌚ Auto-refreshes every 30 seconds | Last update: {lastRefresh.toLocaleTimeString()}</p>
        </div>
      <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-secondary rounded-lg p-1 border border-border">
            <Button 
              onClick={() => exportAnalyticsCSV(analyticsSummary)}
              variant="outline" 
              size="sm"
              className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 border-0"
              title="Export as CSV"
            >
              <Download size={14} />
              <span className="hidden sm:inline">CSV</span>
            </Button>
            <Button 
              onClick={() => exportAnalyticsExcel(analyticsSummary)}
              variant="outline" 
              size="sm"
              className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 border-0"
              title="Export as Excel"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Excel</span>
            </Button>
          </div>
          <Button 
            onClick={handleManualRefresh} 
            disabled={isLoading}
            variant="outline" 
            size="sm"
            className="flex items-center gap-2"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topStats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full ${stat.iconBg} flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      <span className={`text-xs font-medium ${stat.isUp ? 'text-success' : 'text-destructive'}`}>
                        {stat.isUp ? '↑' : '↓'} {stat.change}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="overview" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="referrals" className="gap-2">
            <Link2 className="w-4 h-4" />
            Referrals
          </TabsTrigger>
          <TabsTrigger value="influencers" className="gap-2">
            <PieChartIcon className="w-4 h-4" />
            Influencers
          </TabsTrigger>
          <TabsTrigger value="commissions" className="gap-2">
            <Calculator className="w-4 h-4" />
            Commissions
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InfluencerPerformanceChart />
            <RevenueDistributionChart />
          </div>
          <TrendAnalysisChart />
        </TabsContent>

        {/* Referrals Tab */}
        <TabsContent value="referrals" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ReferralGrowthChart />
            </div>
            <div className="space-y-6">
              <TrendingPromoters />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <PendingActionsCard />
            </div>
            <CommissionDonutChart />
          </div>
        </TabsContent>

        {/* Influencer Insights Tab */}
        <TabsContent value="influencers" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InfluencerPerformanceChart />
            <RevenueDistributionChart />
          </div>
          <TopServicesChart />
        </TabsContent>

        {/* Commissions Tab */}
        <TabsContent value="commissions" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <CommissionSection />
            </div>
            <CommissionDonutChart />
          </div>
          <RevenueTimelineChart />
          <AffiliateCommissionCalculator />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAnalytics;
