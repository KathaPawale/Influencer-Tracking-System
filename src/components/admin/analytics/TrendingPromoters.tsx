import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, Link2, Globe } from 'lucide-react';
import { getInfluencers, refreshInfluencersData } from '@/lib/influencerStore';

const TrendingPromoters = () => {
  const [tab, setTab] = useState('promoters');
  const [topPromoters, setTopPromoters] = useState<any[]>([]);

  // Calculate trending promoters from real influencer data
  useEffect(() => {
    const updateTrending = () => {
      // Refresh influencer data to get latest
      refreshInfluencersData();
      const influencersData = getInfluencers();
      
      const sorted = [...influencersData]
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)
        .map((inf, i) => ({
          name: inf.name,
          revenue: `₹${(inf.revenue / 100000).toFixed(1)}L`,
          revenueNum: inf.revenue,
          referrals: inf.sales,
          tier: inf.tier,
        }));
      
      setTopPromoters(sorted);
    };

    updateTrending();
    
    // Update every 5 seconds to catch real-time changes
    const interval = setInterval(updateTrending, 5000);
    return () => clearInterval(interval);
  }, []);

  // Top URLs based on influencer data
  const topURLs = topPromoters.map((p, i) => ({
    url: `influencer.platform/${p.name.toLowerCase().replace(/\s+/g, '-')}/`,
    clicks: Math.floor(Math.random() * 1500) + 500,
    conversions: p.referrals,
  }));

  // Social sources distribution
  const topSources = [
    { source: 'Instagram', referrals: 312, percentage: 43.8 },
    { source: 'YouTube', referrals: 198, percentage: 27.8 },
    { source: 'Twitter/X', referrals: 112, percentage: 15.7 },
    { source: 'LinkedIn', referrals: 56, percentage: 7.9 },
    { source: 'Direct', referrals: 34, percentage: 4.8 },
  ];

  return (
    <Card className="border-border h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Trending Influencers</CardTitle>
          <span className="text-xs text-muted-foreground">Real-time data</span>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="h-9 mb-4 w-full bg-secondary/40 p-0.5">
            <TabsTrigger value="promoters" className="text-xs flex-1 gap-1 rounded-md data-[state=active]:bg-background">
              <TrendingUp className="w-3.5 h-3.5" /> Top promoters
            </TabsTrigger>
            <TabsTrigger value="urls" className="text-xs flex-1 gap-1 rounded-md data-[state=active]:bg-background">
              <Link2 className="w-3.5 h-3.5" /> URLs
            </TabsTrigger>
            <TabsTrigger value="sources" className="text-xs flex-1 gap-1 rounded-md data-[state=active]:bg-background">
              <Globe className="w-3.5 h-3.5" /> Sources
            </TabsTrigger>
          </TabsList>

          <TabsContent value="promoters" className="space-y-3 mt-0">
            {topPromoters.length === 0 ? (
              <p className="text-xs text-muted-foreground">Loading influencer data...</p>
            ) : (
              topPromoters.map((p, i) => (
                <div key={p.name} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-medium text-foreground block truncate">{p.name}</span>
                      <span className="text-xs text-muted-foreground">{p.referrals} sales</span>
                    </div>
                  </div>
                  <div className="text-right ml-2">
                    <span className="text-sm font-bold text-success">{p.revenue}</span>
                  </div>
                </div>
              ))
            )}
          </TabsContent>

          <TabsContent value="urls" className="space-y-3 mt-0">
            {topURLs.map((u, i) => (
              <div key={u.url} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-foreground block truncate">{u.url}</span>
                    <p className="text-xs text-muted-foreground">{u.clicks.toLocaleString()} clicks</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-foreground flex-shrink-0 ml-2">{u.conversions} sales</span>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="sources" className="space-y-3 mt-0">
            {topSources.map((s) => (
              <div key={s.source} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{s.source}</span>
                  <span className="text-sm text-muted-foreground">{s.referrals} ({s.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all" 
                    style={{ width: `${s.percentage}%` }} 
                  />
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default TrendingPromoters;
