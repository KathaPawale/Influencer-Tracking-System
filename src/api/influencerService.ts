import { supabase } from '@/integrations/supabase/client';

export interface InfluencerDB {
  id: number;
  name: string;
  code: string;
  email?: string;
  phone?: string;
  discount_percentage: number;
  commission_rate: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  total_sales: number;
  total_revenue: number;
  total_referrals: number;
  bank_name?: string;
  account_number?: string;
  ifsc_code?: string;
  upi_id?: string;
  joined_date: string;
  last_payout_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const influencerServiceDB = {
  // Get all active influencers
  async getAllInfluencers(): Promise<InfluencerDB[]> {
    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('is_active', true)
      .order('total_revenue', { ascending: false });

    if (error) {
      console.error('Error fetching influencers:', error);
      return [];
    }

    return data || [];
  },

  // Get influencer by ID
  async getInfluencerById(id: number): Promise<InfluencerDB | null> {
    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching influencer:', error);
      return null;
    }

    return data;
  },

  // Get influencer by code
  async getInfluencerByCode(code: string): Promise<InfluencerDB | null> {
    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('code', code.toUpperCase())
      .single();

    if (error) {
      console.error('Error fetching influencer by code:', error);
      return null;
    }

    return data;
  },

  // Create influencer
  async createInfluencer(influencerData: Omit<InfluencerDB, 'id' | 'created_at' | 'updated_at'>): Promise<InfluencerDB> {
    const { data, error } = await supabase
      .from('influencers')
      .insert([influencerData])
      .select()
      .single();

    if (error) {
      console.error('Error creating influencer:', error);
      throw error;
    }

    return data;
  },

  // Update influencer
  async updateInfluencer(id: number, updates: Partial<InfluencerDB>): Promise<InfluencerDB> {
    const { data, error } = await supabase
      .from('influencers')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating influencer:', error);
      throw error;
    }

    return data;
  },

  // Increment influencer sales and revenue
  async incrementInfluencerStats(
    id: number,
    amount: number
  ): Promise<InfluencerDB> {
    const influencer = await this.getInfluencerById(id);
    if (!influencer) throw new Error('Influencer not found');

    return await this.updateInfluencer(id, {
      total_sales: influencer.total_sales + 1,
      total_revenue: influencer.total_revenue + amount,
    });
  },

  // Update influencer tier based on revenue
  async updateInfluencerTier(id: number): Promise<InfluencerDB> {
    const influencer = await this.getInfluencerById(id);
    if (!influencer) throw new Error('Influencer not found');

    const TIERS = [
      { tier: 'Bronze' as const, minSales: 0, rate: 10 },
      { tier: 'Silver' as const, minSales: 100000, rate: 15 },
      { tier: 'Gold' as const, minSales: 500000, rate: 20 },
      { tier: 'Platinum' as const, minSales: 1000000, rate: 25 },
    ];

    const newTierData = TIERS.reverse().find(
      (t) => influencer.total_revenue >= t.minSales
    ) || TIERS[0];

    return await this.updateInfluencer(id, {
      tier: newTierData.tier,
      commission_rate: newTierData.rate,
    });
  },

  // Deactivate influencer
  async deactivateInfluencer(id: number): Promise<InfluencerDB> {
    return await this.updateInfluencer(id, {
      is_active: false,
    });
  },

  // Activate influencer
  async activateInfluencer(id: number): Promise<InfluencerDB> {
    return await this.updateInfluencer(id, {
      is_active: true,
    });
  },

  // Get top influencers
  async getTopInfluencers(limit: number = 5): Promise<InfluencerDB[]> {
    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('is_active', true)
      .order('total_revenue', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching top influencers:', error);
      return [];
    }

    return data || [];
  },

  // Search influencers
  async searchInfluencers(query: string): Promise<InfluencerDB[]> {
    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .or(`name.ilike.%${query}%,code.ilike.%${query}%,email.ilike.%${query}%`)
      .eq('is_active', true);

    if (error) {
      console.error('Error searching influencers:', error);
      return [];
    }

    return data || [];
  },

  // Get influencer statistics
  async getInfluencerStats(id: number): Promise<{
    totalSales: number;
    totalRevenue: number;
    totalReferrals: number;
    tier: string;
    commissionRate: number;
  } | null> {
    const influencer = await this.getInfluencerById(id);
    if (!influencer) return null;

    return {
      totalSales: influencer.total_sales,
      totalRevenue: influencer.total_revenue,
      totalReferrals: influencer.total_referrals,
      tier: influencer.tier,
      commissionRate: influencer.commission_rate,
    };
  },

  // Update bank details
  async updateBankDetails(
    id: number,
    bankDetails: {
      bank_name: string;
      account_number: string;
      ifsc_code: string;
      upi_id?: string;
    }
  ): Promise<InfluencerDB> {
    return await this.updateInfluencer(id, bankDetails);
  },

  // Record payout
  async recordPayout(id: number): Promise<InfluencerDB> {
    return await this.updateInfluencer(id, {
      last_payout_date: new Date().toISOString(),
    });
  },
};
