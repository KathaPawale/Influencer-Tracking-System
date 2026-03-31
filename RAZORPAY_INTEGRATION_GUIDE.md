# 🎯 RAZORPAY INTEGRATION SETUP GUIDE

## 📋 Overview

This guide provides complete setup instructions for integrating Razorpay payment gateway with your Pitch Powerhouse system. The integration supports:

- ✅ **UPI** (Google Pay, PhonePe, Paytm, BHIM)
- ✅ **Credit Cards**
- ✅ **Debit Cards**  
- ✅ **Net Banking**
- ✅ **Wallets**

---

## 📝 Table of Contents

1. [Environment Configuration](#environment-configuration)
2. [Razorpay Account Setup](#razorpay-account-setup)
3. [Backend API Setup](#backend-api-setup)
4. [Webhook Configuration](#webhook-configuration)
5. [Testing Instructions](#testing-instructions)
6. [Troubleshooting](#troubleshooting)

---

## 🔧 Environment Configuration

### Step 1: Get Razorpay Credentials

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Sign up/Login to your account
3. Navigate to **Settings** → **API Keys**
4. Copy your:
   - **Key ID** (public key)
   - **Key Secret** (private key)

### Step 2: Update .env File

Create or update your `.env` file in the project root:

```bash
# Razorpay Configuration
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx
VITE_RAZORPAY_KEY_SECRET=your_key_secret_here

# Webhook Secret (from Razorpay Settings → Webhooks)
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here
```

### Step 3: Verify Environment Variables

The system will automatically read these variables. You'll see a warning in console if they're not configured:

```
⚠️ Razorpay credentials not configured
```

---

## 🚀 Razorpay Account Setup

### 1. Enable Test Mode (for development)

1. Go to Razorpay Dashboard
2. Toggle **Test/Live** mode in the top-left corner
3. Click **Test Mode**

### 2. Test Credentials

In test mode, Razorpay provides sample credentials:
- Use these to test the integration without real charges

### 3. Configure Webhooks

1. Go to **Settings** → **Webhooks**
2. Click **Add New Webhook Event**
3. Enter your webhook URL:
   ```
   https://your-domain.com/api/functions/v1/razorpay-webhook
   OR
   https://localhost:54321/functions/v1/razorpay-webhook (for local testing)
   ```
4. Select these events:
   - ✅ `payment.authorized`
   - ✅ `payment.captured`
   - ✅ `payment.failed`
   - ✅ `order.paid`
   - ✅ `refund.created`
5. Copy the **Webhook Secret** and add to `.env`:
   ```
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```

### 4. Enable Payment Methods

Go to **Settings** → **Payment Methods** and enable:
- ✅ UPI
- ✅ Debit Card
- ✅ Credit Card
- ✅ Net Banking
- ✅ Wallets (optional)

---

## 🔌 Backend API Setup

### Option A: Supabase Edge Functions (Recommended)

#### 1. Create Payment Verification Function

Create a new edge function:

```bash
supabase functions new verify-payment
```

Add this code to `supabase/functions/verify-payment/index.ts`:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import * as crypto from "https://deno.land/std@0.194.0/crypto/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = await req.json();
    const secret = Deno.env.get("RAZORPAY_KEY_SECRET") || "";

    // Verify signature
    const signatureInput = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", new TextEncoder().encode(secret))
      .update(new TextEncoder().encode(signatureInput))
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return new Response(
        JSON.stringify({ error: "Invalid signature" }),
        { status: 400, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({ success: true, verified: true }),
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});
```

#### 2. Deploy Function

```bash
supabase functions deploy verify-payment
```

#### 3. Link to Environment

Your frontend will call:
```
POST https://<your-supabase-project>.supabase.co/functions/v1/verify-payment
```

### Option B: Express.js Backend

If using a separate backend, use the code provided in `src/api/paymentVerification.ts`.

---

## 🔗 Webhook Configuration

### Razorpay → Your Backend

Razorpay will send webhook events to your configured endpoint.

**Webhook Payload Example:**

```json
{
  "event": "payment.captured",
  "contains": [
    {
      "id": "pay_xxxxxxxxx",
      "order_id": "order_xxxxxxxxx",
      "amount": 5000000,
      "currency": "INR",
      "method": "upi",
      "vpa": "user@upi",
      "status": "captured"
    }
  ]
}
```

**Handled Events:**
- `payment.captured` - Payment successfully processed
- `payment.failed` - Payment failed
- `order.paid` - Entire order amount received
- `refund.created` - Refund initiated

---

## 🧪 Testing Instructions

### 1. Enable Test Mode

In Razorpay Dashboard, switch to **Test Mode**.

### 2. Use Test Credentials

- **Card Number:** `4111 1111 1111 1111`
- **Expiry:** Any future date (e.g., 12/25)
- **CVV:** Any 3 digits (e.g., 123)
- **OTP:** `123456`

### 3. Test Payment Flow

1. Navigate to a service page
2. Click **Pay Now**
3. Fill in test details
4. Click **Complete Payment**
5. You'll be redirected to Razorpay Checkout
6. Use test card details above
7. Complete the payment

### 4. Verify in Dashboard

1. Go to Razorpay Dashboard
2. Check **Payments** section
3. You should see your test payment with status `Captured`

### 5. Check Local Database

Verify the payment record was created:

```sql
SELECT * FROM payments 
WHERE gateway_payment_id IS NOT NULL 
ORDER BY created_at DESC;
```

---

## 📱 Payment Method Specific Testing

### UPI Testing

1. Select **UPI** payment method
2. The Razorpay Checkout will show UPI apps list
3. Select any UPI app (PhonePe, Google Pay, etc.)
4. In test mode, it will redirect internally for testing

### Card Testing

- Use test card numbers provided above
- All expirations work in test mode
- Testing OTP: `123456`

### Net Banking Testing

1. Select **Net Banking**
2. Choose any test bank
3. You'll be redirected to a test banking portal
4. Click **Success** to simulate successful payment

### Wallet Testing

Wallets like PayPal, Amazon Pay work in test mode with test accounts.

---

## ⚙️ Configuration Details

### Amount Formatting

Razorpay uses **paise** (1 INR = 100 paise):

```javascript
// Frontend function automatically handles conversion
formatAmountForRazorpay(499.99) // Returns 49999
```

### Payment Flow Steps

```
1. User clicks "Pay Now"
   ↓
2. Backend creates Razorpay Order
   ↓
3. Frontend opens Razorpay Checkout Modal
   ↓
4. User completes payment
   ↓
5. Razorpay returns payment details to callback
   ↓
6. Frontend verifies signature via API
   ↓
7. Backend updates payment status
   ↓
8. User sees success page
   ↓
9. Razorpay sends webhook event
   ↓
10. Backend confirms payment & updates order
```

---

## 🐛 Troubleshooting

### Issue: "Razorpay Key ID not configured"

**Solution:**
1. Check `.env` file has `VITE_RAZORPAY_KEY_ID`
2. Restart dev server: `npm run dev`
3. Clear browser cache
4. Check browser console for the exact env value

### Issue: "Razorpay is not defined"

**Solution:**
1. The Razorpay script should load automatically
2. If it fails, check:
   - No Content Security Policy blocking `checkout.razorpay.com`
   - Network tab shows script loading successfully
3. Force reload: `Ctrl+Shift+R`

### Issue: Webhook not received

**Solution:**
1. Verify webhook URL in Razorpay Settings
2. Use a service like **Ngrok** for local testing:
   ```bash
   ngrok http 3000
   # Use provided URL in Razorpay webhook settings
   ```
3. Check webhook logs in Razorpay Dashboard

### Issue: Signature verification fails

**Solution:**
1. Ensure `RAZORPAY_KEY_SECRET` is correctly set
2. The secret must NOT be the public key
3. Verify you're using the correct environment (test vs live)
4. Check webhook secret is different from API secret

### Issue: Payment shows in Razorpay but not in database

**Solution:**
1. Check if webhook was delivered (Razorpay → Settings → Webhooks → Logs)
2. Verify webhook handler code is correct
3. Check Supabase function logs: `supabase functions logs razorpay-webhook`
4. Ensure database `payments` table exists with correct columns

### Issue: "Invalid payment signature"

**Solution:**
1. Verify exact format of signature input: `{orderId}|{paymentId}`
2. Ensure using SHA256 HMAC
3. Use correct key secret (not public key)
4. Check for whitespace in credentials

---

## 📊 Database Schema

Ensure your `payments` table has these columns:

```sql
CREATE TABLE payments (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id TEXT NOT NULL,
  amount DECIMAL NOT NULL,
  currency TEXT DEFAULT 'INR',
  payment_gateway TEXT DEFAULT 'razorpay',
  gateway_order_id TEXT,
  gateway_payment_id TEXT UNIQUE,
  status TEXT ('pending', 'authorized', 'captured', 'failed', 'refunded'),
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 Security Recommendations

1. **Never commit secrets** to version control
2. **Use environment variables** for all keys
3. **Verify signatures** on every webhook
4. **Use HTTPS** for all payment endpoints
5. **Implement rate limiting** on payment APIs
6. **Log payment events** for audit trail
7. **Use Razorpay's test mode** during development
8. **Enable Webhook Verification** in Razorpay settings

---

## 📞 Support & Resources

- **Razorpay Docs:** https://razorpay.com/docs/
- **API Reference:** https://razorpay.com/docs/api/orders/
- **Test Cards:** https://razorpay.com/docs/payments/dashboard/test-mode/
- **Webhook Events:** https://razorpay.com/docs/webhooks/

---

## ✅ Verification Checklist

Before going live:

- [ ] Razorpay account created and verified
- [ ] API keys added to `.env`
- [ ] Webhook URL configured in Razorpay
- [ ] Webhook secret added to `.env`
- [ ] Backend verification endpoint deployed
- [ ] Payment method buttons appear on checkout
- [ ] Test payment flows successfully
- [ ] Order created in database after payment
- [ ] Commission calculated for influencers
- [ ] Invoice PDF generated
- [ ] Email notifications working (if configured)
- [ ] Webhook events logged correctly
- [ ] Switched to Live Mode in Razorpay (when ready)
- [ ] Updated env with live credentials
- [ ] SSL certificate valid on production domain

---

**Last Updated:** March 2026  
**Version:** 1.0.0  
**Status:** ✅ Complete Integration
