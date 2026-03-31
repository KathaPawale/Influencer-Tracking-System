import { supabase } from '@/integrations/supabase/client';

export interface AnalyticsEvent {
  id: string;
  event_type: string;
  influencer_id?: number;
  user_id?: string;
  order_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export const analyticsService = {
  // Track event
  async trackEvent(eventData: Omit<AnalyticsEvent, 'id' | 'created_at'>): Promise<AnalyticsEvent> {
    const { data, error } = await supabase
      .from('analytics_events')
      .insert([eventData])
      .select()
      .single();

    if (error) {
      console.error('Error tracking event:', error);
      // Don't throw - analytics should not impact user flow
      return {
        id: '',
        event_type: eventData.event_type,
        created_at: new Date().toISOString(),
      };
    }

    return data;
  },

  // Track referral click
  async trackReferralClick(influencerId: number, metadata?: Record<string, any>) {
    return this.trackEvent({
      event_type: 'referral_click',
      influencer_id: influencerId,
      metadata: {
        ...metadata,
        timestamp: new Date().toISOString(),
      },
    });
  },

  // Track purchase
  async trackPurchase(orderId: string, influencerId?: number, amount?: number) {
    return this.trackEvent({
      event_type: 'purchase',
      order_id: orderId,
      influencer_id: influencerId,
      metadata: {
        amount,
        timestamp: new Date().toISOString(),
      },
    });
  },

  // Track page view
  async trackPageView(page: string, metadata?: Record<string, any>) {
    return this.trackEvent({
      event_type: 'page_view',
      metadata: {
        page,
        ...metadata,
        timestamp: new Date().toISOString(),
      },
    });
  },

  // Get event analytics
  async getEventAnalytics(filters: {
    eventType: string;
    startDate?: string;
    endDate?: string;
    influencerId?: number;
  }): Promise<{
    totalEvents: number;
    uniqueUsers: number;
    events: AnalyticsEvent[];
  }> {
    let query = supabase
      .from('analytics_events')
      .select('*')
      .eq('event_type', filters.eventType);

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    if (filters.influencerId) {
      query = query.eq('influencer_id', filters.influencerId);
    }

    const { data = [], error } = await query;

    if (error) {
      console.error('Error getting event analytics:', error);
      return {
        totalEvents: 0,
        uniqueUsers: 0,
        events: [],
      };
    }

    const uniqueUsers = new Set(data.map((e) => e.user_id).filter(Boolean)).size;

    return {
      totalEvents: data.length,
      uniqueUsers,
      events: data,
    };
  },

  // Get influencer analytics
  async getInfluencerAnalytics(influencerId: number): Promise<{
    totalClicks: number;
    totalConversions: number;
    conversionRate: number;
    recentActivity: AnalyticsEvent[];
  }> {
    const { data: clicks = [] } = await supabase
      .from('analytics_events')
      .select('*')
      .eq('influencer_id', influencerId)
      .eq('event_type', 'referral_click');

    const { data: conversions = [] } = await supabase
      .from('analytics_events')
      .select('*')
      .eq('influencer_id', influencerId)
      .eq('event_type', 'purchase');

    const { data: recent = [] } = await supabase
      .from('analytics_events')
      .select('*')
      .eq('influencer_id', influencerId)
      .order('created_at', { ascending: false })
      .limit(10);

    const conversionRate =
      clicks.length > 0 ? (conversions.length / clicks.length) * 100 : 0;

    return {
      totalClicks: clicks.length,
      totalConversions: conversions.length,
      conversionRate,
      recentActivity: recent,
    };
  },

  // Get dashboard analytics
  async getDashboardAnalytics(startDate?: string, endDate?: string): Promise<{
    totalEvents: number;
    uniqueVisitors: number;
    totalPurchases: number;
    purchaseRate: number;
    topPages: Array<{ page: string; views: number }>;
    topInfluencers: Array<{ id: number; clicks: number; conversions: number }>;
  }> {
    let query = supabase.from('analytics_events').select('*');

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data = [], error } = await query;

    if (error) {
      console.error('Error getting dashboard analytics:', error);
      return {
        totalEvents: 0,
        uniqueVisitors: 0,
        totalPurchases: 0,
        purchaseRate: 0,
        topPages: [],
        topInfluencers: [],
      };
    }

    // Calculate metrics
    const uniqueVisitors = new Set(data.map((e) => e.user_id).filter(Boolean))
      .size;
    const pageViews = data.filter((e) => e.event_type === 'page_view');
    const purchases = data.filter((e) => e.event_type === 'purchase');

    // Group by page
    const pageMap = new Map<string, number>();
    pageViews.forEach((e) => {
      const page = e.metadata?.page || 'unknown';
      pageMap.set(page, (pageMap.get(page) || 0) + 1);
    });

    const topPages = Array.from(pageMap.entries())
      .map(([page, views]) => ({ page, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    // Group by influencer
    const influencerMap = new Map<
      number,
      { clicks: number; conversions: number }
    >();
    data.forEach((e) => {
      if (e.influencer_id) {
        const current = influencerMap.get(e.influencer_id) || {
          clicks: 0,
          conversions: 0,
        };

        if (e.event_type === 'referral_click') {
          current.clicks += 1;
        } else if (e.event_type === 'purchase') {
          current.conversions += 1;
        }

        influencerMap.set(e.influencer_id, current);
      }
    });

    const topInfluencers = Array.from(influencerMap.entries())
      .map(([id, stats]) => ({ id, ...stats }))
      .sort((a, b) => b.conversions - a.conversions)
      .slice(0, 5);

    const purchaseRate =
      pageViews.length > 0 ? (purchases.length / pageViews.length) * 100 : 0;

    return {
      totalEvents: data.length,
      uniqueVisitors,
      totalPurchases: purchases.length,
      purchaseRate,
      topPages,
      topInfluencers,
    };
  },

  // Clear old events (for data retention)
  async clearOldEvents(daysOld: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const { data, error } = await supabase
      .from('analytics_events')
      .delete()
      .lt('created_at', cutoffDate.toISOString())
      .select();

    if (error) {
      console.error('Error clearing old events:', error);
      return 0;
    }

    return data?.length || 0;
  },
};
