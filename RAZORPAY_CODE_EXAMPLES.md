# 🚀 RAZORPAY INTEGRATION - CODE EXAMPLES

## Quick Integration Examples

### 1. Basic Payment Initiation

```typescript
import { razorpayService } from '@/api/razorpayService';
import { openRazorpayCheckout } from '@/api/razorpayCheckout';

// Step 1: Create Razorpay Order
const createPayment = async (amount: number, email: string) => {
  try {
    const order = await razorpayService.createOrder({
      amount: amount * 100, // Convert to paise
      orderDescription: 'Service Purchase',
      customerName: 'John Doe',
      customerEmail: email,
      customerPhone: '9876543210',
      serviceName: 'Pitch Deck',
      serviceId: 'service-123',
      orderId: 'ORD-' + Date.now(),
    });

    // Step 2: Open Checkout
    openRazorpayCheckout({
      orderId: 'ORD-' + Date.now(),
      razorpayOrderId: order.orderId,
      amount: amount,
      customerName: 'John Doe',
      customerEmail: email,
      customerPhone: '9876543210',
      description: 'Complete your purchase',
      onSuccess: (response) => {
        console.log('✅ Payment successful:', response);
        // Handle success
      },
      onError: (error) => {
        console.error('❌ Payment failed:', error);
        // Handle error
      },
    });
  } catch (error) {
    console.error('Error:', error);
  }
};
```

---

### 2. UPI-Only Payment

```typescript
// Restrict to UPI payment method
openRazorpayCheckout({
  orderId: 'ORD-123',
  razorpayOrderId: 'order_xyz',
  amount: 1000,
  customerName: 'John',
  customerEmail: 'john@example.com',
  customerPhone: '9876543210',
  description: 'UPI Payment',
  method: 'upi', // Only UPI
  onSuccess: handleSuccess,
  onError: handleError,
});
```

---

### 3. Card Payment with EMI

```typescript
// For card payments with EMI options
openRazorpayCheckout({
  orderId: 'ORD-123',
  razorpayOrderId: 'order_xyz',
  amount: 50000,
  customerName: 'John',
  customerEmail: 'john@example.com',
  customerPhone: '9876543210',
  description: 'Card Payment with EMI',
  method: 'card', // Cards only
  notes: {
    emiEnabled: true,
    emiMonths: ['3', '6', '12'], // Available EMI options
  },
  onSuccess: handleSuccess,
  onError: handleError,
});
```

---

### 4. Payment with Custom Branding

```typescript
// Customize the checkout appearance
const customCheckout = {
  key: import.meta.env.VITE_RAZORPAY_KEY_ID,
  order_id: 'order_xyz',
  amount: 50000,
  currency: 'INR',
  name: 'Pitch Powerhouse',
  description: 'Premium Pitch Deck',
  
  // Custom branding
  image: 'https://your-domain.com/logo.png',
  theme: {
    color: '#3399ff',
    hide_logo: false,
    backdrop_color: 'rgba(0, 0, 0, 0.5)',
  },
  
  prefill: {
    name: 'John Doe',
    email: 'john@example.com',
    contact: '9876543210',
  },
  
  handler: (response: any) => {
    console.log('Payment captured:', response);
  },
};

const razorpay = new window.Razorpay(customCheckout);
razorpay.open();
```

---

### 5. Payment with Notes & Metadata

```typescript
// Attach custom data to payment
const order = await razorpayService.createOrder({
  amount: 50000,
  orderDescription: 'Service Purchase',
  customerName: 'John',
  customerEmail: 'john@example.com',
  customerPhone: '9876543210',
  serviceName: 'Premium Package',
  serviceId: 'service-456',
  orderId: 'ORD-123',
  notes: {
    // Custom metadata
    influencerId: 'inf-789',
    influencerName: 'Katha Pawale',
    campaignId: 'camp-123',
    referralSource: 'affiliate',
    couponCode: 'KATHA20',
    discountPercent: 20,
    customField: 'custom-value',
  },
});
```

---

### 6. Payment Verification (Backend)

```typescript
// Express.js Example
import crypto from 'crypto';

app.post('/api/verify-payment', (req, res) => {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
  const secret = process.env.RAZORPAY_KEY_SECRET;

  // Create signature
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  // Verify
  if (signature === razorpay_signature) {
    // Payment verified
    updatePaymentInDatabase({
      status: 'captured',
      paymentId: razorpay_payment_id,
    });
    
    res.json({ success: true, verified: true });
  } else {
    // Invalid signature
    res.status(400).json({ error: 'Invalid signature' });
  }
});
```

---

### 7. Payment Link (Send via Email/SMS)

```typescript
// Create payment link instead of modal
const paymentLink = await razorpayService.createPaymentLink({
  amount: 50000,
  description: 'Complete your purchase',
  customerName: 'John Doe',
  customerEmail: 'john@example.com',
  customerPhone: '9876543210',
  orderId: 'ORD-123',
  callbackUrl: 'https://domain.com/payment-success',
});

// Send via email
console.log('Payment Link:', paymentLink.short_url);
// User receives: https://rzp.io/i/xxxxx
// Click to pay without opening app
```

---

### 8. Handling Retry Logic

