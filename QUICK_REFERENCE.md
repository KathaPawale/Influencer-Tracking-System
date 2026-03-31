# âš¡ QUICK REFERENCE CARD

## YOUR QUESTIONS
```
Q: Does each influencer have a unique ID?
A: âœ… YES - `id: number` (1, 2, 3, 4...)

Q: Can one influencer promote multiple services?
A: âœ… YES - Create unlimited coupons per influencer
```

---

## TIER STRUCTURE

| Tier | Referrals | Base | Bonus | Total |
|------|-----------|------|-------|-------|
| Starter | 0-4 | 10% | 0% | **10%** |
| Rising Star | 5-9 | 15% | 2% | **17%** |
| Gold | 10-14 | 20% | 5% | **25%** |
| Platinum | 15-24 | 25% | 8% | **33%** |
| Diamond | 25+ | 30% | 12% | **42%** |

---

## KEY FILES

### Logic Files
```
src/lib/commissionCalculator.ts
  â†’ calculateCommissionForOrder(amount, referrals)
  â†’ calculateTotalCommission(orders[], referrals)
  â†’ getCommissionTier(referrals)

src/lib/influencerServiceRelationship.ts
  â†’ canInfluencerPromoteService(influencerId, serviceId)
  â†’ getServicesForInfluencer(influencerId)
  â†’ generateMultiServiceCouponsForInfluencer(id, code, discount)
  â†’ getInfluencerServiceBreakdown(influencerId)
```

### UI Components
```
InfluencerCommissionDashboard.tsx
  â†’ Show influencer earnings, tiers, projections

TierChartComponent.tsx
  â†’ Show tier comparison table, earnings by order size

InfluencerServiceManager.tsx
  â†’ Admin UI to manage service permissions
```

---

## COMMISSION CALC EXAMPLE

```
Influencer brings 12 people
Customer buys â‚¹1,00,000 service

// Calculate commission
const commission = calculateCommissionForOrder(100000, 12);

Output:
{
  tier: 'Gold',                    // 10-14 referrals
  baseCommissionRate: 20,          // 20%
  bonusRate: 5,                    // +5% for volume
  totalCommission: 25000,          // â‚¹25,000 earned
  nextTierReferrals: 15,           // Need 3 more
}
```

---

## MULTI-SERVICE EXAMPLE

### Strategy A: Multiple Coupons (Track per service)
```typescript
generateMultiServiceCouponsForInfluencer(1, 'katha', 20);

Result:
âœ“ katha-PITC â†’ Pitch Deck
âœ“ katha-FINA â†’ Financial
âœ“ katha-VALU â†’ Valuation
âœ“ katha-CONS â†’ Consulting
âœ“ katha-BUNDL â†’ Bundle
```

### Strategy B: Universal Coupon (Simple)
```typescript
generateUniversalCouponForInfluencer(1, 'katha', 20);

Result:
âœ“ katha â†’ ALL SERVICES
```

---

## COUPON STRUCTURE

```typescript
interface Coupon {
  code: 'katha-PITCH'
  influencerId: '1'              // â† Links to influencer ID
  applicableServices: [          // â† Which services apply
    'pitch-deck-standard',
    'pitch-deck-premium'
  ]
  discountValue: 20              // % discount
  currentUses: 5
  usedByEmails: ['a@test.com']  // Fraud prevention
  usedByPhones: ['9876543210']  // Fraud prevention
}
```

---

## CHECKOUT FLOW

```
1. Customer enters email, phone, coupon code

2. validateCouponUsage(code, email, phone)
   âœ“ Check if coupon active
   âœ“ Check usage limit
   âœ“ Check expiry
   âœ“ Check email not duplicate
   âœ“ Check phone not duplicate
   âœ“ Check not self-referral (fraud)

3. Get coupon.influencerId â†’ Find influencer

4. Count influencer's referrals
   referrals = getCouponsForInfluencer(influencerId).length

5. calculateCommissionForOrder(orderAmount, referrals)
   â†’ Returns commission based on tier

6. Process payment & record commission

7. recordCouponUsage(code, email, phone)
   â†’ Track who used it (prevent duplicate use)
```

---

## ADMIN QUICK TASKS

### Create Unrestricted Influencer
```typescript
addInfluencer({
  id: 4,
  name: "Senior Influencer",
  code: "SENIOR"
});
// âœ“ Can promote ALL services
```

### Create Restricted Influencer
```typescript
addInfluencer({ id: 5, name: "Finance Expert", ... });

INFLUENCER_SERVICE_MAPPINGS.push({
  influencerId: 5,
  allowedServiceIds: ['financial-model', 'valuation-report'],
  hasServiceRestrictions: true
});
// âœ“ Can only promote 2 services
```

