# Backend Architecture & Setup Guide

## Overview
This project uses **Supabase** as the backend infrastructure, providing:
- PostgreSQL database
- Authentication & Authorization
- Real-time APIs
- Edge Functions (serverless)
- File storage
- Vector embeddings

---

## Database Schema

### 1. **Users Table** (Customers)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  industry VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
);
```

**Purpose:** Store customer/user information
**Key Fields:**
- `id`: Unique identifier
- `email`: Contact email
- `phone`: Contact number
- `company`: Company name
- `industry`: Industry classification
- `auth_id`: Link to Supabase Auth

---

### 2. **Orders Table**
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id VARCHAR(100) NOT NULL,
  service_name VARCHAR(255) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  status VARCHAR(50) DEFAULT 'pending',  -- pending, confirmed, delivered, cancelled
  referrer_code VARCHAR(20),
  referrer_id INTEGER REFERENCES influencers(id),
  payment_method VARCHAR(50),
  payment_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose:** Track all orders/purchases
**Key Fields:**
- `user_id`: Customer who placed order
- `service_id`: Which service was purchased
- `amount`: Order amount
- `referrer_code`: Influencer code (for commission tracking)
- `status`: Order lifecycle
- `payment_id`: Payment gateway transaction ID

---

### 3. **Influencers Table**
```sql
CREATE TABLE influencers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20),
  discount_percentage INTEGER DEFAULT 10,
  commission_rate INTEGER DEFAULT 10,
  tier VARCHAR(50) DEFAULT 'Bronze',  -- Bronze, Silver, Gold, Platinum
  total_sales INTEGER DEFAULT 0,
  total_revenue DECIMAL(10, 2) DEFAULT 0,
  total_referrals INTEGER DEFAULT 0,
  bank_name VARCHAR(255),
  account_number VARCHAR(255) ENCRYPTED,
  ifsc_code VARCHAR(20),
  upi_id VARCHAR(100),
  joined_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_payout_date TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose:** Store influencer profiles and performance metrics
**Key Fields:**
- `code`: Unique referral code
- `commission_rate`: Percentage commission
- `tier`: Performance tier affecting commission
- `total_revenue`: Lifetime earnings
- `bank_name/account_number`: Payout details

---

### 4. **Commissions Table**
```sql
CREATE TABLE commissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  influencer_id INTEGER NOT NULL REFERENCES influencers(id),
  service_id VARCHAR(100) NOT NULL,
  service_name VARCHAR(255) NOT NULL,
  order_amount DECIMAL(10, 2) NOT NULL,
  commission_rate INTEGER NOT NULL,
  commission_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',  -- pending, approved, processing, paid, failed
  payout_method VARCHAR(50),
  payout_date TIMESTAMP,
  reference_number VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose:** Track all commission calculations and payouts
**Key Fields:**
- `order_id`: Link to order
- `influencer_id`: Influencer earning commission
- `commission_amount`: Calculated commission
- `status`: Payout status
- `payout_date`: When commission was paid

---

### 5. **Payments Table**
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  payment_gateway VARCHAR(50),  -- razorpay, stripe, paypal, etc.
  gateway_order_id VARCHAR(255) UNIQUE,
  gateway_payment_id VARCHAR(255) UNIQUE,
  status VARCHAR(50) DEFAULT 'pending',  -- pending, authorized, captured, failed, refunded
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose:** Track payment transactions
**Key Fields:**
- `payment_gateway`: Which payment provider
- `gateway_order_id`: Payment gateway's order ID
- `gateway_payment_id`: Payment gateway's payment ID
- `metadata`: Additional payment data (JSON)

---

### 6. **Referrals Table**
```sql
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id INTEGER NOT NULL REFERENCES influencers(id),
  referral_code VARCHAR(255) NOT NULL UNIQUE,
  session_token VARCHAR(255),  -- base64 encoded security token
  expires_at TIMESTAMP,  -- Link expiry (30 days)
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose:** Track referral links and security
**Key Fields:**
- `session_token`: Token for link verification
- `expires_at`: When link expires (30-day limit)
- `clicks/conversions`: Analytics

