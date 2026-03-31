import { supabase } from '@/integrations/supabase/client';

export interface Commission {
  id: string;
  order_id: string;
  influencer_id: number;
  service_id: string;
  service_name: string;
  order_amount: number;
  commission_rate: number;
  commission_amount: number;
  status: 'pending' | 'approved' | 'processing' | 'paid' | 'failed';
  payout_method?: string;
  payout_date?: string;
  reference_number?: string;
  created_at: string;
  updated_at: string;
}

export const commissionServiceDB = {
  // Get commissions for influencer
  async getInfluencerCommissions(influencerId: number, filters?: {
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Commission[]> {
    let query = supabase
      .from('commissions')
      .select('*')
      .eq('influencer_id', influencerId);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching commissions:', error);
      return [];
    }

    return data || [];
  },

  // Get all commissions (admin)
  async getAllCommissions(filters?: {
    status?: string;
    influencer_id?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<Commission[]> {
    let query = supabase.from('commissions').select('*');

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.influencer_id) {
      query = query.eq('influencer_id', filters.influencer_id);
    }

    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching commissions:', error);
      return [];
    }

    return data || [];
  },

  // Record commission for order
  async recordCommission(commissionData: Omit<Commission, 'id' | 'created_at' | 'updated_at'>): Promise<Commission> {
    const { data, error } = await supabase
      .from('commissions')
      .insert([commissionData])
      .select()
      .single();

    if (error) {
      console.error('Error recording commission:', error);
      throw error;
    }

    return data;
  },

  // Update commission status
  async updateCommissionStatus(commissionId: string, status: Commission['status']): Promise<Commission> {
    const { data, error } = await supabase
      .from('commissions')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', commissionId)
      .select()
      .single();

    if (error) {
      console.error('Error updating commission status:', error);
      throw error;
    }

    return data;
  },

  // Mark commission as paid
  async markAsPaid(commissionId: string, payoutData: {
    payout_method?: string;
    payout_date?: string;
    reference_number?: string;
  }): Promise<Commission> {
    const { data, error } = await supabase
      .from('commissions')
      .update({
        status: 'paid',
        payout_date: new Date().toISOString(),
        ...payoutData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', commissionId)
      .select()
      .single();

    if (error) {
      console.error('Error marking commission as paid:', error);
      throw error;
    }

    return data;
  },

  // Get commission stats
  async getCommissionStats(filters?: {
    influencer_id?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    total: number;
    pending: number;
    paid: number;
    approved: number;
    count: number;
  }> {
    let query = supabase.from('commissions').select('status, commission_amount');

    if (filters?.influencer_id) {
      query = query.eq('influencer_id', filters.influencer_id);
    }

    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data = [], error } = await query;

    if (error) {
      console.error('Error getting commission stats:', error);
      return { total: 0, pending: 0, paid: 0, approved: 0, count: 0 };
    }

    const stats = {
      total: 0,
      pending: 0,
      paid: 0,
      approved: 0,
      count: data.length,
    };

    data.forEach((c) => {
      stats.total += c.commission_amount;
      if (c.status === 'pending') stats.pending += c.commission_amount;
      if (c.status === 'paid') stats.paid += c.commission_amount;
      if (c.status === 'approved') stats.approved += c.commission_amount;
    });

    return stats;
  },

  // Get top influencers by commission
  async getTopInfluencersByCommission(limit: number = 10): Promise<Array<{
    influencer_id: number;
    influencer_name: string;
    total_commission: number;
    order_count: number;
  }>> {
    const { data, error } = await supabase
      .from('commissions')
      .select('influencer_id, service_name, commission_amount')
      .eq('status', 'paid');

    if (error) {
      console.error('Error getting top influencers:', error);
      return [];
    }

    const grouped = (data || []).reduce(
      (acc, c) => {
        const existing = acc.find((x) => x.influencer_id === c.influencer_id);
        if (existing) {
          existing.total = existing.total + c.commission_amount;
          existing.count += 1;
        } else {
          acc.push({
            influencer_id: c.influencer_id,
            total: c.commission_amount,
            count: 1,
          });
        }
        return acc;
      },
      [] as Array<{ influencer_id: number; total: number; count: number }>
    );

    // Get influencer names
    const withNames = await Promise.all(
      grouped.map(async (g) => {
        const { data: inf } = await supabase
          .from('influencers')
          .select('name')
          .eq('id', g.influencer_id)
          .single();

        return {
          influencer_id: g.influencer_id,
          influencer_name: inf?.name || 'Unknown',
          total_commission: g.total,
          order_count: g.count,
        };
      })
    );

    return withNames
      .sort((a, b) => b.total_commission - a.total_commission)
      .slice(0, limit);
  },

  // Batch mark commissions as paid
  async batchMarkAsPaid(commissionIds: string[]): Promise<Commission[]> {
    const { data, error } = await supabase
      .from('commissions')
      .update({
        status: 'paid',
        payout_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .in('id', commissionIds)
      .select();

    if (error) {
      console.error('Error batch marking commissions as paid:', error);
      throw error;
    }

    return data || [];
  },
};
