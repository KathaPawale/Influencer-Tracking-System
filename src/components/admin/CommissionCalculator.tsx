import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calculator, DollarSign, Download, RotateCcw } from 'lucide-react';
import { getServices, formatPrice } from '@/lib/servicesStore';
import { getInfluencers } from '@/lib/influencerStore';

export const CommissionCalculator: React.FC = () => {
  const [influencerName, setInfluencerName] = useState<string>('');
  const [orderId, setOrderId] = useState<string>('');
  const [orderAmount, setOrderAmount] = useState<string>('5000');
  const [baseCommissionRate, setBaseCommissionRate] = useState<string>('10');

  const influencers = getInfluencers();

  const calculations = useMemo(() => {
    const amount = parseFloat(orderAmount) || 0;
    const rate = parseFloat(baseCommissionRate) || 0;
    const commission = Math.round((amount * rate) / 100);
    const netToInfluencer = commission;
    const platformKeeps = amount - commission;

    return {
      orderAmount: amount,
      baseCommissionRate: Math.min(rate, 100),
      commission,
      netToInfluencer,
      platformKeeps,
    };
  }, [orderAmount, baseCommissionRate]);

  const handleQuickRate = (rate: number) => {
    setBaseCommissionRate(rate.toString());
  };

  const handleReset = () => {
    setInfluencerName('');
    setOrderId('');
    setOrderAmount('5000');
    setBaseCommissionRate('10');
  };

  const handleCopyResults = () => {
    const summary = `Manual Commission Calculation
────────────────────────────
Order Amount: ${formatPrice(calculations.orderAmount)}
Base Commission Rate: ${calculations.baseCommissionRate}%

Total Commission: ${formatPrice(calculations.commission)}
Net to Influencer: ${formatPrice(calculations.netToInfluencer)}
Platform Keeps: ${formatPrice(calculations.platformKeeps)}
────────────────────────────`;

    navigator.clipboard.writeText(summary);
    alert('✅ Results copied to clipboard!');
  };

  const handleDownloadCSV = () => {
    const csv = `Influencer Name,Order ID,Order Amount,Commission Rate %,Commission Amount,Net to Influencer,Platform Keeps\n${influencerName || 'N/A'},${orderId || 'N/A'},${calculations.orderAmount},${calculations.baseCommissionRate},${calculations.commission},${calculations.netToInfluencer},${calculations.platformKeeps}`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commission-calculation-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    alert('✅ CSV downloaded!');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Section - Order Details & Calculation Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Details */}
          <Card className="border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl">📋</div>
                <CardTitle>Order Details</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Influencer Name</label>
                <input
                  type="text"
                  placeholder="e.g., Katha Pawale"
                  value={influencerName}
                  onChange={(e) => setInfluencerName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Order ID</label>
                <input
                  type="text"
                  placeholder="e.g., IP1234567890"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>
            </CardContent>
          </Card>

          {/* Calculation Details */}
          <Card className="border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl">🧮</div>
                <CardTitle>Calculation Details</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  <span className="text-green-600">$</span> Order Amount (₹)
                </label>
                <input
                  type="number"
                  value={orderAmount}
                  onChange={(e) => setOrderAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
                <p className="text-xs text-muted-foreground mt-1">₹{formatPrice(calculations.orderAmount)}</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  <span className="text-blue-600">%</span> Base Commission Rate (%)
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={baseCommissionRate}
                    onChange={(e) => setBaseCommissionRate(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  />
                  <span className="flex items-center px-3 text-muted-foreground font-semibold">%</span>
                </div>
                <div className="flex gap-2">
                  {[10, 15, 20].map(rate => (
                    <button
                      key={rate}
                      onClick={() => handleQuickRate(rate)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                        parseFloat(baseCommissionRate) === rate
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground hover:bg-primary/10'
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button onClick={handleReset} variant="outline" className="gap-2 flex-1">
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>
            <Button onClick={handleCopyResults} className="gap-2 flex-1">
              <Calculator className="w-4 h-4" />
              Copy Results
            </Button>
            <Button onClick={handleDownloadCSV} variant="outline" className="gap-2 flex-1">
              <Download className="w-4 h-4" />
              Download CSV
            </Button>
          </div>
        </div>

        {/* Right Section - Commission Breakdown */}
        <div className="lg:col-span-1">
          <Card className="border-border bg-gradient-to-br from-blue-50 to-blue-50/50 dark:from-blue-950/20 dark:to-blue-950/10">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl">📊</div>
                <CardTitle>Commission Breakdown</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Order Amount Display */}
              <div className="text-center pb-4 border-b border-blue-200 dark:border-blue-800">
                <p className="text-xs text-muted-foreground mb-1">Order Amount</p>
                <p className="text-3xl font-bold text-foreground">{formatPrice(calculations.orderAmount)}</p>
              </div>

              {/* Base Commission */}
              <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                <p className="text-xs text-green-700 dark:text-green-400 font-semibold mb-1">Base Commission</p>
                <p className="text-sm text-green-700 dark:text-green-400">{calculations.baseCommissionRate}% of order</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-400">{formatPrice(calculations.commission)}</p>
              </div>

              {/* Total Commission */}
              <div className="p-4 rounded-lg bg-primary/10 border-2 border-primary">
                <p className="text-xs text-primary font-semibold mb-1">Total Commission</p>
                <p className="text-xs text-muted-foreground">({calculations.baseCommissionRate}% total)</p>
                <p className="text-3xl font-bold text-primary">{formatPrice(calculations.commission)}</p>
              </div>

              {/* Split Breakdown */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-center">
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">Net to Influencer</p>
                  <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{formatPrice(calculations.netToInfluencer)}</p>
                </div>
                <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20 text-center">
                  <p className="text-xs text-orange-700 dark:text-orange-400 font-semibold">Platform Keeps</p>
                  <p className="text-xl font-bold text-orange-700 dark:text-orange-400">{formatPrice(calculations.platformKeeps)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CommissionCalculator;
