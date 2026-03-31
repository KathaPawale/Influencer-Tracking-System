import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  useSyncInfluencers,
} from '@/hooks/useSync';
import { commissionService } from '@/lib/commissionService';
import { getAllOrders } from '@/lib/ordersStore';
import { RefreshCw } from 'lucide-react';

interface InfluencerCommissionDashboardProps {
  influencerId: string;
  influencerName?: string;
}

export const InfluencerCommissionDashboard: React.FC<
  InfluencerCommissionDashboardProps
> = ({ influencerId, influencerName: initialName }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  // Real-time state for actual data
  const [totalReferrals, setTotalReferrals] = useState(0);
  const [totalOrderAmount, setTotalOrderAmount] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [influencerName, setInfluencerName] = useState(initialName || '');

  // Real-time sync of data
  const { data: influencers, refresh: refreshInfluencers } = useSyncInfluencers({
    subscribeToChanges: true,
  });

  // Load real data from commission and orders
  useEffect(() => {
    const loadRealData = () => {
      setIsRefreshing(true);
      
      try {
        const influencerId_num = parseInt(influencerId);
        
        // Find influencer details
        const influencer = (influencers as any[]).find(i => i.id === influencerId_num);
        if (influencer) {
          setInfluencerName(influencer.name);
        }

        // Get real referral count (unique customers)
        const customerCount = commissionService.getInfluencerCustomerCount(influencerId_num);
        setTotalReferrals(customerCount);

        // Get all orders and filter for this influencer
        const allOrders = getAllOrders();
        const influencerOrders = allOrders.filter((order: any) => order.influencerId === influencerId_num);
        
        if (influencerOrders.length > 0) {
          // Calculate totals using finalPrice (actual amount paid after discount)
          const totalAmount = influencerOrders.reduce((sum: number, order: any) => sum + (order.finalPrice || 0), 0);
          
          // Use influencer's commission rate
          const commissionRate = influencer?.commissionRate || 10;
          
          // Calculate actual commission: (finalPrice * rate) / 100
          const totalCommission = influencerOrders.reduce((sum: number, order: any) => {
            const orderFinalPrice = order.finalPrice || 0;
            const orderCommission = (orderFinalPrice * commissionRate) / 100;
            return sum + orderCommission;
          }, 0);
          
          setTotalOrderAmount(totalAmount);
          setTotalEarnings(totalCommission);
          
          // Get recent orders (last 10)
          const recent = influencerOrders
            .sort((a: any, b: any) => new Date(b.timestamp || b.date).getTime() - new Date(a.timestamp || a.date).getTime())
            .slice(0, 10)
            .map((order: any) => ({
              id: order.orderId || order.id,
              amount: order.finalPrice || 0,
              originalAmount: order.originalPrice || 0,
              discountAmount: order.discountAmount || 0,
              date: order.timestamp || order.date,
              customerName: order.customerName,
              commission: ((order.finalPrice || 0) * commissionRate) / 100,
            }));
          
          setRecentOrders(recent);
        }

        setLastUpdated(new Date());
      } catch (error) {
        console.error('Error loading real data:', error);
      } finally {
        setIsRefreshing(false);
      }
    };

    loadRealData();

    // Listen for real-time payment events
    const handlePaymentProcessed = () => {
      console.log('💰 Payment processed, refreshing influencer dashboard...');
      loadRealData();
    };

    const handleCommissionUpdated = () => {
      console.log('💰 Commission updated, refreshing influencer dashboard...');
      loadRealData();
    };

    // Add event listeners for instant updates
    window.addEventListener('paymentProcessed', handlePaymentProcessed);
    window.addEventListener('commissionUpdated', handleCommissionUpdated);

    // Listen to localStorage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_orders' || e.key === 'pitch_powerhouse_commissions') {
        console.log('💰 Data updated, refreshing influencer dashboard...');
        loadRealData();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('paymentProcessed', handlePaymentProcessed);
      window.removeEventListener('commissionUpdated', handleCommissionUpdated);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [influencerId, influencers]);

  const handleManualRefresh = () => {
    refreshInfluencers();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold text-gray-900 truncate">{influencerName}</h2>
          <p className="text-sm text-gray-600">Commission Dashboard</p>
        </div>
        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">
                {totalReferrals}
              </p>
              <p className="text-sm text-gray-600">Successful Referrals</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">
                {recentOrders.length}
              </p>
              <p className="text-sm text-gray-600">Total Orders</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-600">
                ₹{(totalOrderAmount / Math.max(totalReferrals, 1)).toLocaleString(
                  'en-IN',
                  { maximumFractionDigits: 0 }
                )}
              </p>
              <p className="text-sm text-gray-600">Avg Order Value</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">
                ₹{totalEarnings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
              <p className="text-sm text-gray-600">Total Earnings</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Commissions Earned</CardTitle>
            <CardDescription>Actual commission based on discounted order amounts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-gray-200 p-4 hover:border-blue-300 hover:bg-blue-50/50 transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-800">{order.customerName}</p>
                      <p className="text-xs text-gray-500">{new Date(order.date).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">
                        ₹{(order.commission || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                      <p className="text-xs text-gray-600">Your Commission</p>
                    </div>
                  </div>
                  
                  {/* Order Details */}
                  <div className="space-y-1 text-xs border-t pt-3">
                    <div className="flex justify-between text-gray-600">
                      <span>Original Price:</span>
                      <span className="font-medium">₹{(order.originalAmount || 0).toLocaleString('en-IN')}</span>
                    </div>
                    {(order.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount:</span>
                        <span className="font-medium">-₹{(order.discountAmount || 0).toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold text-gray-800 pt-1 border-t">
                      <span>Customer Paid:</span>
                      <span>₹{(order.amount || 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InfluencerCommissionDashboard;
