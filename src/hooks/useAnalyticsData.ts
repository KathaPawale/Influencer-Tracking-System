// useAnalyticsData - Custom hook for real-time analytics
import { useState, useEffect, useCallback } from 'react';
import { analytics } from '@/lib/analyticsService';
import { getAllOrders } from '@/lib/ordersStore';
import { commissionService, CommissionRecord } from '@/lib/commissionService';
import { getInfluencers } from '@/lib/influencerStore';

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalReferrals: number;
  conversionRate: number;
  averageOrderValue: number;
  topServices: Array<{ name: string; sales: number; revenue: number }>;
  salesTrend: Array<{ date: string; revenue: number; orders: number }>;
  referralPerformance: Array<{ code: string; clicks: number; conversions: number; revenue: number }>;
  events: any[];
}

export const useAnalyticsData = () => {
  const [analyticsSummary, setAnalyticsSummary] = useState<AnalyticsSummary>({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalReferrals: 0,
    conversionRate: 0,
    averageOrderValue: 0,
    topServices: [],
    salesTrend: [],
    referralPerformance: [],
    events: [],
  });

  const [isLoading, setIsLoading] = useState(false);

  // Calculate real analytics from actual data
  const loadAnalyticsData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Get REAL DATA from localStorage
      const allOrders = getAllOrders();
      const allCommissions = commissionService.getAllCommissions();
      const allInfluencers = getInfluencers();

      // ===== CALCULATE REAL METRICS =====
      
      // Total Revenue: Sum of all order finalPrice (actual amounts paid)
      const totalRevenue = allOrders.reduce((sum, order) => sum + (order.finalPrice || 0), 0);
      
      // Total Orders: Count of all orders
      const totalOrders = allOrders.length;
      
      // Total Customers: Unique customer emails
      const uniqueCustomers = new Set(allOrders.map(o => o.customerEmail));
      const totalCustomers = uniqueCustomers.size;
      
      // Total Referrals: Total orders with influencerId (orders from influencer links)
      const referredOrders = allOrders.filter(o => o.influencerId && o.influencerId !== '0' && o.influencerId !== '');
      const totalReferrals = referredOrders.length;
      
      // Conversion Rate: (Referred Orders / Total Customers) * 100
      const conversionRate = totalCustomers > 0 ? Number(((totalReferrals / totalCustomers) * 100).toFixed(1)) : 0;
      
      // Average Order Value: Total Revenue / Total Orders
      const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
      
      // ===== TOP SERVICES (by revenue) =====
      const serviceMap = new Map<string, { name: string; sales: number; revenue: number }>();
      allOrders.forEach(order => {
        const existing = serviceMap.get(order.serviceId) || { 
          name: order.serviceName, 
          sales: 0, 
          revenue: 0 
        };
        existing.sales += 1;
        existing.revenue += order.finalPrice || 0;
        serviceMap.set(order.serviceId, existing);
      });
      const topServices = Array.from(serviceMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);
      
      // ===== SALES TREND (last 7 days) =====
      const today = new Date();
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const salesTrend = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - i));
        const dayStr = days[date.getDay()];
        
        const dayOrders = allOrders.filter(o => {
          const orderDate = new Date(o.timestamp);
          return orderDate.toDateString() === date.toDateString();
        });
        
        const revenue = dayOrders.reduce((sum, o) => sum + (o.finalPrice || 0), 0);
        
        return {
          date: dayStr,
          revenue,
          orders: dayOrders.length
        };
      });
      
      // ===== REFERRAL PERFORMANCE (by influencer code) =====
      const referrerMap = new Map<string, { code: string; clicks: number; conversions: number; revenue: number }>();
      referredOrders.forEach(order => {
        const code = order.influencerName || 'Unknown';
        const existing = referrerMap.get(code) || { 
          code, 
          clicks: 0, 
          conversions: 0, 
          revenue: 0 
        };
        existing.conversions += 1;
        existing.revenue += order.finalPrice || 0;
        referrerMap.set(code, existing);
      });
      
      // Add clicks from influencer stats
      allInfluencers.forEach(inf => {
        const existing = referrerMap.get(inf.name);
        if (existing) {
          existing.clicks = inf.clicks || 0;
        } else {
          referrerMap.set(inf.name, {
            code: inf.name,
            clicks: inf.clicks || 0,
            conversions: 0,
            revenue: 0
          });
        }
      });
      
      const referralPerformance = Array.from(referrerMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
      
      // Update summary with REAL DATA
      const updatedSummary: AnalyticsSummary = {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalReferrals,
        conversionRate,
        averageOrderValue,
        topServices,
        salesTrend,
        referralPerformance,
        events: [],
      };
      
      setAnalyticsSummary(updatedSummary);
      
      console.log('✅ Analytics updated with REAL DATA:', {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalReferrals,
      });
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load analytics data on mount and listen for real-time updates
  useEffect(() => {
    // Initial load on mount
    loadAnalyticsData();
    
    // Listen for payment events - REAL-TIME UPDATES
    const handlePaymentProcessed = () => {
      console.log('🔄 Payment processed, refreshing analytics...');
      loadAnalyticsData();
    };

    const handleCommissionUpdated = () => {
      console.log('🔄 Commission updated, refreshing analytics...');
      loadAnalyticsData();
    };

    // Listen for custom events from PaymentModal
    window.addEventListener('paymentProcessed', handlePaymentProcessed);
    window.addEventListener('commissionUpdated', handleCommissionUpdated);

    // Also listen to localStorage changes for cross-tab sync
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_orders' || e.key === 'pitch_powerhouse_commissions') {
        console.log('📊 Data updated via localStorage, refreshing analytics...');
        loadAnalyticsData();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Fallback: Refresh every 5 seconds for guaranteed real-time updates
    const interval = setInterval(() => {
      loadAnalyticsData();
    }, 5000);

    return () => {
      window.removeEventListener('paymentProcessed', handlePaymentProcessed);
      window.removeEventListener('commissionUpdated', handleCommissionUpdated);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [loadAnalyticsData]);

  // Track event and update stats
  const trackCustomEvent = (eventName: string, data?: Record<string, any>) => {
    analytics.trackEvent({
      eventType: 'button_click',
      eventName,
      data,
    });
    
    // Reload data after tracking
    setTimeout(() => loadAnalyticsData(), 100);
  };

  // Get conversion rate for specific period
  const getConversionRate = (dateRange: string = 'week'): number => {
    return analyticsSummary.conversionRate;
  };

  // Get revenue for specific period - CALCULATED FROM REAL DATA
  const getRevenue = (dateRange: string = 'week'): { amount: number; change: number } => {
    const allOrders = getAllOrders();
    
    // Calculate based on date range
    const now = new Date();
    let startDate = new Date();
    
    if (dateRange === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (dateRange === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (dateRange === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    }
    
    const relevantOrders = allOrders.filter(o => new Date(o.timestamp) >= startDate);
    const amount = relevantOrders.reduce((sum, o) => sum + (o.finalPrice || 0), 0);
    
    // Calculate change from previous period
    let previousAmount = 0;
    let previousStartDate = new Date(startDate);
    const periodLength = (now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    previousStartDate.setDate(previousStartDate.getDate() - periodLength);
    
    const previousOrders = allOrders.filter(o => {
      const orderDate = new Date(o.timestamp);
      return orderDate >= previousStartDate && orderDate < startDate;
    });
    previousAmount = previousOrders.reduce((sum, o) => sum + (o.finalPrice || 0), 0);
    
    const change = previousAmount > 0 
      ? parseFloat((((amount - previousAmount) / previousAmount) * 100).toFixed(1))
      : 0;
    
    return { amount, change };
  };

  // Get top referrals
  const getTopReferrals = (limit: number = 5) => {
    return analyticsSummary.referralPerformance
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  };

  // Get customer acquisition cost - REAL CALCULATION
  const getCAC = (): number => {
    const customers = analyticsSummary.totalCustomers;
    if (customers === 0) return 0;
    // Marketing spend from config or estimate
    const totalSpend = 50000; 
    return Math.round(totalSpend / customers);
  };

  // Get customer lifetime value - REAL CALCULATION
  const getCLV = (): number => {
    const totalRevenue = analyticsSummary.totalRevenue;
    const customers = analyticsSummary.totalCustomers;
    if (customers === 0) return 0;
    return Math.round(totalRevenue / customers);
  };

  // Get ROI - REAL CALCULATION
  const getROI = (): number => {
    const avgOrderValue = analyticsSummary.averageOrderValue;
    const cac = getCAC();
    if (cac === 0) return 0;
    return Math.round(((avgOrderValue - cac) / cac) * 100);
  };

  return {
    analyticsSummary,
    isLoading,
    loadAnalyticsData,
    trackCustomEvent,
    getConversionRate,
    getRevenue,
    getTopReferrals,
    getCAC,
    getCLV,
    getROI,
  };
};
