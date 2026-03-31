import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MoreVertical, Eye, Download, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { adminOperations } from '@/lib/adminOperations';
import { analytics } from '@/lib/analyticsService';
import { commissionService } from '@/lib/commissionService';
import { downloadInvoiceAsHTML } from '@/lib/invoiceGenerator';
import { getInfluencers, refreshInfluencersData } from '@/lib/influencerStore';
import { orderService } from '@/api/orderService';

const defaultOrders = [
  { 
    id: 'ORD-001', 
    customer: 'Amit Sharma',
    email: 'amit@techstartup.com',
    service: 'Premium Pitch Deck',
    amount: 49999,
    status: 'completed',
    paymentStatus: 'paid',
    date: '2024-03-15'
  },
  { 
    id: 'ORD-002', 
    customer: 'Priya Patel',
    email: 'priya@healthtech.co',
    service: 'Financial Model + Valuation',
    amount: 35999,
    status: 'in_progress',
    paymentStatus: 'paid',
    date: '2024-03-14'
  },
  { 
    id: 'ORD-003', 
    customer: 'Rahul Verma',
    email: 'rahul@fintech.io',
    service: 'Investor Connect Package',
    amount: 99999,
    status: 'pending',
    paymentStatus: 'pending',
    date: '2024-03-13'
  },
  { 
    id: 'ORD-004', 
    customer: 'Sneha Gupta',
    email: 'sneha@edtech.in',
    service: 'Business Plan',
    amount: 24999,
    status: 'completed',
    paymentStatus: 'paid',
    date: '2024-03-12'
  },
  { 
    id: 'ORD-005', 
    customer: 'Vikram Singh',
    email: 'vikram@agritech.com',
    service: 'Complete Funding Bundle',
    amount: 149999,
    status: 'cancelled',
    paymentStatus: 'refunded',
    date: '2024-03-11'
  },
];

