import { supabase } from '@/integrations/supabase/client';

/**
 * Razorpay Service - Handles all payment processing
 * Supports: UPI, Credit Card, Debit Card, Net Banking
 */

export interface RazorpayOrderPayload {
  amount: number; // Amount in paise (e.g., 99999 INR = 9999900 paise)
  orderDescription: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  serviceId: string;
  orderId: string; // Your internal order ID
  notes?: Record<string, any>;
}

export interface RazorpayPaymentVerification {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface PaymentMethodConfig {
  upi?: boolean;
  card?: boolean;
  netbanking?: boolean;
  wallet?: boolean;
}

class RazorpayServiceClass {
  private keyId: string;
  private keySecret: string;
  private baseUrl = 'https://api.razorpay.com/v1';

  constructor() {
    this.keyId = import.meta.env.VITE_RAZORPAY_KEY_ID || '';
    this.keySecret = import.meta.env.VITE_RAZORPAY_KEY_SECRET || '';

    if (!this.keyId || !this.keySecret) {
      console.warn('⚠️ Razorpay credentials not configured');
    }
  }

  /**
   * Create a Razorpay order
   */
  async createOrder(payload: RazorpayOrderPayload) {
    try {
      // First, validate credentials
      if (!this.keyId || !this.keySecret) {
        throw new Error('Razorpay credentials not configured. Set VITE_RAZORPAY_KEY_ID and VITE_RAZORPAY_KEY_SECRET in .env');
      }

      const orderData = {
        amount: payload.amount, // Amount in paise
        currency: 'INR',
        receipt: payload.orderId,
        payment_capture: 1, // Auto-capture payments
        description: `${payload.serviceName} - ${payload.orderDescription}`,
        customer_notify: 1,
        notes: {
          orderId: payload.orderId,
          serviceName: payload.serviceName,
          serviceId: payload.serviceId,
          customerName: payload.customerName,
          ...payload.notes,
        },
      };

      // Make API call with Basic Auth
      const authHeader = 'Basic ' + btoa(`${this.keyId}:${this.keySecret}`);

      const response = await fetch(`${this.baseUrl}/orders`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Razorpay API Error: ${error.error.description}`);
      }

      const order = await response.json();

      // Store order details in Supabase
      await this.storeOrderInDatabase({
        orderId: payload.orderId,
        razorpayOrderId: order.id,
        amount: payload.amount,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerPhone: payload.customerPhone,
        serviceName: payload.serviceName,
        serviceId: payload.serviceId,
        status: 'pending',
      });

      console.log('✅ Razorpay Order Created:', {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      });

      return {
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      };
    } catch (error) {
      console.error('❌ Error creating Razorpay order:', error);
      throw error;
    }
  }

  /**
   * Verify payment after completion
   * NOTE: Signature verification happens on backend for security
   */
  async verifyPayment(verification: RazorpayPaymentVerification) {
    try {
      // Send verification to backend API
      // Backend will verify signature using HMAC-SHA256
      const response = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(verification),
      });

      if (!response.ok) {
        throw new Error('Payment verification failed on backend');
      }

      const result = await response.json();

      // Fetch payment details from Razorpay
      const paymentDetails = await this.fetchPaymentDetails(verification.razorpay_payment_id);

      // Update payment status in database
      await this.updatePaymentStatus(
        verification.razorpay_order_id,
        'captured',
        {
          razorpayPaymentId: verification.razorpay_payment_id,
          paymentDetails: paymentDetails,
        }
      );

      console.log('✅ Payment Verified Successfully:', verification.razorpay_payment_id);

      return {
        success: true,
        paymentId: verification.razorpay_payment_id,
        orderId: verification.razorpay_order_id,
        status: 'captured',
      };
    } catch (error) {
      console.error('❌ Payment verification failed:', error);
      throw error;
    }
  }

  /**
   * Fetch payment details from Razorpay
   */
  private async fetchPaymentDetails(paymentId: string) {
    try {
      const authHeader = 'Basic ' + btoa(`${this.keyId}:${this.keySecret}`);

      const response = await fetch(`${this.baseUrl}/payments/${paymentId}`, {
        method: 'GET',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch payment details');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching payment details:', error);
      throw error;
    }
  }

  /**
   * Store order in Supabase
   */
  private async storeOrderInDatabase(orderData: {
    orderId: string;
    razorpayOrderId: string;
    amount: number;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    serviceName: string;
    serviceId: string;
    status: string;
  }) {
    try {
      const { error } = await supabase.from('payments').insert([
        {
          order_id: orderData.orderId,
          amount: orderData.amount / 100, // Convert from paise to rupees
          currency: 'INR',
          payment_gateway: 'razorpay',
          gateway_order_id: orderData.razorpayOrderId,
          status: orderData.status,
          metadata: {
            customerName: orderData.customerName,
            customerEmail: orderData.customerEmail,
            customerPhone: orderData.customerPhone,
            serviceName: orderData.serviceName,
            serviceId: orderData.serviceId,
          },
        },
      ]);

      if (error) {
        console.error('Error storing order in database:', error);
        // Don't throw - payment order was created, just log the DB error
      }
    } catch (error) {
      console.error('Database error:', error);
    }
  }

  /**
   * Update payment status in database
   */
  private async updatePaymentStatus(
    razorpayOrderId: string,
    status: string,
    metadata?: Record<string, any>
  ) {
    try {
      const { error } = await supabase
        .from('payments')
        .update({
          status: status,
          gateway_payment_id: metadata?.razorpayPaymentId,
          metadata: metadata,
          updated_at: new Date().toISOString(),
        })
        .eq('gateway_order_id', razorpayOrderId);

      if (error) {
        console.error('Error updating payment status:', error);
      }
    } catch (error) {
      console.error('Database error updating payment:', error);
    }
  }

  /**
   * Get preferred payment methods based on configuration
   */
  getPaymentMethods(): PaymentMethodConfig {
    return {
      upi: true,
      card: true,
      netbanking: true,
      wallet: true,
    };
  }

  /**
   * Create payment link (alternative method)
   * Useful for sending via email/SMS
   */
  async createPaymentLink(payload: {
    amount: number;
    description: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    orderId: string;
    callbackUrl?: string;
  }) {
    try {
      const authHeader = 'Basic ' + btoa(`${this.keyId}:${this.keySecret}`);

      const linkData = {
        amount: payload.amount,
        currency: 'INR',
        accept_partial: true,
        first_min_partial_amount: 100,
        description: payload.description,
        customer: {
          name: payload.customerName,
          email: payload.customerEmail,
          contact: payload.customerPhone,
        },
        notify: {
          sms: true,
          email: true,
        },
        reminder_enable: true,
        notes: {
          orderId: payload.orderId,
        },
        callback_url: payload.callbackUrl || `${window.location.origin}/payment/verify`,
        callback_method: 'get',
      };

      const response = await fetch(`${this.baseUrl}/payment_links`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(linkData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Razorpay API Error: ${error.error.description}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating payment link:', error);
      throw error;
    }
  }

  /**
   * Refund payment
   */
  async refundPayment(paymentId: string, amount?: number, notes?: string) {
    try {
      const authHeader = 'Basic ' + btoa(`${this.keyId}:${this.keySecret}`);

      const refundData: Record<string, any> = {
        notes: notes || 'Refund requested',
      };

      if (amount) {
        refundData.amount = amount; // In paise
      }

      const response = await fetch(`${this.baseUrl}/payments/${paymentId}/refund`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(refundData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Razorpay API Error: ${error.error.description}`);
      }

      const refund = await response.json();

      // Update database
      await this.updatePaymentStatus('', 'refunded', {
        refundId: refund.id,
      });

      console.log('✅ Refund processed:', refund.id);
      return refund;
    } catch (error) {
      console.error('Error processing refund:', error);
      throw error;
    }
  }

  /**
   * Fetch order details from Razorpay
   */
  async getOrderDetails(razorpayOrderId: string) {
    try {
      const authHeader = 'Basic ' + btoa(`${this.keyId}:${this.keySecret}`);

      const response = await fetch(`${this.baseUrl}/orders/${razorpayOrderId}`, {
        method: 'GET',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching order details:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const razorpayService = new RazorpayServiceClass();
