# Backend API Services Reference

## Quick Start

All backend services are located in `/src/api/` directory and integrate with Supabase PostgreSQL database.

---

## 1. User Service (`userService.ts`)

Handle user authentication and profile management.

### Methods

```typescript
import { userService } from '@/api/userService';

// Get current logged-in user's profile
const profile = await userService.getCurrentUserProfile();

// Get user by ID
const user = await userService.getUserById(userId);

// Create new user
const newUser = await userService.createUser(authId, {
  name: 'John Doe',
  email: 'john@example.com',
  company: 'Tech Startup',
});

// Update user profile
await userService.updateUserProfile(userId, {
  company: 'New Company',
  phone: '9876543210',
});

// Sign up
const { data } = await userService.signUp('user@example.com', 'password123', {
  name: 'John Doe',
});

// Sign in
const { data } = await userService.signIn('user@example.com', 'password123');

// Sign out
await userService.signOut();

// Get current auth user
const authUser = await userService.getCurrentAuthUser();
```

---

## 2. Order Service (`orderService.ts`)

Manage customer orders and purchases.

### Methods

```typescript
import { orderService } from '@/api/orderService';

// Get all orders for current user
const myOrders = await orderService.getUserOrders();

// Get orders for specific user (admin)
const userOrders = await orderService.getOrdersByUserId(userId);

// Get all orders (admin only)
const allOrders = await orderService.getAllOrders({
  status: 'confirmed',
  referrer_id: 1,
  startDate: '2024-01-01',
  endDate: '2024-12-31',
});

// Get single order
const order = await orderService.getOrderById(orderId);

// Create new order
const newOrder = await orderService.createOrder({
  user_id: userId,
  service_id: 'pitch-deck-standard',
  service_name: 'Pitch Deck Standard',
  amount: 49999,
  currency: 'INR',
  status: 'pending',
  referrer_id: 1,
});

// Update order status
await orderService.updateOrderStatus(orderId, 'confirmed');

// Update order with payment info
await orderService.updateOrderPayment(orderId, {
  payment_method: 'card',
  payment_id: 'pay_123456',
  status: 'confirmed',
});

// Get order count by referrer
const count = await orderService.getOrderCountByReferrer(influencerId);

// Get total revenue by referrer
const revenue = await orderService.getTotalRevenueByReferrer(influencerId);

// Get referrer ID from code
const referrerId = await orderService.getReferrerByCode('KATHA');
```

---

## 3. Commission Service (`commissionService.ts`)

Track commissions and payouts for influencers.

### Methods

```typescript
import { commissionServiceDB } from '@/api/commissionService';

// Get influencer's commissions
const comms = await commissionServiceDB.getInfluencerCommissions(1, {
  status: 'pending',
  startDate: '2024-01-01',
});

// Get all commissions (admin)
const allComms = await commissionServiceDB.getAllCommissions({
  status: 'paid',
  influencer_id: 1,
});

// Record commission for order
const commission = await commissionServiceDB.recordCommission({
  order_id: orderId,
  influencer_id: 1,
  service_id: 'pitch-deck-standard',
  service_name: 'Pitch Deck',
  order_amount: 49999,
  commission_rate: 15,
  commission_amount: 7499,
  status: 'pending',
});

// Update commission status
await commissionServiceDB.updateCommissionStatus(commissionId, 'approved');

// Mark as paid
await commissionServiceDB.markAsPaid(commissionId, {
  payout_method: 'bank_transfer',
  reference_number: 'REF-2024-001',
});

// Get commission stats
const stats = await commissionServiceDB.getCommissionStats({
  influencer_id: 1,
});
// Returns: { total, pending, paid, approved, count }

// Get top influencers by commission
const topInfluencers = await commissionServiceDB.getTopInfluencersByCommission(10);

// Batch mark commissions as paid
const paid = await commissionServiceDB.batchMarkAsPaid([
  commissionId1,
  commissionId2,
]);
```

---

## 4. Influencer Service (`influencerService.ts`)

Manage influencer profiles and performance tracking.

### Methods

