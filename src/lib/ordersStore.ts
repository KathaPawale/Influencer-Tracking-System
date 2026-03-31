import { getDataSyncEmitter } from './dataSync';
import { maxReferralCheckerService } from './maxReferralCheckerService';

export interface Order {
  orderId: string;
  timestamp: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  serviceId: string;
  originalPrice: number;
  discountAmount: number;
  discountPercent: number;
  finalPrice: number;
  couponCode?: string;
  influencerId?: string;
  influencerName?: string;
  paymentMethod: 'card' | 'upi' | 'bank_transfer';
  transactionId: string;
  discountMode?: boolean;
}

interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  totalDiscountsGiven: number;
  averageOrderValue: number;
}

// In-memory storage for orders
let orders: Order[] = [];

// Load orders from localStorage on initialization
const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem('pitch_powerhouse_orders');
    if (stored) {
      const parsed = JSON.parse(stored);
      orders = parsed;
      console.log('📦 Loaded', orders.length, 'orders from localStorage');
    } else {
      console.log('📦 No orders in localStorage, initializing with sample data...');
      // Initialize with sample data for demo
      initializeSampleData();
    }
  } catch (error) {
    console.error('Error loading orders from localStorage:', error);
    // Initialize with sample data on error
    initializeSampleData();
  }
};

// Initialize sample data for demonstration
const initializeSampleData = () => {
  const now = new Date();
  const sampleOrders: Order[] = [
    {
      orderId: 'ORD-1711420800000-ABC123',
      timestamp: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      customerName: 'Katha Pawale',
      customerEmail: 'katha@example.com',
      customerPhone: '9876543210',
      serviceName: 'Pitch Deck Creation',
      serviceId: '1',
      originalPrice: 50000,
      discountAmount: 5000,
      discountPercent: 10,
      finalPrice: 45000,
      couponCode: 'STARTUP50',
      influencerId: '1',
      influencerName: 'Katha Pawale',
      paymentMethod: 'card',
      transactionId: 'TXN-1711420800000',
      discountMode: true,
    },
    {
      orderId: 'ORD-1711507200000-DEF456',
      timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      customerName: 'Shark Tank Fan Page',
      customerEmail: 'shark@example.com',
      customerPhone: '9876543211',
      serviceName: 'Financial Model',
      serviceId: '2',
      originalPrice: 75000,
      discountAmount: 7500,
      discountPercent: 10,
      finalPrice: 67500,
      couponCode: 'EARLY20',
      influencerId: '2',
      influencerName: 'Shark Tank Fan Page',
      paymentMethod: 'upi',
      transactionId: 'TXN-1711507200000',
      discountMode: true,
    },
    {
      orderId: 'ORD-1711593600000-GHI789',
      timestamp: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      customerName: 'Founder Circle',
      customerEmail: 'founder@example.com',
      customerPhone: '9876543212',
      serviceName: 'Investor Connect',
      serviceId: '3',
      originalPrice: 100000,
      discountAmount: 10000,
      discountPercent: 10,
      finalPrice: 90000,
      couponCode: 'PITCH25',
      influencerId: '3',
      influencerName: 'Founder Circle',
      paymentMethod: 'bank_transfer',
      transactionId: 'TXN-1711593600000',
      discountMode: true,
    },
    {
      orderId: 'ORD-1711680000000-JKL012',
      timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      customerName: 'Tech Startup ABC',
      customerEmail: 'tech@example.com',
      customerPhone: '9876543213',
      serviceName: 'Business Strategy',
      serviceId: '4',
      originalPrice: 60000,
      discountAmount: 6000,
      discountPercent: 10,
      finalPrice: 54000,
      couponCode: 'NEWUSER50',
      influencerId: '1',
      influencerName: 'Katha Pawale',
      paymentMethod: 'card',
      transactionId: 'TXN-1711680000000',
      discountMode: true,
    },
    {
      orderId: 'ORD-1711766400000-MNO345',
      timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      customerName: 'Finance Pro Ltd',
      customerEmail: 'finance@example.com',
      customerPhone: '9876543214',
      serviceName: 'Pitch Deck Creation',
      serviceId: '1',
      originalPrice: 50000,
      discountAmount: 10000,
      discountPercent: 20,
      finalPrice: 40000,
      couponCode: 'EARLY20',
      influencerId: '2',
      influencerName: 'Shark Tank Fan Page',
      paymentMethod: 'upi',
      transactionId: 'TXN-1711766400000',
      discountMode: true,
    },
    {
      orderId: 'ORD-1711852800000-PQR678',
      timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      customerName: 'Venture Ready Inc',
      customerEmail: 'venture@example.com',
      customerPhone: '9876543215',
      serviceName: 'Financial Model',
      serviceId: '2',
      originalPrice: 75000,
      discountAmount: 0,
      discountPercent: 0,
      finalPrice: 75000,
      influencerId: '3',
      influencerName: 'Founder Circle',
      paymentMethod: 'card',
      transactionId: 'TXN-1711852800000',
      discountMode: false,
    },
  ];

  orders = sampleOrders;
  saveToStorage();
  console.log('✅ Sample data initialized with', orders.length, 'demo orders');
};

