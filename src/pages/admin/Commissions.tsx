import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Wallet, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  ChevronRight,
  Search,
  TrendingUp,
  Users,
  RefreshCw,
  Trash2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/servicesStore';
import { exportCommissionCSV, exportCommissionExcel } from '@/lib/csvExport';
import { getInfluencers, refreshInfluencersData } from '@/lib/influencerStore';
import { commissionService, CommissionRecord } from '@/lib/commissionService';
import { deleteOrder, clearAllOrders } from '@/lib/ordersStore';
import { CommissionCalculator } from '@/components/admin/CommissionCalculator';

const AdminCommissions = () => {
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('ledger');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Function to load and update all commission data
  const loadCommissionData = useCallback(() => {
    try {
      // Refresh influencer data
      refreshInfluencersData();
      
      // Get all commissions - REAL DATA ONLY
      const allCommissions = commissionService.getAllCommissionsWithOrders();
      setCommissions(allCommissions);
    } catch (error) {
      console.error('Error loading commission data:', error);
    }
  }, []);

  // Load commissions on component mount
  useEffect(() => {
    // Initialize sample data if localStorage is empty
    commissionService.initializeSampleData();
    
    // Load initial data from real orders
    loadCommissionData();
    
    // Listen for storage changes (data updated from payment)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_commissions' || e.key === 'pitch_powerhouse_orders' || e.key === 'pitch_powerhouse_influencers') {
        console.log('📊 Commission data updated, refreshing...');
        loadCommissionData();
      }
    };
    
    // Add listeners for both storage and custom events
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('commissionUpdated', () => loadCommissionData());
    window.addEventListener('paymentProcessed', () => loadCommissionData());
    
    // Also refresh every 2 seconds as fallback
    const interval = setInterval(() => {
      loadCommissionData();
    }, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('commissionUpdated', loadCommissionData);
      window.removeEventListener('paymentProcessed', loadCommissionData);
      clearInterval(interval);
    };
  }, [loadCommissionData]);

  const filtered = commissions.filter(c => {
    const matchesSearch = c.influencerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = commissionService.getCommissionStats();
  const totalPending = stats.pending;
  const totalPaid = stats.paid;
  const totalCommission = stats.total;

  const handlePay = (id: string) => {
    toast.success(`Commission ${id} marked as paid!`);
  };

  const handleDeleteCommission = (id: string) => {
    if (window.confirm(`Delete this order & commission? This cannot be undone.`)) {
      // Extract orderId from commission ID (format: COMM-{orderId})
      const orderId = id.replace('COMM-', '');
      
      // Delete both the order and commission
      const deletedOrder = deleteOrder(orderId);
      const deletedCommission = commissionService.deleteCommission(id);
      
      if (deletedOrder || deletedCommission) {
        loadCommissionData();
        toast.success(`✨ Order and commission deleted`);
      } else {
        toast.error('Failed to delete');
      }
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to delete ALL orders and commissions? This cannot be undone.')) {
      clearAllOrders();
      commissionService.clearAllCommissions();
      loadCommissionData();
      toast.success('✨ All data cleared completely');
    }
  };

  const handleExportCSV = () => {
    try {
      exportCommissionCSV(commissions);
      toast.success('✅ Commission report exported as CSV!');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('❌ Failed to export CSV report');
    }
  };

  const handleExportExcel = () => {
    try {
      exportCommissionExcel(commissions);
      toast.success('✅ Commission report exported as Excel!');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('❌ Failed to export Excel report');
    }
  };

  const getStatusBadge = (status: CommissionRecord['status']) => {
    switch (status) {
      case 'paid': return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">✓ Paid</Badge>;
      default: return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">⏳ Pending</Badge>;
    }
  };

  const statsData = [
    { label: 'Total Commission', value: commissions.reduce((sum, c) => sum + c.commissionAmount, 0), icon: DollarSign, iconBg: 'bg-primary/10', iconColor: 'text-primary' },
    { label: 'Pending Payout', value: commissions.filter(c => c.status === 'pending').reduce((sum, c) => sum + c.commissionAmount, 0), icon: Clock, iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600' },
    { label: 'Paid Out', value: commissions.filter(c => c.status === 'paid').reduce((sum, c) => sum + c.commissionAmount, 0), icon: CheckCircle2, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
    { label: 'Total Orders', value: commissions.length, icon: Users, iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Commissions</h1>
          <p className="text-muted-foreground text-sm">Commission rates set by admin. Track and manage payouts to influencers</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => {
              setIsRefreshing(true);
              loadCommissionData();
              setTimeout(() => setIsRefreshing(false), 1000);
            }}
            variant="outline"
            className="gap-2"
          >
            <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
            Refresh
          </Button>
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleExportCSV} className="gap-2 bg-blue-600 hover:bg-blue-700">
              <Download size={18} />
              Export CSV
            </Button>
            <Button onClick={handleExportExcel} className="gap-2 bg-green-600 hover:bg-green-700">
              <Download size={18} />
              Export Excel
            </Button>
          </div>
          <Button onClick={handleClearData} variant="destructive" className="gap-2">
            Clear Data
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card className="border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-full ${stat.iconBg} flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="text-xl font-bold text-foreground">
                      {stat.label === 'Total Orders' ? stat.value : formatPrice(stat.value)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* How it works */}
      <Card className="border-border bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm text-foreground mb-1">Commission Management</h3>
              <p className="text-xs text-muted-foreground">
                Admin sets the commission rate for each influencer from the Influencers page. When a customer purchases through an influencer's referral link, the commission is automatically calculated using the admin-defined rate and recorded here for payout tracking.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="ledger" className="gap-2">
            <Wallet className="w-4 h-4" />
            Commission Ledger
          </TabsTrigger>
          <TabsTrigger value="calculator" className="gap-2">
            <DollarSign className="w-4 h-4" />
            Calculator
          </TabsTrigger>
        </TabsList>

        {/* Ledger Tab */}
        <TabsContent value="ledger" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by influencer, customer, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {['all', 'pending', 'overdue', 'paid'].map(s => (
                <Button
                  key={s}
                  variant={statusFilter === s ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(s)}
                  className="capitalize"
                >
                  {s}
                </Button>
              ))}
            </div>
          </div>

          {/* Ledger Table */}
          <Card className="border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground">ID</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground">Influencer</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground">Customer</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">Service</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground hidden md:table-cell">Payment Date</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground">Amount Paid</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground hidden lg:table-cell">Discount</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground hidden lg:table-cell">Coupon</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground">Influencer Earns</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="text-right p-3 text-xs font-medium text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="p-6 text-center text-muted-foreground">
                        No commissions recorded yet. Process payments to generate commissions.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => (
                      <tr key={c.id} className="border-t border-border hover:bg-muted/20 transition-colors">
                        <td className="p-3 text-xs font-mono text-muted-foreground">{c.id.substring(0, 12)}</td>
                        <td className="p-3">
                          <div className="font-medium text-sm text-foreground">{c.influencerName}</div>
                        </td>
                        <td className="p-3 text-sm">
                          <div className="font-medium text-foreground">{c.customerName || 'N/A'}</div>
                          <div className="text-xs text-muted-foreground truncate max-w-xs">{c.customerEmail || ''}</div>
                        </td>
                        <td className="p-3 text-sm text-foreground hidden sm:table-cell">
                          <span className="inline-block truncate max-w-xs">{c.serviceName}</span>
                        </td>
                        <td className="p-3 text-sm text-muted-foreground hidden md:table-cell">
                          <div className="font-medium">{new Date(c.date).toLocaleDateString('en-IN')}</div>
                          <div className="text-xs text-muted-foreground">{new Date(c.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                        </td>
                        <td className="p-3 text-sm font-bold">
                          <div className="text-foreground text-base">{formatPrice(c.orderAmount)}</div>
                          {c.discountAmount > 0 && (
                            <div className="text-xs text-red-600">-{formatPrice(c.discountAmount)}</div>
                          )}
                        </td>
                        <td className="p-3 text-sm hidden lg:table-cell">
                          {c.discountAmount > 0 ? (
                            <div>
                              <div className="text-red-600 font-semibold">{c.discountPercent}% OFF</div>
                              <div className="text-xs text-muted-foreground">-{formatPrice(c.discountAmount)}</div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">No discount</span>
                          )}
                        </td>
                        <td className="p-3 text-sm hidden lg:table-cell">
                          {c.couponCode ? (
                            <div className="flex flex-col gap-1">
                              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 w-fit">{c.couponCode}</Badge>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="text-base font-bold text-green-600">{formatPrice(c.commissionAmount)}</div>
                          <div className="text-xs text-muted-foreground">{c.commissionRate}% rate</div>
                        </td>
                        <td className="p-3">{getStatusBadge(c.status)}</td>
                        <td className="p-3 text-right">
                          <div className="flex gap-2 justify-end">
                            {c.status === 'pending' && (
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="gap-1 text-xs" 
                                onClick={() => {
                                  commissionService.updateCommissionStatus(c.id, 'paid');
                                  setCommissions(commissionService.getAllCommissionsWithOrders());
                                  toast.success(`Commission ${c.id.substring(0, 8)} marked as paid!`);
                                }}
                              >
                                Pay <ChevronRight className="w-3 h-3" />
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              variant="destructive" 
                              className="gap-1 text-xs" 
                              onClick={() => handleDeleteCommission(c.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* Calculator Tab */}
        <TabsContent value="calculator" className="space-y-4">
          <CommissionCalculator />
        </TabsContent>
      </Tabs>


    </div>
  );
};

export default AdminCommissions;