```typescript
import { influencerServiceDB } from '@/api/influencerService';

// Get all active influencers
const influencers = await influencerServiceDB.getAllInfluencers();

// Get influencer by ID
const inf = await influencerServiceDB.getInfluencerById(1);

// Get influencer by code
const inf = await influencerServiceDB.getInfluencerByCode('KATHA');

// Create influencer
const newInfluencer = await influencerServiceDB.createInfluencer({
  name: 'New Influencer',
  code: 'NEWINF',
  email: 'influencer@example.com',
  discount_percentage: 20,
  commission_rate: 15,
  tier: 'Silver',
  total_sales: 0,
  total_revenue: 0,
  total_referrals: 0,
  is_active: true,
});

// Update influencer
await influencerServiceDB.updateInfluencer(1, {
  commission_rate: 20,
  tier: 'Gold',
});

// Increment sales and revenue
await influencerServiceDB.incrementInfluencerStats(1, 49999);

// Auto-update tier based on revenue
await influencerServiceDB.updateInfluencerTier(1);

// Deactivate influencer
await influencerServiceDB.deactivateInfluencer(1);

// Activate influencer
await influencerServiceDB.activateInfluencer(1);

// Get top influencers
const topInfs = await influencerServiceDB.getTopInfluencers(5);

// Search influencers
const results = await influencerServiceDB.searchInfluencers('katha');

// Get influencer stats
const stats = await influencerServiceDB.getInfluencerStats(1);

// Update bank details
await influencerServiceDB.updateBankDetails(1, {
  bank_name: 'ICICI Bank',
  account_number: '1234567890',
  ifsc_code: 'ICIC0000001',
  upi_id: 'influencer@upi',
});

// Record payout
await influencerServiceDB.recordPayout(1);
```

---

## 5. Payment Service (`paymentService.ts`)

Handle payment processing and tracking.

### Methods

```typescript
import { paymentServiceDB } from '@/api/paymentService';

// Create payment record
const payment = await paymentServiceDB.createPayment({
  order_id: orderId,
  amount: 49999,
  currency: 'INR',
  payment_gateway: 'razorpay',
  gateway_order_id: 'order_123456',
  gateway_payment_id: '',
  status: 'pending',
});

// Get payment by ID
const payment = await paymentServiceDB.getPaymentById(paymentId);

// Get payment by order ID
const payment = await paymentServiceDB.getPaymentByOrderId(orderId);

// Get payment by gateway payment ID
const payment = await paymentServiceDB.getPaymentByGatewayId('pay_123456');

// Update payment status
await paymentServiceDB.updatePaymentStatus(paymentId, 'captured', {
  gateway_signature: 'sig_123456',
});

// Mark payment as failed
await paymentServiceDB.markPaymentAsFailed(
  paymentId,
  'Insufficient funds'
);

// Mark payment as captured
await paymentServiceDB.markPaymentAsCaptured(paymentId, {
  captured_at: new Date(),
});

// Get all payments for order
const payments = await paymentServiceDB.getOrderPayments(orderId);

// Get payment statistics
const stats = await paymentServiceDB.getPaymentStats({
  status: 'captured',
  gateway: 'razorpay',
  startDate: '2024-01-01',
});

// Refund payment
await paymentServiceDB.refundPayment(paymentId);
```

---

## 6. Analytics Service (`analyticsService.ts`)

Track user events and generate analytics.

### Methods

```typescript
import { analyticsService } from '@/api/analyticsService';

// Track generic event
await analyticsService.trackEvent({
  event_type: 'service_viewed',
  user_id: userId,
  metadata: { service_id: 'pitch-deck-standard' },
});

// Track referral click
await analyticsService.trackReferralClick(influencerId, {
  referral_code: 'KATHA',
  source: 'email',
});

// Track purchase
await analyticsService.trackPurchase(orderId, influencerId, 49999);

// Track page view
await analyticsService.trackPageView('/services', {
  referral_code: 'KATHA',
});

// Get event analytics
const analytics = await analyticsService.getEventAnalytics({
  eventType: 'purchase',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  influencerId: 1,
});

// Get influencer analytics
const infAnalytics = await analyticsService.getInfluencerAnalytics(1);
// Returns: { totalClicks, totalConversions, conversionRate, recentActivity }

// Get dashboard analytics
const dashboard = await analyticsService.getDashboardAnalytics(
  '2024-01-01',
  '2024-12-31'
);
// Returns: { totalEvents, uniqueVisitors, totalPurchases, topPages, topInfluencers }

// Clear old events (90+ days old)
const cleared = await analyticsService.clearOldEvents(90);
```