// Save orders to localStorage
const saveToStorage = () => {
  try {
    localStorage.setItem('pitch_powerhouse_orders', JSON.stringify(orders));
  } catch (error) {
    console.error('Error saving orders to localStorage:', error);
  }
};

// Initialize storage on module load
loadFromStorage();

/**
 * Generate a unique order ID
 */
export const generateOrderId = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

/**
 * Create and store a new order
 */
export const createOrder = (orderData: Omit<Order, 'orderId' | 'timestamp'>): Order => {
  console.log('✅ Creating new order with data:', orderData);
  
  const order: Order = {
    ...orderData,
    orderId: generateOrderId(),
    timestamp: new Date().toISOString(),
  };

  console.log('✅ Order created:', order);
  
  orders.push(order);
  console.log('✅ Order added to array. Total orders:', orders.length);
  
  saveToStorage();
  console.log('✅ Order saved to localStorage');

  // Emit event for real-time sync
  getDataSyncEmitter().emit('orders', order);
  console.log('✅ Data sync event emitted');

  // Check if influencer reached max referral threshold for this service
  if (orderData.influencerId && orderData.serviceId) {
    try {
      const influencerId = parseInt(orderData.influencerId, 10);
      const maxReferralReached = maxReferralCheckerService.checkMaxReferralThreshold(
        influencerId,
        orderData.serviceId
      );
      
      if (maxReferralReached) {
        console.log('🔔 MAX REFERRAL NOTIFICATION TRIGGERED for order:', order.orderId);
      }
    } catch (error) {
      console.error('Error checking max referral threshold:', error);
    }
  }

  return order;
};

/**
 * Get order by ID
 */
export const getOrderById = (orderId: string): Order | undefined => {
  return orders.find(order => order.orderId === orderId);
};

/**
 * Get all orders
 */
export const getAllOrders = (): Order[] => {
  console.log('📦 getAllOrders() called, returning', orders.length, 'orders');
  if (orders.length > 0) {
    console.log('📦 First 2 orders:', orders.slice(0, 2));
  }
  return [...orders];
};

/**
 * Get orders by customer email
 */
export const getOrdersByCustomerEmail = (email: string): Order[] => {
  return orders.filter(order => order.customerEmail.toLowerCase() === email.toLowerCase());
};

/**
 * Get orders by influencer ID
 */
export const getOrdersByInfluencerId = (influencerId: string): Order[] => {
  return orders.filter(order => order.influencerId === influencerId);
};

/**
 * Get orders by service ID
 */
export const getOrdersByServiceId = (serviceId: string): Order[] => {
  return orders.filter(order => order.serviceId === serviceId);
};

/**
 * Get orders created within date range
 */
export const getOrdersByDateRange = (startDate: Date, endDate: Date): Order[] => {
  return orders.filter(order => {
    const orderDate = new Date(order.timestamp);
    return orderDate >= startDate && orderDate <= endDate;
  });
};

/**
 * Get orders for current month
 */
export const getOrdersForCurrentMonth = (): Order[] => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return getOrdersByDateRange(firstDay, lastDay);
};

/**
 * Calculate order statistics
 */
export const getOrderStats = (ordersToAnalyze?: Order[]): OrderStats => {
  const ordersToUse = ordersToAnalyze || orders;

  const totalOrders = ordersToUse.length;
  const totalRevenue = ordersToUse.reduce((sum, order) => sum + order.finalPrice, 0);
  const totalDiscountsGiven = ordersToUse.reduce((sum, order) => sum + order.discountAmount, 0);
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return {
    totalOrders,
    totalRevenue,
    totalDiscountsGiven,
    averageOrderValue,
  };
};

/**
 * Get statistics for current month
 */
export const getCurrentMonthStats = (): OrderStats => {
  const monthOrders = getOrdersForCurrentMonth();
  return getOrderStats(monthOrders);
};

/**
 * Calculate influencer's commissions from referred orders
 */
export const calculateInfluencerCommissions = (influencerId: string): {
  totalCommission: number;
  totalReferralOrders: number;
  averageOrderValue: number;
} => {
  const influencerOrders = getOrdersByInfluencerId(influencerId);
  const totalReferralOrders = influencerOrders.length;
  const totalRevenue = influencerOrders.reduce((sum, order) => sum + order.finalPrice, 0);

  // Calculate commission based on influencer's commission structure
  const totalCommission = influencerOrders.reduce((sum, order) => {
    // The commission would be calculated based on the influencer's tier
    // This is a placeholder - actual commission should come from the influencer's tier
    return sum + (order.finalPrice * 0.1); // Default 10% if no tier info
  }, 0);

  const averageOrderValue = totalReferralOrders > 0 ? totalRevenue / totalReferralOrders : 0;

  return {
    totalCommission,
    totalReferralOrders,
    averageOrderValue,
  };
};

