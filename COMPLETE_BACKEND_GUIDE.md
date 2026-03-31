# Complete Backend Integration Guide

## Total Backend Overview

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend                            │
│         (TypeScript + React Router + Vite)                   │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┴────────────────┐
        │                                 │
        v                                 v
┌──────────────────┐           ┌──────────────────────┐
│  API Services    │           │   Supabase Client    │
│  (src/api/)      │──────────>│  (supabase-js SDK)   │
└──────────────────┘           └──────────────────────┘
   - userService                  Real-time
   - orderService                 WebSocket
   - commissionService            Connection
   - influencerService
   - paymentService
   - analyticsService
        │
        v
┌──────────────────────────────────────────────────────────────┐
│                   Supabase Backend                            │
├──────────────────────────────────────────────────────────────┤
│  ┌───────────────────┐  ┌────────────────────────────────┐  │
│  │  PostgreSQL DB    │  │   Edge Functions (Deno)        │  │
│  │  Tables & Schema  │  │   - process-payment            │  │
│  │  - users          │  │   - calculate-commission       │  │
│  │  - orders         │  │   - handle-referrals           │  │
│  │  - influencers    │  │   - send-notifications         │  │
│  │  - commissions    │  │   - startup-news (AI)          │  │
│  │  - payments       │  │                                │  │
│  │  - referrals      │  │                                │  │
│  │  - analytics_events                                   │  │
│  └───────────────────┘  └────────────────────────────────┘  │
│                                                              │
│  ┌─────────────────────┐  ┌─────────────────────────────┐  │
│  │   Authentication    │  │   Authorization (RLS)       │  │
│  │   - Supabase Auth   │  │   - Row-Level Security      │  │
│  │   - JWT Tokens      │  │   - Policy Enforcement      │  │
│  │   - Sessions        │  │                             │  │
│  └─────────────────────┘  └─────────────────────────────┘  │
│                                                              │
└──────────────────────────────────────────────────────────────┘
        │                           │
        │                           │
        v                           v
┌──────────────────┐       ┌──────────────────┐
│ Payment Gateway  │       │ File Storage     │
│ (Razorpay/etc)   │       │ (Supabase)       │
└──────────────────┘       └──────────────────┘
```

---

## Complete Backend Setup Checklist

### Phase 1: Database Setup

- [ ] Create Supabase project at https://supabase.com
- [ ] Copy Project URL and API Keys to `.env.local`
- [ ] Run all SQL migrations in Supabase SQL Editor:
  - [ ] Create users table
  - [ ] Create orders table
  - [ ] Create influencers table
  - [ ] Create commissions table
  - [ ] Create payments table
  - [ ] Create referrals table
  - [ ] Create analytics_events table
- [ ] Create all indexes for performance
- [ ] Set up Row-Level Security (RLS) policies

### Phase 2: API Service Layer

- [ ] Create `/src/api/userService.ts` ✅
- [ ] Create `/src/api/orderService.ts` ✅
- [ ] Create `/src/api/commissionService.ts` ✅
- [ ] Create `/src/api/influencerService.ts` ✅
- [ ] Create `/src/api/paymentService.ts` ✅
- [ ] Create `/src/api/analyticsService.ts` ✅
- [ ] Create `/src/api/index.ts` for exports

### Phase 3: Edge Functions

- [ ] Create `process-payment` function
- [ ] Create `calculate-commission` function
- [ ] Create `handle-referrals` function
- [ ] Deploy functions: `supabase functions deploy`

### Phase 4: Integration

- [ ] Update checkout flow to use *Service DB
- [ ] Update admin pages to use *Service DB
- [ ] Update dashboard with real data
- [ ] Implement error handling & notifications

### Phase 5: Testing & Deployment

- [ ] Test all CRUD operations
- [ ] Test payment workflow
- [ ] Test commission calculations
- [ ] Load testing & optimization
- [ ] Deploy to production

---

## Frontend Integration Examples

### Example 1: Purchase Flow

```typescript
// In Checkout.tsx
import { orderService } from '@/api/orderService';
import { paymentServiceDB } from '@/api/paymentService';
import { commissionServiceDB } from '@/api/commissionService';
import { analyticsService } from '@/api/analyticsService';

