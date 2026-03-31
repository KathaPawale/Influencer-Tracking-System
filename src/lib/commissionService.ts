// Commission and Referral Tracking System
import { influencersData } from './influencerStore';
import { services } from './services';
import { getAllOrders } from './ordersStore';
import { toast } from 'sonner';

export interface CommissionRecord {
  id: string;
  orderId: string;
  influencerId: number;
  influencerName: string;
  serviceId: string;
  serviceName: string;
  orderAmount: number;
  originalPrice: number;
  discountAmount: number;
  discountPercent: number;
  couponCode?: string;
  customerName?: string;
  customerEmail?: string;
  baseCommissionRate: number;
  commissionRate: number;
  commissionAmount: number;
  customerCount: number;
  date: string;
  status: 'pending' | 'approved' | 'paid';
  customerId: string;
  paymentMethod: string;
}

// Store commissions in localStorage
const COMMISSIONS_STORAGE_KEY = 'pitch_powerhouse_commissions';

// Sample/Demo commissions - Restored demo data for testing
const SAMPLE_COMMISSIONS: CommissionRecord[] = [
  {
    id: 'COMM-ORD-177-1',
    orderId: 'ORD-177-1',
    influencerId: 1,
    influencerName: 'Katha Pawale',
    serviceId: 'pitch-deck',
    serviceName: 'Pitch Deck Creation',
    orderAmount: 39999,
    originalPrice: 49999,
    discountAmount: 10000,
    discountPercent: 20,
    couponCode: 'KATHA20',
    customerName: 'kashu',
    customerEmail: 'kiapawale@gmail.com',
    baseCommissionRate: 25,
    commissionRate: 25,
    commissionAmount: 0,
    customerCount: 1,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    customerId: 'CUST-ORD-177-1',
    paymentMethod: 'card',
  },
  {
    id: 'COMM-ORD-177-2',
    orderId: 'ORD-177-2',
    influencerId: 1,
    influencerName: 'Katha Pawale',
    serviceId: 'pitch-deck',
    serviceName: 'Pitch Deck Creation',
    orderAmount: 39999,
    originalPrice: 49999,
    discountAmount: 10000,
    discountPercent: 20,
    couponCode: 'KATHA20',
    customerName: 'hvwhgv',
    customerEmail: '23cp303@bvmengineering.ac.in',
    baseCommissionRate: 25,
    commissionRate: 25,
    commissionAmount: 0,
    customerCount: 1,
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    customerId: 'CUST-ORD-177-2',
    paymentMethod: 'card',
  },
  {
    id: 'COMM-ORD-177-3',
    orderId: 'ORD-177-3',
    influencerId: 1,
    influencerName: 'Katha Pawale',
    serviceId: 'pitch-deck',
    serviceName: 'Pitch Deck Creation',
    orderAmount: 39999,
    originalPrice: 49999,
    discountAmount: 10000,
    discountPercent: 20,
    couponCode: 'KATHA20',
    customerName: 'cuexvbe',
    customerEmail: '23cp303@bvmengineering.ac.in',
    baseCommissionRate: 25,
    commissionRate: 25,
    commissionAmount: 0,
    customerCount: 1,
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    customerId: 'CUST-ORD-177-3',
    paymentMethod: 'card',
  },
  {
    id: 'COMM-ORD-177-4',
    orderId: 'ORD-177-4',
    influencerId: 1,
    influencerName: 'Katha Pawale',
    serviceId: 'pitch-deck',
    serviceName: 'Pitch Deck Creation',
    orderAmount: 39999,
    originalPrice: 49999,
    discountAmount: 10000,
    discountPercent: 20,
    couponCode: 'KATHA20',
    customerName: 'shlok',
    customerEmail: 'pawaleslok07@gmail.com',
    baseCommissionRate: 25,
    commissionRate: 25,
    commissionAmount: 0,
    customerCount: 1,
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    customerId: 'CUST-ORD-177-4',
    paymentMethod: 'card',
  },
  {
    id: 'COMM-ORD-177-5',
    orderId: 'ORD-177-5',
    influencerId: 0,
    influencerName: 'Unknown Influencer',
    serviceId: 'premium-pitch',
    serviceName: 'Premium Pitch Deck',
    orderAmount: 97999,
    originalPrice: 99999,
    discountAmount: 2000,
    discountPercent: 2,
    couponCode: 'REF_RAJESH07_2%',
    customerName: 'kavita',
    customerEmail: 'rajeshpawale@gmail.com',
    baseCommissionRate: 20,
    commissionRate: 20,
    commissionAmount: 0,
    customerCount: 1,
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    customerId: 'CUST-ORD-177-5',
    paymentMethod: 'card',
  },
  {
    id: 'COMM-ORD-177-6',
    orderId: 'ORD-177-6',
    influencerId: 0,
    influencerName: 'Unknown Influencer',
    serviceId: 'model-pitch',
    serviceName: 'model pitch deck',
    orderAmount: 4750,
    originalPrice: 5000,
    discountAmount: 250,
    discountPercent: 5,
    couponCode: 'REF_SHAURYA80_5%',
    customerName: 'sonali',
    customerEmail: 'sonali@gmail.com',
    baseCommissionRate: 15,
    commissionRate: 15,
    commissionAmount: 0,
    customerCount: 1,
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    customerId: 'CUST-ORD-177-6',
    paymentMethod: 'card',
  },
  {
    id: 'COMM-ORD-177-7',
    orderId: 'ORD-177-7',
    influencerId: 0,
    influencerName: 'Unknown Influencer',
    serviceId: 'strategy-session',
    serviceName: '1:1 Strategy Session',
    orderAmount: 9499,
    originalPrice: 9999,
    discountAmount: 500,
    discountPercent: 5,
    couponCode: 'REF_SHAURYA80_5%',
    customerName: 'urvi',
    customerEmail: 'urvi@gmail.com',
    baseCommissionRate: 10,
    commissionRate: 10,
    commissionAmount: 0,
    customerCount: 1,
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    customerId: 'CUST-ORD-177-7',
    paymentMethod: 'card',
  },
];