---

### 7. **Analytics Table**
```sql
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type VARCHAR(100) NOT NULL,  -- click, conversion, view, etc.
  influencer_id INTEGER REFERENCES influencers(id),
  user_id UUID REFERENCES users(id),
  order_id UUID REFERENCES orders(id),
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose:** Track user interactions and funnel
**Key Fields:**
- `event_type`: Type of event tracked
- `metadata`: Additional event data

---

## Indexes for Performance

```sql
-- Orders indexes
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_referrer_id ON orders(referrer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Commissions indexes
CREATE INDEX idx_commissions_influencer_id ON commissions(influencer_id);
CREATE INDEX idx_commissions_status ON commissions(status);
CREATE INDEX idx_commissions_created_at ON commissions(created_at DESC);

-- Influencers indexes
CREATE INDEX idx_influencers_code ON influencers(code);
CREATE INDEX idx_influencers_tier ON influencers(tier);

-- Analytics indexes
CREATE INDEX idx_analytics_influencer_id ON analytics_events(influencer_id);
CREATE INDEX idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_created_at ON analytics_events(created_at DESC);
```

---

## Row-Level Security (RLS) Policies

### Users Table
```sql
-- Users can view/edit their own profile
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = auth_id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = auth_id);
```

### Orders Table
```sql
-- Users can read their own orders
CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT USING (auth.uid() IN (
    SELECT auth_id FROM users WHERE users.id = orders.user_id
  ));

-- Admins can read all orders
CREATE POLICY "Admins can read all orders" ON orders
  FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
```

---

## API Service Layer

### Installation
```bash
npm install @supabase/supabase-js
```

### Creating API Services

#### 1. **User Service** (`src/api/userService.ts`)
```typescript
import { supabase } from '@/integrations/supabase/client';

export const userService = {
  // Get user profile
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  // Update user profile
  async updateProfile(userId: string, updates: any) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select();
    if (error) throw error;
    return data[0];
  },

  // Create new user
  async createUser(userData: any) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select();
    if (error) throw error;
    return data[0];
  },
};
```

#### 2. **Orders Service** (`src/api/orderService.ts`)
```typescript
import { supabase } from '@/integrations/supabase/client';

export const orderService = {
  // Get orders for user
  async getUserOrders(userId: string) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Create order
  async createOrder(orderData: any) {
    const { data, error } = await supabase
      .from('orders')
      .insert([orderData])
      .select();
    if (error) throw error;
    return data[0];
  },

  // Get all orders (admin)
  async getAllOrders(filters?: any) {
    let query = supabase.from('orders').select('*');
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.referrer_id) {
      query = query.eq('referrer_id', filters.referrer_id);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Update order status
  async updateOrderStatus(orderId: string, status: string) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select();
    if (error) throw error;
    return data[0];
  },
};
```

#### 3. **Commission Service** (`src/api/commissionService.ts`)
```typescript
import { supabase } from '@/integrations/supabase/client';