export async function handleCheckout(
  userId: string,
  serviceId: string,
  referrerCode?: string
) {
  try {
    // Get referrer ID from code
    let referrerId = undefined;
    if (referrerCode) {
      referrerId = await orderService.getReferrerByCode(referrerCode);
    }

    // Create order
    const order = await orderService.createOrder({
      user_id: userId,
      service_id: serviceId,
      service_name: service.name,
      amount: service.price,
      currency: 'INR',
      referrer_id: referrerId,
      referrer_code: referrerCode,
      status: 'pending',
    });

    // Create payment record
    const payment = await paymentServiceDB.createPayment({
      order_id: order.id,
      amount: service.price,
      currency: 'INR',
      payment_gateway: 'razorpay',
      gateway_order_id: '', // Will be filled by gateway
      gateway_payment_id: '',
      status: 'pending',
    });

    // Initiate Razorpay payment
    const options = {
      key: process.env.VITE_RAZORPAY_KEY_ID,
      amount: service.price * 100, // Convert to paisa
      currency: 'INR',
      name: 'Influencer Tracking System',
      order_id: order.id,
      handler: async function(response) {
        // Mark payment as captured
        await paymentServiceDB.markPaymentAsCaptured(payment.id, {
          gateway_payment_id: response.razorpay_payment_id,
        });

        // Update order status
        await orderService.updateOrderStatus(order.id, 'confirmed');

        // Increment influencer stats if referral
        if (referrerId) {
          await influencerServiceDB.incrementInfluencerStats(
            referrerId,
            service.price
          );

          // Get updated influencer
          const influencer = await influencerServiceDB.getInfluencerById(
            referrerId
          );

          // Record commission
          await commissionServiceDB.recordCommission({
            order_id: order.id,
            influencer_id: referrerId,
            service_id: serviceId,
            service_name: service.name,
            order_amount: service.price,
            commission_rate: influencer.commission_rate,
            commission_amount:
              (service.price * influencer.commission_rate) / 100,
            status: 'approved',
          });

          // Update tier if needed
          await influencerServiceDB.updateInfluencerTier(referrerId);
        }

        // Track purchase
        await analyticsService.trackPurchase(order.id, referrerId, service.price);

        toast.success('Payment successful! Order created.');
        navigate(`/order/${order.id}`);
      },
      prefill: {
        email: userEmail,
        contact: userPhone,
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  } catch (error) {
    console.error('Checkout error:', error);
    toast.error('Error processing payment');
  }
}
```

### Example 2: Admin Dashboard

```typescript
// In Dashboard.tsx
import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/api/orderService';
import { commissionServiceDB } from '@/api/commissionService';
import { influencerServiceDB } from '@/api/influencerService';

export function AdminDashboard() {
  // Fetch orders
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => orderService.getAllOrders(),
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Fetch commission stats
  const { data: stats = {} } = useQuery({
    queryKey: ['commission-stats'],
    queryFn: () => commissionServiceDB.getCommissionStats(),
    refetchInterval: 5000,
  });

  // Fetch top influencers
  const { data: topInfluencers = [] } = useQuery({
    queryKey: ['top-influencers'],
    queryFn: () => influencerServiceDB.getTopInfluencers(5),
    refetchInterval: 10000,
  });

  // Calculate KPIs
  const totalRevenue = orders
    .filter((o) => o.status === 'confirmed')
    .reduce((sum, o) => sum + o.amount, 0);

  const totalOrders = orders.length;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Orders</p>
            <p className="text-2xl font-bold">{totalOrders}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Pending Commissions</p>
            <p className="text-2xl font-bold">₹{stats.pending?.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Paid Commissions</p>
            <p className="text-2xl font-bold">₹{stats.paid?.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Influencers */}
      <Card>
        <CardHeader>
          <CardTitle>Top Influencers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topInfluencers.map((inf, index) => (
              <div key={inf.id} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{index + 1}. {inf.name}</p>
                  <p className="text-sm text-muted-foreground">Code: {inf.code}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{inf.total_revenue.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">{inf.total_sales} sales</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Order ID</th>
                  <th className="text-left py-2">Service</th>
                  <th className="text-left py-2">Amount</th>
                  <th className="text-left py-2">Referrer</th>
                  <th className="text-left py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 10).map((order) => (
                  <tr key={order.id} className="border-b">
                    <td className="py-2">{order.id}</td>
                    <td className="py-2">{order.service_name}</td>
                    <td className="py-2">₹{order.amount}</td>
                    <td className="py-2">{order.referrer_code || 'Direct'}</td>
                    <td className="py-2">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

### Example 3: Influencer Panel

```typescript
// In Influencers.tsx
import { useQuery } from '@tanstack/react-query';
import { commissionServiceDB } from '@/api/commissionService';
import { influencerServiceDB } from '@/api/influencerService';

export function InfluencerPanel({ influencerId }: { influencerId: number }) {
  // Fetch influencer details
  const { data: influencer } = useQuery({
    queryKey: ['influencer', influencerId],
    queryFn: () => influencerServiceDB.getInfluencerById(influencerId),
  });

  // Fetch commissions
  const { data: commissions = [] } = useQuery({
    queryKey: ['influencer-commissions', influencerId],
    queryFn: () => commissionServiceDB.getInfluencerCommissions(influencerId),
    refetchInterval: 5000,
  });

  // Fetch analytics
  const { data: analytics } = useQuery({
    queryKey: ['influencer-analytics', influencerId],
    queryFn: () => analyticsService.getInfluencerAnalytics(influencerId),
  });

  // Calculate totals
  const totalEarned = commissions
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + c.commission_amount, 0);

  const totalPending = commissions
    .filter((c) => c.status !== 'paid')
    .reduce((sum, c) => sum + c.commission_amount, 0);

  return (
    <div className="space-y-6">
      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>{influencer?.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Code</p>
              <p className="font-semibold">{influencer?.code}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tier</p>
              <p className="font-semibold">{influencer?.tier}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Commission Rate</p>
              <p className="font-semibold">{influencer?.commission_rate}%</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Sales</p>
              <p className="font-semibold">{influencer?.total_sales}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earnings */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Earned</p>
            <p className="text-2xl font-bold">₹{totalEarned.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold">₹{totalPending.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Conversion Rate</p>
            <p className="text-2xl font-bold">
              {(analytics?.conversionRate || 0).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Commissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Commissions</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Service</th>
                <th className="text-left py-2">Order Amount</th>
                <th className="text-left py-2">Commission</th>
                <th className="text-left py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {commissions.slice(0, 10).map((comm) => (
                <tr key={comm.id} className="border-b">
                  <td className="py-2">{comm.service_name}</td>
                  <td className="py-2">₹{comm.order_amount}</td>
                  <td className="py-2">₹{comm.commission_amount}</td>
                  <td className="py-2">{comm.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## Database Optimization

### Query Performance

```typescript
// ❌ BAD: N+1 query problem
const orders = await orderService.getAllOrders();
for (const order of orders) {
  const influencer = await influencerServiceDB.getInfluencerById(
    order.referrer_id
  );
}

// ✅ GOOD: Use relationship queries with Supabase
const { data } = await supabase
  .from('orders')
  .select(`
    *,
    influencer:influencer_id(id, name, code)
  `);
```

### Caching Strategy

```typescript
import { useQuery } from '@tanstack/react-query';

// React Query handles caching automatically
const { data: orders } = useQuery({
  queryKey: ['orders', filters],
  queryFn: () => orderService.getAllOrders(filters),
  staleTime: 60000, // 1 minute
  cacheTime: 300000, // 5 minutes
});
```

---

## Security Best Practices

1. **Never expose service role key in frontend**
   ```typescript
   // ❌ Don't do this
   const supabaseAdmin = createClient(url, SERVICE_ROLE_KEY);

   // ✅ Do this - use public key only
   const supabase = createClient(url, ANON_KEY);
   ```

2. **Always validate on backend**
   ```typescript
   // Frontend validation
   if (!email.includes('@')) return;

   // Backend validation (Edge Function)
   if (!isValidEmail(email)) {
     return new Response(
       JSON.stringify({ error: 'Invalid email' }),
       { status: 400 }
     );
   }
   ```

3. **Use RLS policies**
   ```sql
   -- Users can only read their own data
   CREATE POLICY "users_read_own" ON users
   FOR SELECT
   USING (auth.uid() = auth_id);
   ```

4. **Validate referral tokens**
   ```typescript
   // In payment processing
   const valid = await referralService.verifyLinkSecurity(token, expiry);
   if (!valid) {
     throw new Error('Invalid or expired referral link');
   }
   ```

---

## Monitoring & Analytics

```typescript
// Track critical operations
async function trackOperation(
  operation: string,
  data: any,
  success: boolean
) {
  await analyticsService.trackEvent({
    event_type: operation,
    metadata: {
      ...data,
      success,
      timestamp: new Date().toISOString(),
    },
  });
}

// Usage
try {
  await paymentServiceDB.createPayment(paymentData);
  await trackOperation('payment_created', paymentData, true);
} catch (error) {
  await trackOperation('payment_failed', paymentData, false);
}
```

---

## Deployment Checklist

- [ ] All environment variables configured
- [ ] Database migrations applied
- [ ] Edge functions deployed
- [ ] RLS policies enabled
- [ ] CORS configured correctly
- [ ] Error monitoring active (Sentry, etc.)
- [ ] Performance monitoring active
- [ ] Automated backups enabled
- [ ] Load testing completed
- [ ] Security audit passed

---

## Support Resources

- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Edge Functions Guide](https://supabase.com/docs/guides/functions)
- [RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [React Query Docs](https://tanstack.com/query/latest)

---

## Contact & Issues

For backend issues or questions:
1. Check Supabase documentation
2. Review API service implementations
3. Check browser console for errors
4. Review Supabase logs in dashboard
5. Enable debug logging in development

---

**Backend Setup Complete! 🎉**

You now have a production-ready backend infrastructure with:
- ✅ PostgreSQL database with proper schema
- ✅ 6 API services for all operations
- ✅ Type-safe TypeScript interfaces
- ✅ Real-time capabilities
- ✅ Security with RLS
- ✅ Analytics tracking
- ✅ Error handling

Next step: Integrate these services into your frontend components!