```typescript
const handlePaymentWithRetry = async (config: CheckoutOptions) => {
  let attempts = 0;
  const maxAttempts = 3;

  const attemptPayment = () => {
    if (attempts >= maxAttempts) {
      toast.error('Max attempts reached. Please contact support.');
      return;
    }

    attempts++;
    console.log(`Payment attempt ${attempts}/${maxAttempts}`);

    openRazorpayCheckout({
      ...config,
      onSuccess: (response) => {
        console.log('✅ Payment successful on attempt', attempts);
        config.onSuccess(response);
      },
      onError: (error) => {
        if (attempts < maxAttempts) {
          toast.error(`Payment failed. Retrying attempt ${attempts + 1}...`);
          setTimeout(attemptPayment, 2000); // Retry after 2 seconds
        } else {
          config.onError(error);
        }
      },
    });
  };

  attemptPayment();
};
```

---

### 9. Refund Processing

```typescript
// Process refund for a payment
const refundPayment = async (paymentId: string, amount?: number) => {
  try {
    const refund = await razorpayService.refundPayment(
      paymentId,
      amount ? amount * 100 : undefined, // Optional: partial refund
      'Customer requested refund'
    );

    console.log('✅ Refund processed:', refund.id);
    toast.success(`Refund of ₹${amount || 'Full amount'} processed`);
  } catch (error) {
    console.error('❌ Refund failed:', error);
    toast.error('Refund failed. Please contact support.');
  }
};

// Usage
refundPayment('pay_xxxxx', 500); // Refund ₹500
```

---

### 10. Analytics & Logging

```typescript
// Log payment events for analytics
const logPaymentEvent = (event: string, data: any) => {
  const payload = {
    event,
    timestamp: new Date().toISOString(),
    ...data,
  };

  // Send to analytics service
  fetch('/api/logs/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
};

// Usage
logPaymentEvent('payment_initiated', {
  amount: 50000,
  method: 'upi',
  orderId: 'ORD-123',
});

logPaymentEvent('payment_captured', {
  paymentId: 'pay_xxxxx',
  amount: 50000,
  duration: 150, // milliseconds
});

logPaymentEvent('payment_failed', {
  error: 'Insufficient funds',
  method: 'card',
});
```

---

### 11. React Hook for Payment

```typescript
// Custom React Hook
import { useState } from 'react';

const useRazorpayPayment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initiatePayment = async (config: CheckoutOptions) => {
    setLoading(true);
    setError(null);

    try {
      // Create order
      const order = await razorpayService.createOrder({
        amount: config.amount * 100,
        orderDescription: config.description,
        customerName: config.customerName,
        customerEmail: config.customerEmail,
        customerPhone: config.customerPhone,
        serviceName: '',
        serviceId: '',
        orderId: config.orderId,
      });

      // Open checkout
      openRazorpayCheckout({
        ...config,
        razorpayOrderId: order.orderId,
        onSuccess: (response) => {
          setLoading(false);
          config.onSuccess(response);
        },
        onError: (error) => {
          setLoading(false);
          setError(error.message);
          config.onError(error);
        },
      });
    } catch (err: any) {
      setLoading(false);
      setError(err.message);
    }
  };

  return { initiatePayment, loading, error };
};

// Usage in component
const { initiatePayment, loading, error } = useRazorpayPayment();

<button
  onClick={() => initiatePayment(config)}
  disabled={loading}
>
  {loading ? 'Processing...' : 'Pay Now'}
</button>

{error && <p className="error">{error}</p>}
```

---

### 12. Webhook Handler (Supabase)

```typescript
// supabase/functions/razorpay-webhook/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const body = await req.text();
  const signature = req.headers.get('X-Razorpay-Signature');
  const secret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET');

  // Verify signature
  const isValid = verifySignature(body, signature, secret);
  
  if (!isValid) {
    return new Response('Invalid signature', { status: 401 });
  }

  const payload = JSON.parse(body);
  const event = payload.event;

  switch (event) {
    case 'payment.captured':
      // Update payment status
      console.log('Payment captured:', payload.contains[0].id);
      break;
    case 'payment.failed':
      // Handle payment failure
      console.log('Payment failed:', payload.contains[0].id);
      break;
  }

  return new Response('OK', { status: 200 });
});
```

---

## 📊 Database Query Examples

```sql
-- Get all captured payments
SELECT * FROM payments WHERE status = 'captured' ORDER BY created_at DESC;

-- Get revenue by payment method
SELECT 
  metadata->>'method' as payment_method,
  COUNT(*) as transactions,
  SUM(amount) as total_revenue
FROM payments
WHERE status = 'captured'
GROUP BY metadata->>'method';

-- Get failed payments
SELECT * FROM payments WHERE status = 'failed' ORDER BY created_at DESC;

-- Get payment trends
SELECT 
  DATE(created_at) as date,
  COUNT(*) as transactions,
  SUM(amount) as revenue,
  ROUND(100.0 * SUM(CASE WHEN status = 'captured' THEN 1 ELSE 0 END) / COUNT(*), 2) as success_rate
FROM payments
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

---

## 🧪 Testing Checklist

- [ ] Test UPI payment flow
- [ ] Test debit card payment
- [ ] Test credit card with EMI
- [ ] Test net banking
- [ ] Test refund
- [ ] Test payment link
- [ ] Test webhook delivery
- [ ] Test error handling
- [ ] Test retry logic
- [ ] Verify database records
- [ ] Check commission calculation
- [ ] Verify email notifications

---

**Last Updated:** March 2026  
**Examples Version:** 1.0.0
