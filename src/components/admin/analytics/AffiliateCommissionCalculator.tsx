import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator, Percent, DollarSign, TrendingUp } from 'lucide-react';
import { getServices, formatPrice } from '@/lib/servicesStore';

const commissionTiers = [
  { tier: 'Bronze', rate: 10, minSales: 0 },
  { tier: 'Silver', rate: 15, minSales: 100000 },
  { tier: 'Gold', rate: 20, minSales: 500000 },
  { tier: 'Platinum', rate: 25, minSales: 1000000 },
];

const AffiliateCommissionCalculator = () => {
  const [selectedService, setSelectedService] = useState(services[0].id);
  const [quantity, setQuantity] = useState(1);
  const [customRate, setCustomRate] = useState<number | null>(null);
  const [selectedTier, setSelectedTier] = useState('Bronze');

  const service = services.find(s => s.id === selectedService);
  const tier = commissionTiers.find(t => t.tier === selectedTier);
  const effectiveRate = customRate ?? (tier?.rate || 10);
  
  const totalSale = (service?.price || 0) * quantity;
  const commission = (totalSale * effectiveRate) / 100;
  const netRevenue = totalSale - commission;

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          Affiliate Commission Calculator
        </CardTitle>
        <p className="text-sm text-muted-foreground">Calculate commissions for affiliate partners</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Calculator Inputs */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Service / Product</Label>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger>
                  <SelectValue placeholder="Select service" />
                </SelectTrigger>
                <SelectContent>
                  {services.map(s => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} - {formatPrice(s.price)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input 
                type="number" 
                min={1} 
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              />
            </div>

            <div className="space-y-2">
              <Label>Commission Tier</Label>
              <Select value={selectedTier} onValueChange={setSelectedTier}>
                <SelectTrigger>
                  <SelectValue placeholder="Select tier" />
                </SelectTrigger>
                <SelectContent>
                  {commissionTiers.map(t => (
                    <SelectItem key={t.tier} value={t.tier}>
                      {t.tier} ({t.rate}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Custom Rate (Optional)</Label>
              <div className="relative">
                <Input 
                  type="number" 
                  min={0}
                  max={50}
                  placeholder="Enter custom rate"
                  value={customRate ?? ''}
                  onChange={(e) => setCustomRate(e.target.value ? parseFloat(e.target.value) : null)}
                  className="pr-8"
                />
                <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">Leave empty to use tier rate</p>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-4">
            <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
              <h3 className="text-sm font-medium text-muted-foreground mb-4">Calculation Summary</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Service Price</span>
                  <span className="font-medium">{formatPrice(service?.price || 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Quantity</span>
                  <span className="font-medium">× {quantity}</span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="text-sm text-muted-foreground">Total Sale Value</span>
                  <span className="font-bold text-lg">{formatPrice(totalSale)}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-green-50 border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-xs font-medium text-green-700">Commission ({effectiveRate}%)</span>
                </div>
                <p className="text-xl font-bold text-green-800">{formatPrice(commission)}</p>
              </div>
              
              <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-medium text-blue-700">Net Revenue</span>
                </div>
                <p className="text-xl font-bold text-blue-800">{formatPrice(netRevenue)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Commission Tiers Reference */}
        <div className="pt-4 border-t border-border">
          <h4 className="text-sm font-medium mb-3">Commission Tier Structure</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {commissionTiers.map((t) => (
              <div 
                key={t.tier}
                className={`p-3 rounded-lg border transition-colors ${
                  selectedTier === t.tier 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border bg-muted/20'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{t.tier}</span>
                  <span className="text-lg font-bold text-primary">{t.rate}%</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {t.minSales === 0 ? 'Starting tier' : `₹${(t.minSales / 100000).toFixed(0)}L+ sales`}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AffiliateCommissionCalculator;
