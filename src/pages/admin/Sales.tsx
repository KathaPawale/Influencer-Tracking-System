import { motion } from 'framer-motion';
import { formatPrice } from '@/lib/servicesStore';
import { Calendar, Download, Filter, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getAllOrders } from '@/lib/ordersStore';
import { getInfluencers } from '@/lib/influencerStore';
import { commissionService } from '@/lib/commissionService';
import { exportSalesRevenueCSV, exportSalesRevenueExcel } from '@/lib/csvExport';
import { toast } from 'sonner';

const AdminSales = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    // Load orders immediately
    const loadOrders = () => {
      const allOrders = getAllOrders();
      
      console.log('📦 Loading all orders from storage...');
      console.log('📦 Total orders found:', allOrders.length);
      console.log('📦 Raw orders data:', allOrders.slice(0, 3));
      
      // Sort by timestamp descending (newest first)
      const sortedOrders = allOrders.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      setOrders(sortedOrders);
      console.log('✅ Orders loaded and sorted:', sortedOrders.length);
    };

    // Load immediately on mount
    loadOrders();
    
    // Listen for real-time payment events
    const handlePaymentProcessed = () => {
      console.log('🛍️ New payment received, refreshing sales...');
      loadOrders();
    };

    const handleCommissionUpdated = () => {
      console.log('🛍️ Commission updated, refreshing sales...');
      loadOrders();
    };

    // Add event listeners for instant updates
    window.addEventListener('paymentProcessed', handlePaymentProcessed);
    window.addEventListener('commissionUpdated', handleCommissionUpdated);

    // Listen to localStorage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_orders') {
        console.log('🛍️ Orders updated, refreshing sales...');
        loadOrders();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Fallback: Refresh every 3 seconds for guaranteed updates
    const interval = setInterval(loadOrders, 3000);
    
    return () => {
      window.removeEventListener('paymentProcessed', handlePaymentProcessed);
      window.removeEventListener('commissionUpdated', handleCommissionUpdated);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);
  
  // Transform orders to sales format
  const salesData = orders.map((order, idx) => {
    try {
      // Calculate influencer earnings (commission)
      let influencerEarnings = 0;
      if (order.influencerId) {
        const commission = commissionService.calculateCommission(
          parseInt(order.influencerId), 
          order.finalPrice || order.amount,
          order.serviceId
        );
        if (commission) {
          influencerEarnings = commission.amount;
        }
      }

      const sale = {
        id: order.orderId || `ORD-${Date.now()}-${idx}`,
        customer: order.customerName || 'Unknown Customer',
        email: order.customerEmail || 'N/A',
        service: order.serviceName || 'Unknown Service',
        amount: order.finalPrice || order.amount || 0,
        referrer: order.influencerName || 'Direct Sale',
        date: order.timestamp ? new Date(order.timestamp).toLocaleDateString('en-IN') : 'N/A',
        dateTime: order.timestamp ? new Date(order.timestamp).toLocaleString('en-IN') : 'N/A',
        status: 'completed',
        orderId: order.orderId,
        originalAmount: order.originalPrice || order.finalPrice || order.amount || 0,
        discountAmount: order.discountAmount || 0,
        couponCode: order.couponCode || 'N/A',
        influencerEarnings: influencerEarnings,
      };
      
      return sale;
    } catch (error) {
      console.error(`❌ Error transforming order ${idx}:`, error, order);
      // Return safe default object
      return {
        id: `ORD-ERROR-${idx}`,
        customer: 'ERROR',
        email: 'N/A',
        service: 'ERROR',
        amount: 0,
        referrer: 'N/A',
        date: 'N/A',
        dateTime: 'N/A',
        status: 'error',
        orderId: 'ERROR',
        originalAmount: 0,
        discountAmount: 0,
        couponCode: 'N/A',
        influencerEarnings: 0,
      };
    }
  });

  console.log('📊 Transformed sales data:', salesData.length, 'records');
  console.log('📊 Sales sample:', salesData.slice(0, 2));

  // Use all sales data - no deduplication (show all customer orders)
  const displayData = salesData;

  const filteredSales = displayData.filter(sale => 
    sale.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = () => {
    try {
      console.log('📥 CSV Export triggered');
      console.log('📊 Total orders in salesData:', salesData.length);
      console.log('📊 salesData sample:', salesData.slice(0, 2));
      
      if (salesData.length === 0) {
        toast.error('❌ No sales data to export. Create some sales first!');
        return;
      }
      
      exportSalesRevenueCSV(salesData);
      toast.success(`✅ Sales report exported as CSV! (${salesData.length} records)`);
    } catch (error) {
      toast.error('❌ Failed to export sales report');
      console.error('❌ CSV Export error:', error);
    }
  };

  const handleExportExcel = () => {
    try {
      console.log('📥 Excel Export triggered');
      console.log('📊 Total orders in salesData:', salesData.length);
      console.log('📊 salesData sample:', salesData.slice(0, 2));
      
      if (salesData.length === 0) {
        toast.error('❌ No sales data to export. Create some sales first!');
        return;
      }
      
      exportSalesRevenueExcel(salesData);
      toast.success(`✅ Sales report exported as Excel! (${salesData.length} records)`);
    } catch (error) {
      toast.error('❌ Failed to export sales report');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Sales</h1>
          <p className="text-muted-foreground text-sm sm:text-base">View and manage all your sales transactions with coupon codes and influencer earnings.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium hover:shadow-lg transition-all text-sm sm:text-base"
            title="Export sales report as CSV"
          >
            <Download size={18} />
            Export CSV
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium hover:shadow-lg transition-all text-sm sm:text-base"
            title="Export sales report as Excel"
          >
            <Download size={18} />
            Export Excel
          </button>
        </div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer, service, or invoice..."
              className="input-styled pl-10 text-sm"
            />
          </div>
          <div className="flex gap-2 sm:gap-4">
            <button className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl hover:bg-secondary transition-colors text-sm">
              <Calendar size={16} />
              <span className="hidden sm:inline">Date Range</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl hover:bg-secondary transition-colors text-sm">
              <Filter size={16} />
              <span className="hidden sm:inline">Filter</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Sales Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-secondary/50">
              <tr>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Invoice</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground hidden md:table-cell">Service</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Date & Time</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Influencer</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Coupon Code</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Amount</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Influencer Earnings</th>
                <th className="text-left py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="border-t border-border hover:bg-secondary/30 transition-colors">
                  <td className="py-4 px-4 sm:px-6">
                    <span className="font-mono text-xs sm:text-sm text-primary">{sale.id}</span>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <div className="font-medium text-foreground text-sm">{sale.customer}</div>
                    <div className="text-xs text-muted-foreground">{sale.email}</div>
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-sm text-muted-foreground hidden md:table-cell">{sale.service}</td>
                  <td className="py-4 px-4 sm:px-6">
                    <span className="text-xs text-muted-foreground font-mono">{sale.dateTime}</span>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      sale.referrer 
                        ? 'bg-primary/10 text-primary'
                        : 'bg-secondary text-muted-foreground'
                    }`}>
                      {sale.referrer || 'Direct'}
                    </span>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                      sale.couponCode !== 'N/A'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-secondary text-muted-foreground'
                    }`}>
                      {sale.couponCode}
                    </span>
                  </td>
                  <td className="py-4 px-4 sm:px-6 font-semibold text-foreground text-sm">{formatPrice(sale.amount)}</td>
                  <td className="py-4 px-4 sm:px-6">
                    <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                      sale.influencerEarnings > 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-secondary text-muted-foreground'
                    }`}>
                      {sale.influencerEarnings > 0 ? formatPrice(sale.influencerEarnings) : 'Direct Sale'}
                    </span>
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      sale.status === 'completed'
                        ? 'bg-success/10 text-success'
                        : 'bg-accent/10 text-accent'
                    }`}>
                      {sale.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSales.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-2">
              {searchTerm ? 'No sales found matching your search.' : 'No sales recorded yet'}
            </p>
            {!searchTerm && (
              <p className="text-xs text-muted-foreground">
                Sales will appear here when customers complete payments
              </p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminSales;