/**
 * Get service-wise revenue breakdown
 */
export const getServiceWiseRevenue = (
  ordersToAnalyze?: Order[]
): Record<string, { count: number; revenue: number; discount: number }> => {
  const ordersToUse = ordersToAnalyze || orders;
  const breakdown: Record<string, { count: number; revenue: number; discount: number }> = {};

  ordersToUse.forEach(order => {
    if (!breakdown[order.serviceId]) {
      breakdown[order.serviceId] = {
        count: 0,
        revenue: 0,
        discount: 0,
      };
    }

    breakdown[order.serviceId].count += 1;
    breakdown[order.serviceId].revenue += order.finalPrice;
    breakdown[order.serviceId].discount += order.discountAmount;
  });

  return breakdown;
};

/**
 * Get influencer-wise revenue breakdown
 */
export const getInfluencerWiseRevenue = (
  ordersToAnalyze?: Order[]
): Record<string, { count: number; revenue: number; discount: number }> => {
  const ordersToUse = ordersToAnalyze || orders;
  const breakdown: Record<string, { count: number; revenue: number; discount: number }> = {};

  ordersToUse.forEach(order => {
    if (order.influencerId) {
      if (!breakdown[order.influencerId]) {
        breakdown[order.influencerId] = {
          count: 0,
          revenue: 0,
          discount: 0,
        };
      }

      breakdown[order.influencerId].count += 1;
      breakdown[order.influencerId].revenue += order.finalPrice;
      breakdown[order.influencerId].discount += order.discountAmount;
    }
  });

  return breakdown;
};

/**
 * Get coupon usage statistics
 */
export const getCouponUsageStats = (
  ordersToAnalyze?: Order[]
): Record<string, { count: number; totalDiscount: number; revenue: number }> => {
  const ordersToUse = ordersToAnalyze || orders;
  const stats: Record<string, { count: number; totalDiscount: number; revenue: number }> = {};

  ordersToUse.forEach(order => {
    if (order.couponCode) {
      if (!stats[order.couponCode]) {
        stats[order.couponCode] = {
          count: 0,
          totalDiscount: 0,
          revenue: 0,
        };
      }

      stats[order.couponCode].count += 1;
      stats[order.couponCode].totalDiscount += order.discountAmount;
      stats[order.couponCode].revenue += order.finalPrice;
    }
  });

  return stats;
};

/**
 * Update an existing order (for status updates, etc.)
 */
export const updateOrder = (orderId: string, updates: Partial<Order>): Order | undefined => {
  const index = orders.findIndex(order => order.orderId === orderId);
  if (index === -1) {
    return undefined;
  }

  orders[index] = { ...orders[index], ...updates };
  saveToStorage();

  // Emit event for real-time sync
  getDataSyncEmitter().emit('orders', orders[index]);

  return orders[index];
};

/**
 * Delete an order (for admin cleanup)
 */
export const deleteOrder = (orderId: string): boolean => {
  const index = orders.findIndex(order => order.orderId === orderId);
  if (index === -1) {
    return false;
  }

  const deletedOrder = orders.splice(index, 1)[0];
  saveToStorage();

  // Emit event for real-time sync
  getDataSyncEmitter().emit('orders', deletedOrder);

  return true;
};

/**
 * Clear all orders (for testing/reset)
 */
export const clearAllOrders = (): void => {
  orders = [];
  localStorage.removeItem('pitch_powerhouse_orders');
  getDataSyncEmitter().emit('orders', null);
};

/**
 * Export orders as CSV string
 */
export const exportOrdersAsCSV = (ordersToExport?: Order[]): string => {
  const ordersToUse = ordersToExport || orders;

  if (ordersToUse.length === 0) {
    return 'No orders to export';
  }

  const headers = [
    'Order ID',
    'Date',
    'Customer Name',
    'Customer Email',
    'Service',
    'Original Price',
    'Discount',
    'Final Price',
    'Coupon Code',
    'Influencer',
    'Payment Method',
  ];

  const rows = ordersToUse.map(order => [
    order.orderId,
    new Date(order.timestamp).toLocaleString('en-IN'),
    order.customerName,
    order.customerEmail,
    order.serviceName,
    `₹${order.originalPrice}`,
    `₹${order.discountAmount}`,
    `₹${order.finalPrice}`,
    order.couponCode || '-',
    order.influencerName || '-',
    order.paymentMethod,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
};

// Subscribe to real-time updates
export const subscribeToOrderUpdates = (
  callback: (event: string, data: any) => void
): (() => void) => {
  const emitter = getDataSyncEmitter();
  const handleOrdersChange = (order: Order) => callback('order_changed', order);

  emitter.on('orders', handleOrdersChange);

  // Return unsubscribe function
  return () => {
    emitter.off('orders', handleOrdersChange);
  };
};
