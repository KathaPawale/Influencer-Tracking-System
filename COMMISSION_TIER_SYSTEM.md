# Commission Tier System - Complete Implementation

## Overview
The commission tier system automatically calculates commission rates based on how many customers an influencer has brought. The more customers they bring, the higher their commission rate (including bonuses).

## Tier Breakdown

| Tier | Customers | Base Rate | Bonus Rate | Final Rate | Example (₹100,000 order) |
|------|-----------|-----------|-----------|-----------|------------------------|
| **STARTER TIER** | 0-4 | 10% | 0% | **10%** | ₹10,000 |
| **RISING STAR TIER** | 5-9 | 15% | 2% | **17%** | ₹17,000 |
| **GOLD TIER** | 10-14 | 20% | 5% | **25%** | ₹25,000 |
| **PLATINUM TIER** | 15-24 | 25% | 8% | **33%** | ₹33,000 |
| **DIAMOND TIER** | 25+ | 30% | 12% | **42%** | ₹42,000 |

## How It Works

### Step 1: Customer Count
When a payment is processed, the system automatically checks **how many unique customers** that influencer has brought (based on their email).

```typescript
// Get customer count for an influencer
const customerCount = commissionService.getInfluencerCustomerCount(influencerId);
// Returns: 10 customers
```

### Step 2: Tier Determination
Based on customer count, the influencer is placed in a tier:

```typescript
// Get tier based on customer count
const tier = commissionService.getTierByCustomerCount(10);
// Returns: { name: 'GOLD TIER', baseRate: 20, bonusRate: 5 }
```

### Step 3: Commission Calculation
The final commission rate = Base Rate + Bonus Rate

```typescript
// Calculate commission with tier bonus
const commission = commissionService.calculateCommission(influencerId, 100000);
// Returns: {
//   baseRate: 20,
//   bonusRate: 5,
//   finalRate: 25,
//   amount: 25000,
//   tier: 'GOLD TIER',
//   customerCount: 10
// }
```

### Step 4: Record Commission
When an order is completed, the commission is recorded with all tier details:

```typescript
commissionService.recordCommission({
  orderId: 'ORD-123',
  influencerId: 1,
  influencerName: 'Katha Pawale',
  serviceId: 'service-001',
  serviceName: 'Pitch Deck Creation',
  orderAmount: 100000,
  baseCommissionRate: 20,
  bonusRate: 5,
  commissionRate: 25,    // Final rate
  commissionAmount: 25000,
  customerCount: 10,
  tier: 'GOLD TIER',
  status: 'pending',
  customerId: 'CUST-123',
  paymentMethod: 'card'
});
```

## Commission Table Display

The Admin Commissions page shows:
- **Tier**: Current tier of the influencer
- **Base Rate**: Starting commission percentage
- **Bonus Rate**: Additional percentage for reaching that tier
- **Final Rate**: Total commission percentage (Base + Bonus)
- **Customer Count**: How many customers they've brought
- **Commission Amount**: Actual commission earned in rupees

Example row:
```
Katha Pawale | 10 customers | GOLD TIER | 20% + 5% bonus | ₹100,000 | ₹25,000
```

## Real-Time Updates

✅ **Automatic tier updates**: As soon as an influencer brings a new customer
- From 9 → 10 customers: Automatically moves from RISING STAR → GOLD
- Next order will use the new rate (25% instead of 17%)

## Example Progression

**Month 1**: Influencer brings 3 customers
- Tier: STARTER (10%)
- Order: ₹100,000 × 10% = **₹10,000**

**Month 2**: Influencer brings 6 customers total
- Tier: RISING STAR (15% + 2% = 17%)
- Order: ₹100,000 × 17% = **₹17,000**

**Month 3**: Influencer brings 12 customers total
- Tier: GOLD (20% + 5% = 25%)
- Order: ₹100,000 × 25% = **₹25,000**

## Files Updated

1. **src/lib/commissionService.ts**
   - Added `COMMISSION_TIERS` configuration
   - Added `getTierByCustomerCount()` method
   - Added `getInfluencerCustomerCount()` method
   - Updated `calculateCommission()` to include tier bonuses

2. **src/components/PaymentModal.tsx**
   - Records commission with all tier details (baseRate, bonusRate, tier, customerCount)

3. **src/pages/admin/Orders.tsx**
   - Records commission with all tier details when processing payments

4. **src/pages/admin/Commissions.tsx**
   - Display table updated to show: Tier, Base Rate, Bonus Rate, Customer Count
   - Export CSV now includes all tier information

## Testing

To test the tier system:

1. Process an order with an influencer at 9 customers → RISING STAR tier (17%)
2. Process 2 more orders with the same influencer → Now 12 customers → GOLD tier (25%)
3. Check the commission records - the new orders should show GOLD tier with 25% rate
4. The difference: 17% → 25% means +8% bonus for reaching GOLD tier

## Key Features

✅ **Automatic tier detection** - Based on actual customer count
✅ **Real-time bonus calculation** - Includes base + bonus rates
✅ **Transparent display** - Shows all components (base, bonus, final)
✅ **Customer tracking** - Counts unique customers by email
✅ **Historical record** - Tier and rate recorded with each commission
✅ **Exportable** - Full tier details in CSV exports
