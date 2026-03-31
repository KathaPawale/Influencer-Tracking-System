// VOLUME-BASED COMMISSION CALCULATOR - INTEGRATION GUIDE

This file explains how to use the commission calculator in your application.

## 📊 COMMISSION TIER STRUCTURE

```
Tier Name    | Referrals | Commission Rate | Bonus | Total Earning Rate
─────────────┼───────────┼─────────────────┼───────┼──────────────────
Starter      | 0-4       | 10%            | 0%    | 10%
Rising Star  | 5-9       | 15%            | 2%    | 17%
Gold         | 10-14     | 20%            | 5%    | 25%
Platinum     | 15-24     | 25%            | 8%    | 33%
Diamond      | 25+       | 30%            | 12%   | 42%
```

## 🎯 KEY CONCEPT

- **Customer Discount**: FIXED 20% for ALL customers (doesn't change)
- **Influencer Commission**: INCREASES based on total referrals (volume-based)
- **Separate Calculations**: Discount and commission are independent

## 📝 IMPORT & USE

```typescript
import {
  calculateCommissionForOrder,
  calculateTotalCommission,
  getCommissionTier,
  getNextTierThreshold,
  showCommissionComparison,
  projectedEarnings,
} from '@/lib/commissionCalculator';
```

## 💡 COMMON USE CASES

### USE CASE 1: Calculate Commission on Single Order

**Scenario**: Influencer "Arjun" brought 12 people. One customer buys a ₹1,00,000 service.

```typescript
const commission = calculateCommissionForOrder(100000, 12);

console.log(commission);
// Output:
// {
//   orderAmount: 100000,
//   tier: 'Gold',                    // 10-14 referrals
//   baseCommissionRate: 20,          // Base 20%
//   bonusRate: 5,                    // Extra 5%
//   baseCommission: 20000,           // 100000 * 20%
//   bonusCommission: 5000,           // 100000 * 5%
//   totalCommission: 25000,          // 20000 + 5000
//   totalReferrals: 12,
//   nextTierReferrals: 15,           // Next tier at 15
//   referralsUntilNextTier: 3,       // Need 3 more
// }

// So Arjun earns ₹25,000 on this ₹1,00,000 order!
```

### USE CASE 2: Calculate Total Commission for Multiple Orders

**Scenario**: Arjun brought 12 people. Over time, 4 customers bought:
- Customer 1: ₹50,000
- Customer 2: ₹1,00,000
- Customer 3: ₹75,000
- Customer 4: ₹1,50,000

```typescript
const orders = [50000, 100000, 75000, 150000];
const total = calculateTotalCommission(orders, 12);

console.log(total);
// Output:
// {
//   totalOrderAmount: 375000,
//   totalOrders: 4,
//   tier: 'Gold',
//   commissionRate: 20,
//   bonusRate: 5,
//   totalBaseCommission: 75000,      // 375000 * 20%
//   totalBonusCommission: 18750,     // 375000 * 5%
//   totalCommission: 93750,          // Total earned
//   averageOrderValue: 93750,
//   totalReferrals: 12,
//   orderBreakdown: [...],
// }

// Arjun earned ₹93,750 total on ₹3,75,000 in orders!
```

### USE CASE 3: Show Commission Tiers (For Marketing)

**Scenario**: Display what commission each tier gets on a ₹1,00,000 order

```typescript
const comparison = showCommissionComparison(100000);

comparison.forEach(tier => {
  console.log(`${tier.tier}: ₹${tier.commission} for ₹1,00,000 order`);
});

// Output:
// Starter: ₹10,000
// Rising Star: ₹17,000
// Gold: ₹25,000
// Platinum: ₹33,000
// Diamond: ₹42,000
```

This shows influencers: "Bring more people to earn more!"

### USE CASE 4: Show Next Tier Motivation

**Scenario**: Arjun has 12 referrals. Show what he needs to reach Platinum.

```typescript
const nextTier = getNextTierThreshold(12);

console.log(nextTier.message);
// Output: "Bring 3 more customers to reach Platinum (33% commission!)"

console.log({
  currentTier: 'Gold',        // Currently here
  nextTier: 'Platinum',       // Where we're going
  commissionIncrease: 8,      // +8% increase!
});
```

### USE CASE 5: Project Future Earnings

**Scenario**: Arjun has 12 referrals at ₹93,750 average order value. Show projections.

```typescript
const projections = projectedEarnings(93750, 12);

projections.forEach(p => {
  console.log(`
    At ${p.targetReferrals} referrals (${p.nextTierAt} tier):
    Need ${p.newCustomersNeeded} more customers
    Projected earnings: ₹${p.projectedTotalEarnings.toLocaleString('en-IN')}
  `);
});

// Output:
// At 5 referrals (Rising Star): Not yet, keep going!
// At 10 referrals (Gold): Need need 8 more, earn ₹1,87,500
// At 15 referrals (Platinum): Need 15 more, earn ₹4,68,750
// At 20 referrals (Platinum): Need 20 more, earn ₹6,25,000
// At 25 referrals (Diamond): Need 25 more, earn ₹9,37,500
```

## 🔌 INTEGRATION POINTS

### CHECKOUT PAGE (src/pages/Checkout.tsx)

```typescript
import { calculateCommissionForOrder } from '@/lib/commissionCalculator';

// After user applies coupon and confirms purchase
const orderAmount = 100000;
const influencerId = '...'; // From coupon

// Get influencer's referral count
const influencer = getInfluencerData(influencerId);
const totalReferrals = influencer.referralCount;

// Calculate commission
const commission = calculateCommissionForOrder(orderAmount, totalReferrals);

// Store in database/analytics
recordCommission({
  influencerId,
  orderId,
  amount: orderAmount,
  commission: commission.totalCommission,
  tier: commission.tier,
  timestamp: new Date(),
});
```

### INFLUENCER DASHBOARD (src/pages/InfluencerDashboard.tsx)

```typescript
import InfluencerCommissionDashboard from '@/components/InfluencerCommissionDashboard';

export function InfluencerDashboard() {
  // Get influencer data
  const influencer = useInfluencerData();
  
  // Calculate total earnings
  const allOrders = getOrdersForInfluencer(influencer.id);
  const totalEarnings = allOrders.reduce((sum, order) => 
    sum + calculateCommissionForOrder(order.amount, influencer.referralCount).totalCommission, 
    0
  );

  return (
    <InfluencerCommissionDashboard
      influencerId={influencer.id}
      influencerName={influencer.name}
      totalReferrals={influencer.referralCount}
      totalOrderAmount={allOrders.reduce((sum, o) => sum + o.amount, 0)}
      totalEarnings={totalEarnings}
      recentOrders={allOrders.slice(0, 10)}
    />
  );
}
```

### ADMIN ANALYTICS (src/pages/admin/Analytics.tsx)

```typescript
import { calculateTotalCommission } from '@/lib/commissionCalculator';

// Show stats for all influencers
influencers.forEach(influencer => {
  const orders = getOrdersForInfluencer(influencer.id);
  const orderAmounts = orders.map(o => o.amount);
  
  const stats = calculateTotalCommission(orderAmounts, influencer.referralCount);
  
  console.log(`
    ${influencer.name}: 
    ${stats.totalOrders} orders
    ${stats.totalOrderAmount} total volume
    ${stats.totalCommission} total commission
    ${stats.tier} tier
  `);
});
```

## 📊 DATA FLOW

```
CUSTOMER → Applies Influencer Coupon → CHECKOUT PAGE
                                            ↓
                                      Verify Coupon
                                      (no self-referral)
                                            ↓
                                      Process Payment
                                            ↓
                                      calculateCommissionForOrder()
                                      (uses referral count)
                                            ↓
                                      Record Commission
                                      (store in DB)
                                            ↓
                                      Influencer Dashboard
                                      (shows updated earnings)
```

## 🛡️ FRAUD PREVENTION + COMMISSION

The commission calculator works with your existing fraud prevention:

```typescript
// In validateCouponUsage() (from couponsStore.ts)
const validation = validateCouponUsage(
  couponCode,
  customerEmail,
  customerPhone,
  influencerId  // User's influencer ID (if they're influencer)
);

if (!validation.valid) {
  // Can't use this coupon (fraud prevention blocked it)
  return;
}

// ✅ Coupon is valid, now calculate commission
const commission = calculateCommissionForOrder(
  orderAmount,
  getInfluencerReferralCount(couponCode) // How many people did this influencer bring?
);

// The influencer gets commission based on how many people they brought!
```

## 💰 EXAMPLE SCENARIO

**Influencer "Priya" - Week 1 Performance:**

```
Day 1: Brings 2 people
  → Customer A: ₹50,000 order
  → Commission: ₹5,000 (10%)
  → Total referrals: 2 (Starter tier)

Day 3: Brings 3 more people (total: 5)
  → Customer B: ₹75,000 order
  → Commission: ₹12,750 (17%) ← Bonus kicked in!
  → Customer C: ₹100,000 order
  → Commission: ₹17,000 (17%)
  → Total referrals: 5 (Rising Star tier)

Day 5: Brings 5 more people (total: 10)
  → Customer D: ₹200,000 order
  → Commission: ₹50,000 (25%) ← Gold tier!
  → Total referrals: 10 (Gold tier)

WEEK 1 SUMMARY:
  Total Orders: 4
  Total Volume: ₹4,25,000
  Total Commission: ₹84,750
  Current Tier: Gold (10-14 referrals)
  Need 5 more referrals to reach Platinum tier
```

## 🎯 TESTING

```typescript
import {
  calculateCommissionForOrder,
  getCommissionTier,
} from '@/lib/commissionCalculator';

// Test 1: Starter tier
expect(calculateCommissionForOrder(100000, 2).totalCommission).toBe(10000);

// Test 2: Rising Star tier
expect(calculateCommissionForOrder(100000, 5).totalCommission).toBe(17000);

// Test 3: Gold tier
expect(calculateCommissionForOrder(100000, 10).totalCommission).toBe(25000);

// Test 4: Platinum tier
expect(calculateCommissionForOrder(100000, 15).totalCommission).toBe(33000);

// Test 5: Diamond tier
expect(calculateCommissionForOrder(100000, 25).totalCommission).toBe(42000);
```

## 📱 UI DISPLAY COMPONENTS

```typescript
// Show commission tier badge
<Badge className={getTierColor(referrals)}>
  {getCommissionTier(referrals).name}
</Badge>

// Show progress to next tier
<ProgressBar
  current={referrals}
  target={getNextTierThreshold(referrals).nextTierAt}
/>

// Show earning estimate
<div className="text-2xl font-bold">
  ₹{calculateCommissionForOrder(avgOrder, referrals).totalCommission}
  <span className="text-sm">/order</span>
</div>
```

## 🔄 REAL-TIME UPDATES

When a new order is placed:

```typescript
// Broadcast commission updated
import { notifyInfluencersChange } from '@/lib/dataSync';

const commission = calculateCommissionForOrder(orderAmount, totalReferrals);

// Update influencer with new commission
updateInfluencer({
  ...influencer,
  totalCommission: influencer.totalCommission + commission.totalCommission,
  totalOrders: influencer.totalOrders + 1,
});

// Notify all subscribers (dashboard, widgets) to refresh
notifyInfluencersChange(updatedInfluencer);
```

## ✅ CHECKLIST FOR IMPLEMENTATION

- [ ] Import commissionCalculator.ts
- [ ] Create InfluencerCommissionDashboard component
- [ ] Add commission calculation to checkout page
- [ ] Add commission recording after payment
- [ ] Display commission details in influencer dashboard
- [ ] Add admin analytics with tier breakdown
- [ ] Set up real-time sync for commission updates
- [ ] Test all tier calculations
- [ ] Display to influencers: current tier, next tier goal, projected earnings
- [ ] Create marketing materials showing tier structure
- [ ] Document for customer support team

## 🚀 YOU'RE READY!

Your influencers now have a clear incentive: bring 10-15 people and earn up to 25% commission!