const formatPrice = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'completed':
      return (
        <Badge className="bg-green-500/20 text-green-600 hover:bg-green-500/30 flex items-center gap-1">
          <CheckCircle size={12} /> Completed
        </Badge>
      );
    case 'in_progress':
      return (
        <Badge className="bg-blue-500/20 text-blue-600 hover:bg-blue-500/30 flex items-center gap-1">
          <Clock size={12} /> In Progress
        </Badge>
      );
    case 'pending':
      return (
        <Badge className="bg-amber-500/20 text-amber-600 hover:bg-amber-500/30 flex items-center gap-1">
          <AlertCircle size={12} /> Pending
        </Badge>
      );
    case 'cancelled':
      return (
        <Badge className="bg-red-500/20 text-red-600 hover:bg-red-500/30 flex items-center gap-1">
          <XCircle size={12} /> Cancelled
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getPaymentBadge = (status: string) => {
  switch (status) {
    case 'paid':
      return <Badge variant="outline" className="text-green-600 border-green-600/30">Paid</Badge>;
    case 'pending':
      return <Badge variant="outline" className="text-amber-600 border-amber-600/30">Pending</Badge>;
    case 'refunded':
      return <Badge variant="outline" className="text-red-600 border-red-600/30">Refunded</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const AdminOrders = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch real orders from database
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        const dbOrders = await orderService.getAllOrders();
        
        if (dbOrders && dbOrders.length > 0) {
          // Get all influencers to map IDs to names
          refreshInfluencersData();
          const influencers = getInfluencers();
          
          // Transform database orders to display format
          const transformedOrders = dbOrders.map((order: any) => {
            // Find influencer name if influencerId exists
            const influencer = order.influencer_id ? influencers.find((inf: any) => inf.id === order.influencer_id) : null;
            
            return {
              id: order.id,
              customer: order.customer_name || 'Unknown Customer',
              email: order.customer_email || 'No email',
              service: order.service_name || 'Service',
              amount: order.amount || 0,
              status: order.status === 'confirmed' ? 'completed' : order.status || 'pending',
              paymentStatus: order.payment_status || 'pending',
              date: order.created_at || new Date().toISOString(),
              influencerName: influencer?.name || null,
              influencerId: order.influencer_id || null
            };
          });
          setOrdersList(transformedOrders);
        } else {
          // Fallback to default orders if no database records
          setOrdersList(defaultOrders);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
        setOrdersList(defaultOrders);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Track page view
  useEffect(() => {
    analytics.trackEvent({
      eventType: 'page_view',
      eventName: 'Admin Orders Page Loaded',
      data: { page: 'admin/orders' }
    });
  }, []);

  const filteredOrders = ordersList.filter(order =>
    order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.service.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Remove duplicate customers (keep only first order per unique customer)
  const uniqueOrders = (() => {
    const seen = new Map<string, boolean>();
    return filteredOrders.filter(order => {
      if (seen.has(order.email)) {
        return false;
      }
      seen.set(order.email, true);
      return true;
    });
  })();

  const handleExportOrders = async () => {
    try {
      setIsLoading(true);
      const csvContent = "Order ID,Customer,Email,Service,Amount,Status,Payment Status,Date\n" +
        uniqueOrders.map(o => `${o.id},"${o.customer}","${o.email}","${o.service}",${o.amount},${o.status},${o.paymentStatus},${o.date}`).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-export-${Date.now()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      analytics.trackButtonClick('Export Orders', { count: uniqueOrders.length, format: 'csv' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = (orderId: string) => {
    analytics.trackButtonClick('View Order Details', { orderId });
    alert(`View details for order ${orderId}`);
  };

  const handleDownloadInvoice = async (orderId: string, amount: number) => {
    try {
      setIsLoading(true);
      await adminOperations.orders.downloadInvoice(orderId);
      analytics.trackEvent({
        eventType: 'download',
        eventName: 'Invoice Downloaded',
        data: { orderId, amount }
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessPayment = async (orderId: string, amount: number, order?: any) => {
    try {
      setIsLoading(true);
      await adminOperations.orders.processPayment(orderId, amount);

      // Calculate and record commission from an influencer (default to first influencer for demo)
      const currentInfluencers = getInfluencers();
      const referrerInfluencer = currentInfluencers[0]; // In production, this would come from order data
      if (referrerInfluencer) {
        const commission = commissionService.calculateCommission(referrerInfluencer.id, amount, order?.serviceId || 'service-001');
        if (commission) {
          commissionService.recordCommission({
            orderId,
            influencerId: referrerInfluencer.id,
            influencerName: referrerInfluencer.name,
            serviceId: 'service-001',
            serviceName: order?.service || 'Service',
            orderAmount: amount,
            baseCommissionRate: commission.baseRate,
            bonusRate: commission.bonusRate,
            commissionRate: commission.finalRate,
            commissionAmount: commission.amount,
            customerCount: commission.customerCount,
            tier: commission.tier,
            status: 'pending',
            customerId: `CUST-${Date.now()}`,
            paymentMethod: 'online',
          });
        }
      }

      // Generate and download invoice
      const orderData = ordersList.find(o => o.id === orderId);
      if (orderData) {
        downloadInvoiceAsHTML({
          orderId,
          customerName: orderData.customer,
          email: orderData.email,
          phone: '+91-9876543210',
          date: new Date().toISOString(),
          amount,
          serviceName: orderData.service,
          influencerName: referrerInfluencer?.name,
          commission: referrerInfluencer ? commissionService.calculateCommission(referrerInfluencer.id, amount, orderData?.serviceId || 'service-001')?.amount : undefined,
          paymentMethod: 'card',
          transactionId: `TXN-${Date.now()}`,
        });
      }

      // Update order status
      setOrdersList(prev => prev.map(o => 
        o.id === orderId ? { ...o, paymentStatus: 'paid', status: 'completed' } : o
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefundOrder = async (orderId: string, amount: number) => {
    try {
      setIsLoading(true);
      await adminOperations.orders.refundOrder(orderId, amount);
      // Update order status
      setOrdersList(prev => prev.map(o => 
        o.id === orderId ? { ...o, paymentStatus: 'refunded', status: 'cancelled' } : o
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: any) => {
    try {
      setIsLoading(true);
      await adminOperations.orders.updateOrderStatus(orderId, newStatus);
      // Update order status
      setOrdersList(prev => prev.map(o => 
        o.id === orderId ? { ...o, status: newStatus } : o
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Orders & Transactions</h1>
          <p className="text-muted-foreground">Track all orders and payment history</p>
        </div>
        <Button 
          onClick={handleExportOrders} 
          disabled={isLoading}
          className="bg-primary hover:bg-primary/90 flex items-center gap-2"
        >
          <Download size={16} />
          {isLoading ? 'Exporting...' : 'Export Orders'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: '1,892', color: 'text-foreground' },
          { label: 'Completed', value: '1,654', color: 'text-green-600' },
          { label: 'In Progress', value: '156', color: 'text-blue-600' },
          { label: 'Pending Payment', value: '82', color: 'text-amber-600' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Search and Filter */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by order ID, customer, or service..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={() => setShowFilters(!showFilters)} variant="outline" className="flex items-center gap-2">
              <Filter size={16} />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Influencer/Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {uniqueOrders.map((order) => (
                <TableRow key={order.id} className="hover:bg-muted/50">
                  <TableCell className="font-mono text-primary">{order.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{order.customer}</p>
                      <p className="text-sm text-muted-foreground">{order.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{order.service}</TableCell>
                  <TableCell className="font-medium">{formatPrice(order.amount)}</TableCell>
                  <TableCell>
                    {order.influencerName ? (
                      <Badge className="bg-blue-500/20 text-blue-600">{order.influencerName}</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-gray-500/20 text-gray-600">Direct Sale</Badge>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(order.status)}</TableCell>
                  <TableCell>{getPaymentBadge(order.paymentStatus)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(order.date).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isLoading}>
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-border">
                        <DropdownMenuItem onClick={() => handleViewDetails(order.id)} className="flex items-center gap-2 cursor-pointer">
                          <Eye size={14} /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownloadInvoice(order.id, order.amount)} className="flex items-center gap-2 cursor-pointer">
                          <Download size={14} /> Download Invoice
                        </DropdownMenuItem>
                        {order.paymentStatus === 'pending' && (
                          <DropdownMenuItem 
                            onClick={() => handleProcessPayment(order.id, order.amount, order)}
                            className="flex items-center gap-2 cursor-pointer text-green-600"
                          >
                            <CheckCircle size={14} /> Process Payment
                          </DropdownMenuItem>
                        )}
                        {order.paymentStatus === 'paid' && order.status !== 'cancelled' && (
                          <DropdownMenuItem 
                            onClick={() => handleRefundOrder(order.id, order.amount)}
                            className="flex items-center gap-2 cursor-pointer text-red-600"
                          >
                            <XCircle size={14} /> Refund Order
                          </DropdownMenuItem>
                        )}
                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                          <>
                            <DropdownMenuItem 
                              onClick={() => handleUpdateStatus(order.id, 'processing')}
                              className="flex items-center gap-2 cursor-pointer text-blue-600"
                            >
                              <Clock size={14} /> Mark Processing
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleUpdateStatus(order.id, 'completed')}
                              className="flex items-center gap-2 cursor-pointer text-green-600"
                            >
                              <CheckCircle size={14} /> Mark Completed
                            </DropdownMenuItem>
                          </>
                        )}
                        {order.status !== 'cancelled' && (
                          <DropdownMenuItem 
                            onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                            className="flex items-center gap-2 cursor-pointer text-red-600"
                          >
                            <XCircle size={14} /> Cancel Order
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOrders;
