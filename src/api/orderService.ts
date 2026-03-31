import { supabase } from '@/integrations/supabase/client';

export interface Order {
  id: string;
  user_id: string;
  service_id: string;
  service_name: string;
  amount: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  referrer_code?: string;
  referrer_id?: number;
  payment_method?: string;
  payment_id?: string;
  created_at: string;
  updated_at: string;
}

export const orderService = {
  // Get orders for current user
  async getUserOrders(): Promise<Order[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user orders:', error);
      return [];
    }

    return data || [];
  },

  // Get orders for specific user (admin)
  async getOrdersByUserId(userId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
      return [];
    }

    return data || [];
  },

  // Get all orders (admin only)
  async getAllOrders(filters?: {
    status?: string;
    referrer_id?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<Order[]> {
    let query = supabase.from('orders').select('*');

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.referrer_id) {
      query = query.eq('referrer_id', filters.referrer_id);
    }

    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all orders:', error);
      return [];
    }

    return data || [];
  },

  // Get single order
  async getOrderById(orderId: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error) {
      console.error('Error fetching order:', error);
      return null;
    }

    return data;
  },

  // Create order
  async createOrder(orderData: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .insert([orderData])
      .select()
      .single();

    if (error) {
      console.error('Error creating order:', error);
      throw error;
    }

    return data;
  },

  // Update order status
  async updateOrderStatus(orderId: string, status: Order['status']): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      console.error('Error updating order:', error);
      throw error;
    }

    return data;
  },

  // Update order with payment info
  async updateOrderPayment(orderId: string, paymentData: {
    payment_method: string;
    payment_id: string;
    status: Order['status'];
  }): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({
        ...paymentData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      console.error('Error updating order payment:', error);
      throw error;
    }

    return data;
  },

  // Get order count by referrer
  async getOrderCountByReferrer(referrerId: number): Promise<number> {
    const { count, error } = await supabase
      .from('orders')
      .select('*', { count: 'exact' })
      .eq('referrer_id', referrerId)
      .eq('status', 'confirmed');

    if (error) {
      console.error('Error getting order count:', error);
      return 0;
    }

    return count || 0;
  },

  // Get total revenue by referrer
  async getTotalRevenueByReferrer(referrerId: number): Promise<number> {
    const { data, error } = await supabase
      .from('orders')
      .select('amount')
      .eq('referrer_id', referrerId)
      .eq('status', 'confirmed');

    if (error) {
      console.error('Error getting revenue:', error);
      return 0;
    }

    return data?.reduce((sum, order) => sum + order.amount, 0) || 0;
  },

  // Get referrer from code
  async getReferrerByCode(code: string) {
    const { data, error } = await supabase
      .from('influencers')
      .select('id')
      .eq('code', code.toUpperCase())
      .single();

    if (error) {
      console.error('Error getting referrer:', error);
      return null;
    }

    return data?.id || null;
  },
};
