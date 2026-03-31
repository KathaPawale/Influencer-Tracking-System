/**
 * Razorpay Checkout Client - Handles frontend payment processing
 * Integrates with Razorpay Checkout JS for UPI, Cards, and Net Banking
 */

declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface CheckoutOptions {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  method?: 'upi' | 'card' | 'netbanking' | 'all';
  notes?: Record<string, any>;
  onSuccess: (paymentData: any) => void;
  onError: (error: any) => void;
}

/**
 * Load Razorpay Script dynamically
 */
export const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      console.error('Failed to load Razorpay script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Open Razorpay Checkout Modal
 */
export const openRazorpayCheckout = async (options: CheckoutOptions) => {
  try {
    // Load Razorpay script if not already loaded
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      options.onError(new Error('Failed to load Razorpay'));
      return;
    }

    const RPKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!RPKey) {
      options.onError(new Error('Razorpay Key ID not configured'));
      return;
    }

    // Build payment methods filter
    let methodPayload: Record<string, any> = {};
    if (options.method && options.method !== 'all') {
      methodPayload = {
        method: {
          upi: options.method === 'upi',
          card: options.method === 'card',
          netbanking: options.method === 'netbanking',
          wallet: false,
        },
      };
    }

    const razorpayOptions = {
      key: RPKey,
      order_id: options.razorpayOrderId,
      amount: options.amount,
      currency: options.currency || 'INR',
      name: 'Pitch Powerhouse',
      description: options.description,
      customer_id: options.customerEmail,
      prefill: {
        name: options.prefill?.name || options.customerName,
        email: options.prefill?.email || options.customerEmail,
        contact: options.prefill?.contact || options.customerPhone,
      },
      notes: options.notes || {},
      theme: {
        color: '#3399ff',
        hide_logo: false,
      },
      
      // UPI-specific settings
      upi_link: true,
      
      // Callback handlers
      handler: async (response: any) => {
        console.log('✅ Payment authorized, verifying...', response);
        options.onSuccess(response);
      },

      modal: {
        ondismiss: () => {
          console.log('⚠️ Payment modal closed by user');
          options.onError(new Error('Payment cancelled by user'));
        },
        escape: true,
        confirm_close: true,
        backbutton: true,
      },

      recurring: '0',
      ...methodPayload,
    };

    // Create and open checkout
    const razorpayCheckout = new window.Razorpay(razorpayOptions);
    razorpayCheckout.open();
  } catch (error) {
    console.error('Error opening Razorpay checkout:', error);
    options.onError(error);
  }
};

/**
 * Verify payment signature on backend
 */
export const verifyPaymentSignature = async (paymentData: {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}) => {
  try {
    // Call your backend API to verify the signature
    const response = await fetch('/api/verify-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    });

    if (!response.ok) {
      throw new Error('Payment verification failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Error verifying payment:', error);
    throw error;
  }
};

/**
 * Helper function to get appropriate payment method based on context
 */
export const getPaymentMethodByContext = (context: string): CheckoutOptions['method'] => {
  const methods: Record<string, CheckoutOptions['method']> = {
    upi: 'upi',
    card: 'card',
    netbanking: 'netbanking',
    default: 'all',
  };
  return methods[context] || 'all';
};

/**
 * Format amount for Razorpay (convert to paise)
 */
export const formatAmountForRazorpay = (amountInRupees: number): number => {
  return Math.round(amountInRupees * 100); // Convert INR to paise
};

/**
 * Format amount from Razorpay (convert from paise to rupees)
 */
export const formatAmountFromRazorpay = (amountInPaise: number): number => {
  return Math.round(amountInPaise / 100);
};
