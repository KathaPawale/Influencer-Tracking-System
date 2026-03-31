import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VISIBLE_COMMISSION_TIERS } from '@/lib/commissionCalculator';
import { useSyncInfluencers } from '@/hooks/useSync';
import { commissionService } from '@/lib/commissionService';
import { getAllOrders } from '@/lib/ordersStore';
import { RefreshCw } from 'lucide-react';

interface TierChartProps {
  selectedInfluencerId?: number;
}

/**
 * Real-time commission tier chart showing actual influencer data
 * Automatically refreshes when data changes
 */
export const TierChartComponent: React.FC<TierChartProps> = ({
  selectedInfluencerId,
}) => {
  const [orderAmount, setOrderAmount] = useState(100000);
  const [currentReferrals, setCurrentReferrals] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Real-time sync of influencers data
  const { data: influencers, refresh: refreshInfluencers } = useSyncInfluencers({
    subscribeToChanges: true,
  });

  // Update real data when influencer is selected or data changes
  useEffect(() => {
    const loadRealData = async () => {
      setIsRefreshing(true);
      
      try {
        let targetInfluencerId = selectedInfluencerId;
        
        // If no influencer selected, use first one
        if (!targetInfluencerId && influencers.length > 0) {
          const firstInfluencer = influencers[0] as any;
          targetInfluencerId = firstInfluencer.id;
        }

        if (targetInfluencerId) {
          // Get customer count for influencer (real referrals)
          const customerCount = commissionService.getInfluencerCustomerCount(targetInfluencerId);
          setCurrentReferrals(customerCount);

          // Get average order value from real orders
          const orders = getAllOrders();
          const influencerOrders = orders.filter(
            (order: any) => order.influencerId === targetInfluencerId
          );

          if (influencerOrders.length > 0) {
            const totalAmount = influencerOrders.reduce((sum: number, order: any) => sum + (order.amount || 0), 0);
            const avgOrderAmount = Math.round(totalAmount / influencerOrders.length);
            setOrderAmount(avgOrderAmount);
          }
        }

        setLastUpdated(new Date());
      } catch (error) {
        console.error('Error loading real data:', error);
      } finally {
        setIsRefreshing(false);
      }
    };

    loadRealData();
  }, [selectedInfluencerId, influencers]);

  const handleManualRefresh = () => {
    refreshInfluencers();
    setLastUpdated(new Date());
  };
  return (
    <div className="w-full space-y-6">
      {/* Header with Real-time Data Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1">
          <h2 className="text-2xl font-bold">Commission Tier Chart</h2>
          <p className="text-gray-600 text-sm mt-1">
            Real-time data • {currentReferrals} customer{currentReferrals !== 1 ? 's' : ''} • Avg order: ₹{orderAmount.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <p className="text-xs text-gray-500">
            Updated: {lastUpdated.toLocaleTimeString('en-IN')}
          </p>
        </div>
      </div>

      {/* Tier Comparison Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        {VISIBLE_COMMISSION_TIERS.map((tier) => {
          const commission = (orderAmount * (tier.commissionRate + (tier.bonus || 0))) / 100;
          const isCurrentTier =
            currentReferrals >= tier.minReferrals &&
            currentReferrals <= tier.maxReferrals;
          const isFutureTier = currentReferrals < tier.minReferrals;

          return (
            <Card
              key={tier.name}
              className={`transition-all duration-300 ${
                isCurrentTier
                  ? 'border-2 border-green-500 bg-green-50 shadow-lg'
                  : isFutureTier
                    ? 'border-2 border-gray-200 opacity-70'
                    : 'border-2 border-gray-200'
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">Level {VISIBLE_COMMISSION_TIERS.indexOf(tier) + 1}</CardTitle>
                    <CardDescription className="text-xs">
                      {tier.minReferrals}-
                      {tier.maxReferrals === Infinity ? '∞' : tier.maxReferrals}
                      {' '}referrals
                    </CardDescription>
                  </div>
                  {isCurrentTier && (
                    <Badge className="bg-green-600">CURRENT</Badge>
                  )}
                  {isFutureTier && (
                    <Badge variant="outline" className="text-xs">
                      COMING
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Commission Rate */}
                <div>
                  <p className="text-xs text-gray-600">Commission Rate</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {tier.commissionRate}%
                  </p>
                  {tier.bonus && tier.bonus > 0 && (
                    <p className="text-xs text-green-600">
                      +{tier.bonus}% bonus = {tier.commissionRate + tier.bonus}%
                    </p>
                  )}
                </div>

                {/* Earning Amount */}
                <div>
                  <p className="text-xs text-gray-600">Per ₹1,00,000</p>
                  <p className="text-xl font-bold text-green-600">
                    ₹{commission.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </p>
                </div>

                {/* Visual Bar */}
                <div className="pt-2">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isCurrentTier
                          ? 'bg-green-500'
                          : isFutureTier
                            ? 'bg-gray-300'
                            : 'bg-blue-500'
                      }`}
                      style={{
                        width: `${Math.round((tier.commissionRate / 30) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-gray-600">{tier.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detailed Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Earnings Breakdown</CardTitle>
          <CardDescription>
            How much you can earn at each tier for orders of different sizes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="px-4 py-2 text-left">Tier</th>
                  <th className="px-4 py-2 text-left">Referrals</th>
                  <th className="px-4 py-2 text-center">₹50K Order</th>
                  <th className="px-4 py-2 text-center">₹1L Order</th>
                  <th className="px-4 py-2 text-center">₹2L Order</th>
                  <th className="px-4 py-2 text-center">₹5L Order</th>
                </tr>
              </thead>
              <tbody>
                {VISIBLE_COMMISSION_TIERS.map((tier) => {
                  const rate = tier.commissionRate + (tier.bonus || 0);
                  const earningOn50k = (50000 * rate) / 100;
                  const earningOn100k = (100000 * rate) / 100;
                  const earningOn200k = (200000 * rate) / 100;
                  const earningOn500k = (500000 * rate) / 100;

                  const isCurrentTier =
                    currentReferrals >= tier.minReferrals &&
                    currentReferrals <= tier.maxReferrals;

                  return (
                    <tr
                      key={tier.name}
                      className={`border-b border-gray-100 transition-colors ${
                        isCurrentTier ? 'bg-green-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold">
                        Level {VISIBLE_COMMISSION_TIERS.indexOf(tier) + 1}
                        {isCurrentTier && (
                          <Badge className="ml-2 bg-green-600">Current</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {tier.minReferrals}-
                        {tier.maxReferrals === Infinity ? '∞' : tier.maxReferrals}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-blue-600">
                        ₹{earningOn50k.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-blue-600">
                        ₹{earningOn100k.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-blue-600">
                        ₹{earningOn200k.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-green-600">
                        ₹{earningOn500k.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Comparison: One Customer at Each Tier */}
      <Card>
        <CardHeader>
          <CardTitle>Earnings Comparison</CardTitle>
          <CardDescription>What you earn from one customer at different tiers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {VISIBLE_COMMISSION_TIERS.map((tier) => {
              const rate = tier.commissionRate + (tier.bonus || 0);
              const earning = (orderAmount * rate) / 100;
              const maxWidth = 100;
              const barWidth = (rate / 42) * maxWidth; // 42% is max (Diamond)
              const tierIndex = VISIBLE_COMMISSION_TIERS.indexOf(tier);

              return (
                <div key={tier.name} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-700">
                      Level {tierIndex + 1}
                      {tier.bonus && tier.bonus > 0 && (
                        <span className="ml-2 text-xs font-normal text-gray-600">
                          ({tier.commissionRate}% + {tier.bonus}%)
                        </span>
                      )}
                    </span>
                    <span className="font-bold text-green-600">
                      ₹{earning.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 flex-grow overflow-hidden rounded-lg bg-gray-100">
                      <div
                        className={`h-full transition-all duration-300 ${
                          tierIndex === 2
                            ? 'bg-pink-500'
                            : tierIndex === 1
                              ? 'bg-purple-500'
                              : 'bg-yellow-500'
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <span className="w-12 text-right text-sm font-semibold">
                      {rate}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <p className="text-lg font-bold text-blue-900">4.2x Difference</p>
            <p className="text-sm text-blue-700">
              Highest level earns ₹42,000 vs Base level's ₹20,000 per ₹1,00,000 order
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <p className="text-lg font-bold text-green-900">₹32,000 Extra</p>
            <p className="text-sm text-green-700">
              Jump to highest level = +₹22,000 per ₹1,00,000 order
            </p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="pt-6">
            <p className="text-lg font-bold text-purple-900">100% Bonus</p>
            <p className="text-sm text-purple-700">
              Bonus commission doubles your base rate at top tiers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* How It Works */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle>How Tier System Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            📈 <strong>Automatic Tier Upgrades:</strong> As you bring more customers,
            you automatically move to higher tiers. No manual updates needed!
          </p>
          <p>
            💰 <strong>Commission Applies Retroactively:</strong> When you hit 10
            referrals, all future orders earn at the highest middle tier rate (20% + 5%).
          </p>
          <p>
            🎯 <strong>Bonus Explained:</strong> Your &quot;bonus&quot; is extra
            commission for bringing volume. It rewards you for bringing multiple
            customers!
          </p>
          <p>
            🛍️ <strong>Customer Discount Unchanged:</strong> Customers always get 20%
            discount. Your commission increase doesn't affect their savings.
          </p>
          <div className="rounded-lg bg-white p-3 font-mono text-xs">
            Example: You bring 12 customers → Level 2
            <br />
            Next order: ₹1,00,000
            <br />
            Customer saves: ₹20,000 (20% discount)
            <br />
            You earn: ₹25,000 (20% + 5% bonus)
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <div className="rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-center text-white">
        <h3 className="text-2xl font-bold">Ready to Earn More?</h3>
        <p className="mt-2">
          Each customer you bring increases your commission rate. Reach the highest level
          and earn 42% on every order!
        </p>
        <div className="mt-4 space-y-2">
          <p className="text-sm">
            Share your unique link to start bringing customers today.
          </p>
          <code className="inline-block rounded bg-black bg-opacity-30 px-4 py-2 font-mono">
            https://pitch.influencers.com/?ref=YOUR_ID
          </code>
        </div>
      </div>
    </div>
  );
};

export default TierChartComponent;