export const commissionService = {
  // Initialize with sample data if localStorage is empty
  initializeSampleData() {
    const existing = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]');
    if (existing.length === 0) {
      localStorage.setItem(COMMISSIONS_STORAGE_KEY, JSON.stringify(SAMPLE_COMMISSIONS));
      console.log('✅ Demo commission data restored!');
    }
  },

  // Get customer count for an influencer
  getInfluencerCustomerCount(influencerId: number): number {
    const commissions = this.getAllCommissions();
    const uniqueCustomers = new Set(
      commissions
        .filter(c => c.influencerId === influencerId)
        .map(c => c.customerId)
    );
    return uniqueCustomers.size;
  },

  // Calculate commission for an order using admin-defined service-specific rate
  // IMPORTANT: Uses commission rate set by admin when creating the service for this influencer
  calculateCommission(influencerId: number, orderAmount: number, serviceId?: string): { 
    baseRate: number; 
    finalRate: number; 
    amount: number;
    customerCount: number;
  } | null {
    const influencer = influencersData.find(i => i.id === influencerId);
    if (!influencer) return null;

    // Priority 1: Check for service-specific commission rate (admin-defined when creating service)
    let commissionRate = influencer.commissionRate; // Default fallback to influencer's global rate
    let rateSource = 'influencer_global';

    if (serviceId) {
      const service = services.find(s => s.id === serviceId);
      if (service?.serviceCommissionRate !== undefined && service.serviceCommissionRate > 0) {
        commissionRate = service.serviceCommissionRate;
        rateSource = 'service_specific';
      }
    }
    
    // Get current customer count for display purposes
    const customerCount = this.getInfluencerCustomerCount(influencerId);
    
    // Calculate commission using the determined rate
    const amount = Math.round((orderAmount * commissionRate) / 100);

    return { 
      baseRate: commissionRate,
      finalRate: commissionRate, 
      amount,
      customerCount
    };
  },

  // Record a commission when payment is processed
  recordCommission(
    commission: Omit<CommissionRecord, 'id' | 'date'>): CommissionRecord {
    const newCommission: CommissionRecord = {
      ...commission,
      id: `COMM-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
    };

    // Save to localStorage
    const existing = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]');
    existing.push(newCommission);
    localStorage.setItem(COMMISSIONS_STORAGE_KEY, JSON.stringify(existing));

    // Update influencer data in memory
    const influencer = influencersData.find(i => i.id === commission.influencerId);
    if (influencer) {
      influencer.sales += 1;
      influencer.revenue += commission.commissionAmount;
    }

    return newCommission;
  },

  // Get all commissions - NO LONGER INITIALIZES DEMO DATA, ONLY SHOWS REAL SALES
  getAllCommissions(): CommissionRecord[] {
    const commissions = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]');
    return commissions;
  },

  // Get commissions for specific influencer
  getInfluencerCommissions(influencerId: number): CommissionRecord[] {
    const all = this.getAllCommissions();
    return all.filter(c => c.influencerId === influencerId);
  },

  // Get pending commissions
  getPendingCommissions(): CommissionRecord[] {
    const all = this.getAllCommissions();
    return all.filter(c => c.status === 'pending');
  },

  // Update commission status
  updateCommissionStatus(commissionId: string, status: 'pending' | 'approved' | 'paid'): boolean {
    const commissions = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]');
    const commission = commissions.find((c: CommissionRecord) => c.id === commissionId);

    if (commission) {
      commission.status = status;
      localStorage.setItem(COMMISSIONS_STORAGE_KEY, JSON.stringify(commissions));
      return true;
    }
    return false;
  },

  // Delete a specific commission by ID
  deleteCommission(commissionId: string): boolean {
    const commissions = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]');
    const filteredCommissions = commissions.filter((c: CommissionRecord) => c.id !== commissionId);
    
    if (filteredCommissions.length < commissions.length) {
      localStorage.setItem(COMMISSIONS_STORAGE_KEY, JSON.stringify(filteredCommissions));
      return true;
    }
    return false;
  },

  // Delete multiple commissions by IDs
  deleteCommissions(commissionIds: string[]): number {
    const commissions = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]');
    const idsSet = new Set(commissionIds);
    const filteredCommissions = commissions.filter((c: CommissionRecord) => !idsSet.has(c.id));
    
    const deleted = commissions.length - filteredCommissions.length;
    localStorage.setItem(COMMISSIONS_STORAGE_KEY, JSON.stringify(filteredCommissions));
    return deleted;
  },

  // Get commission statistics
  getCommissionStats() {
    const commissions = this.getAllCommissions();
    const totalCommissions = commissions.reduce((sum, c) => sum + c.commissionAmount, 0);
    const pendingCommissions = commissions
      .filter(c => c.status === 'pending')
      .reduce((sum, c) => sum + c.commissionAmount, 0);
    const paidCommissions = commissions
      .filter(c => c.status === 'paid')
      .reduce((sum, c) => sum + c.commissionAmount, 0);

    return {
      total: totalCommissions,
      pending: pendingCommissions,
      paid: paidCommissions,
      count: commissions.length,
    };
  },

  // Get top performing influencers by commission
  getTopInfluencersByCommission(limit: number = 10) {
    const commissions = this.getAllCommissions();
    const grouped = commissions.reduce(
      (acc, c) => {
        if (!acc[c.influencerId]) {
          acc[c.influencerId] = {
            influencerId: c.influencerId,
            influencerName: c.influencerName,
            totalCommission: 0,
            ordersCount: 0,
          };
        }
        acc[c.influencerId].totalCommission += c.commissionAmount;
        acc[c.influencerId].ordersCount += 1;
        return acc;
      },
      {} as Record<
        number,
        { influencerId: number; influencerName: string; totalCommission: number; ordersCount: number }
      >
    );

    return Object.values(grouped)
      .sort((a: any, b: any) => b.totalCommission - a.totalCommission)
      .slice(0, limit);
  },

  // Generate commissions from actual orders (real sales data)
  // ONLY creates commissions for orders with influencer referrals
  generateCommissionsFromOrders(): CommissionRecord[] {
    try {
      const orders = getAllOrders();
      const existingCommissions = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]');
      
      // Convert ONLY influencer-referred orders to commissions
      // Filter out direct sales (orders without influencerId)
      const orderCommissions: CommissionRecord[] = orders
        .filter(order => order.influencerId) // Only include orders with an influencer
        .map(order => {
          // Check if commission already exists for this order
          const existing = existingCommissions.find((c: CommissionRecord) => c.orderId === order.orderId);
          if (existing) {
            return existing;
          }

          // Calculate commission based on order (influencer is guaranteed to exist here)
          const influencerId = parseInt(order.influencerId || '0');
          const commissionCalc = this.calculateCommission(influencerId, order.finalPrice, order.serviceId);
          
          const commission: CommissionRecord = {
            id: `COMM-${order.orderId}`,
            orderId: order.orderId,
            influencerId,
            influencerName: order.influencerName || 'Unknown Influencer',
            serviceId: order.serviceId,
            serviceName: order.serviceName,
            orderAmount: order.finalPrice,
            originalPrice: order.originalPrice,
            discountAmount: order.discountAmount,
            discountPercent: order.discountPercent,
            couponCode: order.couponCode,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            baseCommissionRate: commissionCalc?.baseRate || 0,
            commissionRate: commissionCalc?.finalRate || 0,
            commissionAmount: commissionCalc?.amount || 0,
            customerCount: commissionCalc?.customerCount || 1,
            date: order.timestamp,
            status: 'pending',
            customerId: `CUST-${order.orderId}`,
            paymentMethod: order.paymentMethod,
          };

          return commission;
        });

      return orderCommissions;
    } catch (error) {
      console.error('Error generating commissions from orders:', error);
      return [];
    }
  },

  // Get all commissions including from real orders (ONLY influencer-referred sales)
  getAllCommissionsWithOrders(): CommissionRecord[] {
    try {
      // Get real order-based commissions (only influencer-referred)
      const orderCommissions = this.generateCommissionsFromOrders();
      
      // Get stored commissions (filter out any direct sales)
      const storedCommissions = JSON.parse(localStorage.getItem(COMMISSIONS_STORAGE_KEY) || '[]')
        .filter((c: CommissionRecord) => c.influencerId && c.influencerId > 0); // Only with valid influencer
      
      // Merge: prioritize stored (they have status updates), but add new orders
      const commissionMap = new Map<string, CommissionRecord>();
      
      // Add stored first
      storedCommissions.forEach((c: CommissionRecord) => {
        commissionMap.set(c.orderId, c);
      });
      
      // Add orders that aren't in stored
      orderCommissions.forEach(c => {
        if (!commissionMap.has(c.orderId)) {
          commissionMap.set(c.orderId, c);
        }
      });
      
      return Array.from(commissionMap.values());
    } catch (error) {
      console.error('Error getting all commissions with orders:', error);
      return this.getAllCommissions();
    }
  },

  // Clear all commission data from localStorage
  clearAllCommissions(): void {
    localStorage.removeItem(COMMISSIONS_STORAGE_KEY);
    console.log('✨ All commission data cleared');
  },
};