export const commissionService = {
  // Get commissions for influencer
  async getInfluencerCommissions(influencerId: number) {
    const { data, error } = await supabase
      .from('commissions')
      .select('*')
      .eq('influencer_id', influencerId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Calculate and create commission
  async recordCommission(commissionData: any) {
    const { data, error } = await supabase
      .from('commissions')
      .insert([commissionData])
      .select();
    if (error) throw error;
    return data[0];
  },

  // Get commission stats for admin
  async getCommissionStats() {
    const { data: totalData } = await supabase
      .from('commissions')
      .select('commission_amount');

    const { data: pendingData } = await supabase
      .from('commissions')
      .select('commission_amount')
      .eq('status', 'pending');

    const { data: paidData } = await supabase
      .from('commissions')
      .select('commission_amount')
      .eq('status', 'paid');

    return {
      total: totalData?.reduce((sum, c) => sum + c.commission_amount, 0) || 0,
      pending: pendingData?.reduce((sum, c) => sum + c.commission_amount, 0) || 0,
      paid: paidData?.reduce((sum, c) => sum + c.commission_amount, 0) || 0,
    };
  },

  // Mark commission as paid
  async markAsPaid(commissionId: string, payoutDetails: any) {
    const { data, error } = await supabase
      .from('commissions')
      .update({
        status: 'paid',
        payout_date: new Date().toISOString(),
        ...payoutDetails,
      })
      .eq('id', commissionId)
      .select();
    if (error) throw error;
    return data[0];
  },
};
```

#### 4. **Payment Service** (`src/api/paymentService.ts`)
```typescript
import { supabase } from '@/integrations/supabase/client';

export const paymentService = {
  // Create payment record
  async createPayment(paymentData: any) {
    const { data, error } = await supabase
      .from('payments')
      .insert([paymentData])
      .select();
    if (error) throw error;
    return data[0];
  },

  // Update payment status
  async updatePaymentStatus(paymentId: string, status: string, metadata?: any) {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status,
        metadata: metadata || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentId)
      .select();
    if (error) throw error;
    return data[0];
  },

  // Get payment by gateway ID
  async getPaymentByGatewayId(gatewayPaymentId: string) {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('gateway_payment_id', gatewayPaymentId)
      .single();
    if (error) throw error;
    return data;
  },
};
```

#### 5. **Influencer Service** (`src/api/influencerService.ts`)
```typescript
import { supabase } from '@/integrations/supabase/client';

export const influencerService = {
  // Get all influencers
  async getAllInfluencers() {
    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('is_active', true)
      .order('total_revenue', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Get influencer by code
  async getInfluencerByCode(code: string) {
    const { data, error } = await supabase
      .from('influencers')
      .select('*')
      .eq('code', code.toUpperCase())
      .single();
    if (error) throw error;
    return data;
  },

  // Update influencer stats
  async updateInfluencerStats(influencerId: number, stats: any) {
    const { data, error } = await supabase
      .from('influencers')
      .update(stats)
      .eq('id', influencerId)
      .select();
    if (error) throw error;
    return data[0];
  },

  // Increment influencer sales
  async incrementInfluencerSales(influencerId: number, amount: number) {
    const influencer = await supabase
      .from('influencers')
      .select('total_sales, total_revenue')
      .eq('id', influencerId)
      .single();

    if (influencer.error) throw influencer.error;

    return await supabase
      .from('influencers')
      .update({
        total_sales: (influencer.data?.total_sales || 0) + 1,
        total_revenue: (influencer.data?.total_revenue || 0) + amount,
      })
      .eq('id', influencerId)
      .select();
  },
};
```

---

## Supabase Edge Functions

### 1. **Process Payment Function** (`supabase/functions/process-payment/index.ts`)
```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.0.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, amount, paymentMethod } = await req.json();

    // Initialize Supabase admin client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!
    );

    // Update order status
    const { error: orderError } = await supabase
      .from('orders')
      .update({ status: 'confirmed' })
      .eq('id', orderId);

    if (orderError) throw orderError;

    // Get order details
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fetchError) throw fetchError;

    // Calculate and record commission
    if (order.referrer_id) {
      const { data: influencer } = await supabase
        .from('influencers')
        .select('commission_rate')
        .eq('id', order.referrer_id)
        .single();

      if (influencer) {
        const commissionAmount = (amount * influencer.commission_rate) / 100;

        await supabase.from('commissions').insert({
          order_id: orderId,
          influencer_id: order.referrer_id,
          service_id: order.service_id,
          service_name: order.service_name,
          order_amount: amount,
          commission_rate: influencer.commission_rate,
          commission_amount: commissionAmount,
        });
      }
    }

    return new Response(
      JSON.stringify({ success: true, orderId }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
```

### 2. **Calculate Commission Function** (`supabase/functions/calculate-commission/index.ts`)
```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const COMMISSION_TIERS = [
  { tier: 'Bronze', rate: 10, minSales: 0 },
  { tier: 'Silver', rate: 15, minSales: 100000 },
  { tier: 'Gold', rate: 20, minSales: 500000 },
  { tier: 'Platinum', rate: 25, minSales: 1000000 },
];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { influencerId, orderAmount } = await req.json();

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!
    );

    const { data: influencer } = await supabase
      .from('influencers')
      .select('total_revenue')
      .eq('id', influencerId)
      .single();

    if (!influencer) {
      throw new Error('Influencer not found');
    }

    // Determine tier based on revenue
    const tier = COMMISSION_TIERS
      .reverse()
      .find(t => influencer.total_revenue >= t.minSales) || COMMISSION_TIERS[0];

    const commissionAmount = (orderAmount * tier.rate) / 100;

    return new Response(
      JSON.stringify({
        influencerId,
        orderAmount,
        tier: tier.tier,
        commissionRate: tier.rate,
        commissionAmount,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
```

---

## Authentication Setup

### Configuration in `src/integrations/supabase/client.ts`
```typescript
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Sign up
export async function signUp(email: string, password: string) {
  return await supabase.auth.signUp({ email, password });
}

// Sign in
export async function signIn(email: string, password: string) {
  return await supabase.auth.signInWithPassword({ email, password });
}

// Sign out
export async function signOut() {
  return await supabase.auth.signOut();
}

// Get current user
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}
```

---

## Environment Variables

Create `.env.local`:
```env
VITE_SUPABASE_URL=https://hjkviewtuzvknwbhvzve.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key_here
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here (backend only)

# Payment Gateway
VITE_RAZORPAY_KEY_ID=your_razorpay_key
VITE_RAZORPAY_KEY_SECRET=your_razorpay_secret

# Email Service
VITE_SENDGRID_API_KEY=your_sendgrid_key

# AI Integration
LOVABLE_API_KEY=your_lovable_api_key
```

---

## Real-time Subscriptions

Monitor live changes:
```typescript
const subscription = supabase
  .from('orders')
  .on('*', (payload) => {
    console.log('Change received!', payload);
  })
  .subscribe();

// Unsubscribe when done
supabase.removeSubscription(subscription);
```

---

## Next Steps

1. **Set up Supabase Project**
   - Go to https://supabase.com
   - Create a new project
   - Copy credentials to `.env.local`

2. **Run Migrations**
   - Execute all SQL schema creation queries in Supabase SQL Editor

3. **Deploy Edge Functions**
   ```bash
   supabase functions deploy
   ```

4. **Configure RLS Policies**
   - Set up row-level security for each table

5. **Set up Payment Gateway**
   - Integrate Razorpay or Stripe

6. **Enable Real-time**
   - Enable replication on tables you want to subscribe to

7. **Monitor & Debug**
   - Use Supabase dashboard for monitoring
   - Check logs in Functions section

---

## Best Practices

✅ **DO:**
- Use TypeScript for type safety
- Validate data on frontend AND backend
- Use parameterized queries to prevent SQL injection
- Implement RLS policies for security
- Cache frequently accessed data
- Use connection pooling
- Monitor query performance
- Set up error logging and alerting

❌ **DON'T:**
- Store sensitive data in localStorage (except tokens)
- Use service role key on frontend
- Skip validation on backend
- Make N+1 queries (use select with relationships)
- Expose database errors to users
- Poll instead of using subscriptions
- Trust client-side validation alone

---

## Support & Troubleshooting

**Common Issues:**

1. **"Table does not exist" error**
   - Run migrations in Supabase SQL Editor

2. **"Row level security violation"**
   - Check RLS policies are correctly configured
   - Verify user authentication

3. **CORS errors**
   - Add correct URL to Supabase allowed URLs
   - Check corsHeaders in Edge Functions

4. **Real-time not working**
   - Enable replication on the table
   - Check subscription filters

---

## Resources

- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