---

## Common Patterns

### Pattern 1: Create Order with Commission

```typescript
// 1. Create order
const order = await orderService.createOrder({
  user_id: userId,
  service_id: 'pitch-deck-standard',
  service_name: 'Pitch Deck Standard',
  amount: 49999,
  currency: 'INR',
  referrer_id: 1,
  status: 'pending',
});

// 2. Process payment
const payment = await paymentServiceDB.createPayment({
  order_id: order.id,
  amount: 49999,
  currency: 'INR',
  payment_gateway: 'razorpay',
  status: 'pending',
});

// 3. Update order status
await orderService.updateOrderStatus(order.id, 'confirmed');

// 4. Increment influencer stats
const influencer = await influencerServiceDB.getInfluencerById(1);
await influencerServiceDB.incrementInfluencerStats(1, 49999);

// 5. Calculate and record commission
const { commission_rate } = influencer;
const commission_amount = (49999 * commission_rate) / 100;
await commissionServiceDB.recordCommission({
  order_id: order.id,
  influencer_id: 1,
  service_id: 'pitch-deck-standard',
  service_name: 'Pitch Deck Standard',
  order_amount: 49999,
  commission_rate,
  commission_amount,
  status: 'pending',
});

// 6. Track purchase
await analyticsService.trackPurchase(order.id, 1, 49999);
```

### Pattern 2: Process Referral

```typescript
// 1. Parse referral code
const referrerId = await orderService.getReferrerByCode('KATHA');
if (!referrerId) {
  console.error('Invalid referral code');
  return;
}

// 2. Track click
await analyticsService.trackReferralClick(referrerId, {
  source: 'email',
  campaign: 'winter-sale',
});

// 3. Create order with referrer
const order = await orderService.createOrder({
  user_id: userId,
  service_id: service.id,
  service_name: service.name,
  amount: service.price,
  currency: 'INR',
  referrer_id: referrerId,
  referrer_code: 'KATHA',
  status: 'pending',
});
```

### Pattern 3: Payout Processing

```typescript
// 1. Get pending commissions
const commissions = await commissionServiceDB.getInfluencerCommissions(
  influencerId,
  { status: 'approved' }
);

// 2. Calculate total payout
const totalPayout = commissions.reduce((sum, c) => sum + c.commission_amount, 0);

// 3. Initiate payout (to payment gateway)
// ... payment gateway integration code ...

// 4. Mark commissions as paid
await commissionServiceDB.batchMarkAsPaid(
  commissions.map((c) => c.id)
);

// 5. Record payout date
await influencerServiceDB.recordPayout(influencerId);
```

---

## Error Handling

All services include built-in error logging. For production, implement:

```typescript
try {
  const order = await orderService.createOrder(orderData);
} catch (error) {
  console.error('Order creation failed:', error);
  // Send to error tracking service (Sentry, etc.)
  // Show user-friendly message
}
```

---

## Data Types

All services use TypeScript interfaces:

```typescript
// User
interface UserProfile {
  id: string;
  email: string;
  phone?: string;
  name: string;
  company?: string;
  industry?: string;
  created_at: string;
  updated_at: string;
}

// Order
interface Order {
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

// Commission
interface Commission {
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
```

---

## Performance Tips

1. **Cache frequently accessed data:**
   ```typescript
   const cache = new Map();
   const getInfluencer = async (id: number) => {
     if (cache.has(id)) return cache.get(id);
     const inf = await influencerServiceDB.getInfluencerById(id);
     cache.set(id, inf);
     return inf;
   };
   ```

2. **Batch operations:**
   ```typescript
   // Instead of multiple calls
   for (const id of commissionIds) {
     await commissionServiceDB.updateCommissionStatus(id, 'paid');
   }
   // Use batch operation
   await commissionServiceDB.batchMarkAsPaid(commissionIds);
   ```

3. **Use React Query for caching:**
   ```typescript
   import { useQuery } from '@tanstack/react-query';
   
   const { data: orders } = useQuery({
     queryKey: ['orders', userId],
     queryFn: () => orderService.getUserOrders(),
   });
   ```

---

## Environment Setup

Ensure `.env.local` contains:
```env
VITE_SUPABASE_URL=https://hjkviewtuzvknwbhvzve.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_key_here
```

All services will automatically use these credentials to connect to Supabase.