### Check Promotion Rights
```typescript
canInfluencerPromoteService(5, 'pitch-deck-premium')
// false (not allowed)

canInfluencerPromoteService(5, 'financial-model')
// true (allowed)
```

### See Service Breakdown
```typescript
getInfluencerServiceBreakdown(1)
// {
//   { service: Pitch, totalUses: 15, couponCodes: ['katha-PITCH'] },
//   { service: Financial, totalUses: 8, couponCodes: ['katha-FIN'] },
//   ...
// }
```

---

## INTEGRATION CHECKLIST

- [ ] Import commissioner functions in Checkout
- [ ] Calculate commission after payment
- [ ] Add InfluencerCommissionDashboard to influencer page
- [ ] Add TierChartComponent to marketing page
- [ ] Add InfluencerServiceManager to admin
- [ ] Test commission calculation
- [ ] Verify ID tracking works
- [ ] Verify multi-coupon creation
- [ ] Check real-time sync updates
- [ ] Test admin restrictions

---

## STATS BY TIER (Per â‚¹1,00,000 order)

| Tier | Earnings |
|------|----------|
| **Starter** (0-4 refs) | â‚¹10,000 |
| **Rising Star** (5-9) | â‚¹17,000 |
| **Gold** (10-14) | â‚¹25,000 |
| **Platinum** (15-24) | â‚¹33,000 |
| **Diamond** (25+) | â‚¹42,000 |

---

## MOTIVATION MESSAGE

**Tell influencers:**
> "Bring 10 customers and jump from 10% to 25% commission!
> That's â‚¹15,000 more per â‚¹1,00,000 order!"

---

## PAYMENT PAYOUT (Example)

```
Diamond Tier Influencer (25+ referrals)

Month 1:
  â€¢ 5 orders Ã— â‚¹1,00,000 avg
  â€¢ 42% commission per order
  â€¢ 5 Ã— â‚¹42,000 = â‚¹2,10,000

Month 2:
  â€¢ 8 orders Ã— â‚¹1,20,000 avg
  â€¢ 42% commission per order
  â€¢ 8 Ã— â‚¹50,400 = â‚¹4,03,200

Total: â‚¹6,13,200/month for Diamond tier!
```

---

## QUICK REFERENCE: FUNCTION NAMES

```
Commission Functions:
  calculateCommissionForOrder(amount, referrals)
  calculateTotalCommission(orders[], referrals)
  getCommissionTier(referrals)
  projectedEarnings(avgOrder, currentReferrals)

Service Functions:
  getServicesForInfluencer(influencerId)
  canInfluencerPromoteService(influencerId, serviceId)
  generateMultiServiceCouponsForInfluencer(id, code, discount)
  generateUniversalCouponForInfluencer(id, code, discount)
  getInfluencerServiceBreakdown(influencerId)
  getInfluencersForService(serviceId)

Coupon Functions:
  getCouponsForInfluencer(influencerId)
  getCouponsForInfluencerAndService(influencerId, serviceId)
```

---

## EXAMPLE DASHBOARD DATA

```
Influencer: katha (ID: 1)
â”œâ”€ Total Referrals: 12
â”œâ”€ Current Tier: Gold (20% + 5%)
â”œâ”€ Total Earned: â‚¹93,750
â”œâ”€ Average Order: â‚¹31,250
â”‚
â”œâ”€ Services:
â”‚  â”œâ”€ Pitch Deck: 7 referrals, â‚¹43,750
â”‚  â”œâ”€ Financial: 3 referrals, â‚¹28,125
â”‚  â””â”€ Valuation: 2 referrals, â‚¹21,875
â”‚
â””â”€ Next Goal:
   â””â”€ Need 3 more â†’ Platinum (25% + 8%)
```

---

## FRAUD PREVENTION (6 Checks)

```
âœ“ Coupon active?
âœ“ Usage limit remaining?
âœ“ Not expired?
âœ“ Email hasn't used before?
âœ“ Phone hasn't used before?
âœ“ Not influencer using own code?

All pass â†’ Commission awarded
Any fail â†’ Blocked with reason
```

---

## REMEMBER

âœ… Each influencer has UNIQUE ID (1, 2, 3...)
âœ… Each influencer can create UNLIMITED coupons
âœ… Each coupon can target SPECIFIC services or ALL
âœ… Commission based on ORDER AMOUNT + REFERRAL VOLUME
âœ… Higher volume = Higher commission rate
âœ… Customers always get 20% discount (fixed)
âœ… Fraud prevention tracks by email + phone
âœ… Real-time sync updates dashboards instantly

---

**You're all set!** ðŸš€

