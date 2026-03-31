import { supabase } from '@/integrations/supabase/client';

export interface Payment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  payment_gateway: string;
  gateway_order_id: string;
  gateway_payment_id: string;
  status: 'pending' | 'authorized' | 'captured' | 'failed' | 'refunded';
  error_message?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export const paymentServiceDB = {
  // Create payment record
  async createPayment(paymentData: Omit<Payment, 'id' | 'created_at' | 'updated_at'>): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .insert([paymentData])
      .select()
      .single();

    if (error) {
      console.error('Error creating payment:', error);
      throw error;
    }

    return data;
  },

  // Get payment by ID
  async getPaymentById(paymentId: string): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('id', paymentId)
      .single();

    if (error) {
      console.error('Error fetching payment:', error);
      return null;
    }

    return data;
  },

  // Get payment by order ID
  async getPaymentByOrderId(orderId: string): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('order_id', orderId)
      .single();

    if (error) {
      console.error('Error fetching payment by order:', error);
      return null;
    }

    return data;
  },

  // Get payment by gateway ID
  async getPaymentByGatewayId(gatewayPaymentId: string): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('gateway_payment_id', gatewayPaymentId)
      .single();

    if (error) {
      console.error('Error fetching payment by gateway ID:', error);
      return null;
    }

    return data;
  },

  // Update payment status
  async updatePaymentStatus(
    paymentId: string,
    status: Payment['status'],
    metadata?: Record<string, any>
  ): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status,
        metadata: metadata || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentId)
      .select()
      .single();

    if (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }

    return data;
  },

  // Mark payment as failed
  async markPaymentAsFailed(paymentId: string, errorMessage: string): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: 'failed',
        error_message: errorMessage,
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentId)
      .select()
      .single();

    if (error) {
      console.error('Error marking payment as failed:', error);
      throw error;
    }

    return data;
  },

  // Mark payment as captured
  async markPaymentAsCaptured(paymentId: string, metadata?: Record<string, any>): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: 'captured',
        metadata,
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentId)
      .select()
      .single();

    if (error) {
      console.error('Error marking payment as captured:', error);
      throw error;
    }

    return data;
  },

  // Get payments for order
  async getOrderPayments(orderId: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching order payments:', error);
      return [];
    }

    return data || [];
  },

  // Get payment statistics
  async getPaymentStats(filters?: {
    status?: string;
    gateway?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalAmount: number;
    totalCount: number;
    successCount: number;
    failureCount: number;
    averageAmount: number;
  }> {
    let query = supabase.from('payments').select('amount, status');

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.gateway) {
      query = query.eq('payment_gateway', filters.gateway);
    }

    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data = [], error } = await query;

    if (error) {
      console.error('Error getting payment stats:', error);
      return {
        totalAmount: 0,
        totalCount: 0,
        successCount: 0,
        failureCount: 0,
        averageAmount: 0,
      };
    }

    const totalAmount = data.reduce((sum, p) => sum + p.amount, 0);
    const totalCount = data.length;
    const successCount = data.filter((p) => p.status === 'captured').length;
    const failureCount = data.filter((p) => p.status === 'failed').length;

    return {
      totalAmount,
      totalCount,
      successCount,
      failureCount,
      averageAmount: totalCount > 0 ? totalAmount / totalCount : 0,
    };
  },

  // Refund payment
  async refundPayment(paymentId: string, refundAmount?: number): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: 'refunded',
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentId)
      .select()
      .single();

    if (error) {
      console.error('Error refunding payment:', error);
      throw error;
    }

    return data;
  },
};
