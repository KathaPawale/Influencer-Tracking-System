# INFLUENCER ID & MULTI-SERVICE PROMOTION GUIDE

## ✅ ANSWER TO YOUR QUESTIONS

### Question 1: Does each influencer have a unique ID?
**ANSWER: YES! Each influencer has a unique numeric ID**

```typescript
interface Influencer {
  id: number;           // ← UNIQUE ID (1, 2, 3, 4, ...)
  name: string;
  code: string;         // Referral code
  email: string;
  phone: string;
  ...
}

// Current Influencers:
1 → Katha Bhavsar (code: KATHA)
2 → Shark Tank Fan Page (code: SHARK20)
3 → Startup Guru (code: DEAL10)
```

### Question 2: Can one influencer promote only ONE service or MULTIPLE services?
**ANSWER: MULTIPLE SERVICES! One influencer can promote many different services**

```
Architecture:

1 Influencer (ID: 1)
    ↓
    ├── Coupon 1: "KATHA-PITCH" → Pitch Deck (20% off)
    ├── Coupon 2: "KATHA-FIN" → Financial Model (20% off)
    ├── Coupon 3: "KATHA-VAL" → Valuation Report (20% off)
    └── Coupon 4: "KATHA-ALL" → ALL SERVICES (20% off)

So: 1 influencer can create MULTIPLE coupons for DIFFERENT services!
```

---

## 📊 HOW IT WORKS

### The Relationship

```
┌─────────────────────────────────────────────────────────┐
│ INFLUENCER (ID = 1: Katha Bhavsar)                    │
│                                                          │
│  Has created:                                            │
│  • Coupon: KATHA (applies to ALL services)            │
│  • Coupon: KATHA-PITCH (applies to Pitch Deck only)   │
│  • Coupon: KATHA-FIN (applies to Financial Model)     │
│                                                          │
└─────────────────────────────────────────────────────────┘
                           ↓
        ┌──────────────────┬──────────────┐
        ↓                  ↓              ↓
    ┌────────┐        ┌──────────┐   ┌─────────┐
    │Service │        │Service   │   │Service  │
    │Pitch   │        │Financial │   │Valuation│
    │Deck    │        │Model     │   │Report   │
    │$49,999 │        │$39,999   │   │$29,999  │
    └────────┘        └──────────┘   └─────────┘
```

---

## 🎯 TWO STRATEGIES

### Strategy 1: Multiple Coupons (One Per Service)
**Best for: Tracking which service is most popular**

```typescript
// Influencer creates separate coupon for each service

Influencer ID: 1 (katha)
├── KATHA-PITCH (Pitch Deck) → 20% off
├── KATHA-FIN (Financial) → 20% off
├── KATHA-VAL (Valuation) → 20% off
└── KATHA-CON (Consulting) → 20% off

Benefits:
✓ Know exactly which service was used
✓ Track sales by service
✓ Different discount per service if needed
✓ Analytics: see which service is driving most referrals
```

### Strategy 2: Universal Coupon (All Services)
**Best for: Simplicity, brand awareness**

```typescript
// Influencer creates ONE coupon for ALL services

Influencer ID: 1 (katha)
└── KATHA (ALL SERVICES) → 20% off everywhere

Benefits:
✓ Easier to remember
✓ Simple marketing
✓ Customer can use for any service
✓ Strong brand association
```

---

## 💡 PRACTICAL EXAMPLES

### Example 1: How Influencer ID is Used

```typescript
// When creating a coupon, influencer's ID is stored
const coupon = {
  id: 'coupon-1-pitch',
  code: 'KATHA-PITCH',
  influencerId: '1',  // ← References the influencer's unique ID
  description: "katha's pitch deck coupon",
  applicableServices: ['pitch-deck-standard', 'pitch-deck-premium'],
  discountValue: 20,
  isActive: true,
};

// Later, we can find all coupons by influencer ID
getCouponsForInfluencer(1) // Returns all coupons created by ID 1
// Output: [KATHA-PITCH, KATHA-FIN, KATHA-VAL, ...]
```

### Example 2: When Customer Uses Coupon

```
Customer sees coupon: "KATHA-PITCH"
        ↓
   Code is applied to order
        ↓
   System finds: influencerId = 1
        ↓
   katha (ID: 1) gets credited with:
   • Commission: ₹X based on order amount & volume tier
   • Referral count: +1
        ↓
   Dashboard shows katha's earnings by service:
   • From Pitch Deck: ₹50,000
   • From Financial: ₹30,000
   • From Valuation: ₹20,000
   • Total: ₹100,000
```

### Example 3: Influencer with Service Restrictions

```typescript
// New influencer: "Finance Expert" (ID: 5)
// They only want to promote financial services

const mapping = {
  influencerId: 5,
  influencerName: 'Finance Expert',
  allowedServiceIds: [
    'financial-model',
    'valuation-report',
    'consulting-session'
  ],
  hasServiceRestrictions: true,  // ← NOT allowed to promote pitch decks
};

// Finance Expert can create coupons for:
canInfluencerPromoteService(5, 'financial-model')    // ✅ YES
canInfluencerPromoteService(5, 'pitch-deck-premium') // ❌ NO
```

---

## 🔧 CODE: HOW TO USE INFLUENCER IDs

### Getting Influencer by ID
```typescript
import { getInfluencerById, getAllInfluencers } from '@/lib/influencerStore';

// Get single influencer by ID
const influencer = getInfluencerById(1);
console.log(influencer.name); // "Katha Bhavsar"

// Get all influencers
const all = getAllInfluencers();
all.forEach(inf => console.log(`${inf.id}: ${inf.name}`));
```

### Getting Coupons by Influencer ID
```typescript
import { getCouponsForInfluencer } from '@/lib/influencerServiceRelationship';

// Get all coupons created by influencer ID 1
const coupons = getCouponsForInfluencer(1);
console.log(coupons);
// Output:
// [
//   { code: 'KATHA', influencerId: '1', ... },
//   { code: 'KATHA-PITCH', influencerId: '1', ... },
//   { code: 'KATHA-FIN', influencerId: '1', ... }
// ]
```

### Checking Service Promotion Rights
```typescript
import { canInfluencerPromoteService } from '@/lib/influencerServiceRelationship';

// Can influencer ID 2 promote pitch decks?
const canPromote = canInfluencerPromoteService(2, 'pitch-deck-premium');
console.log(canPromote); // true or false depending on restrictions
```

### Creating Multiple Service Coupons
```typescript
import { generateMultiServiceCouponsForInfluencer } from '@/lib/influencerServiceRelationship';

// Create one coupon per service for influencer ID 1
const coupons = generateMultiServiceCouponsForInfluencer(
  1,           // Influencer ID
  'KATHA',   // Base code
  20           // 20% discount
);

// Output: 5 coupons (one for each service)
// - KATHA-PITC (Pitch Deck)
// - KATHA-FINA (Financial)
// - KATHA-VALU (Valuation)
// - KATHA-CONS (Consulting)
// - KATHA-BUNDL (Bundle)
```

### Creating Universal Coupon (All Services)
```typescript
import { generateUniversalCouponForInfluencer } from '@/lib/influencerServiceRelationship';

// Create one coupon that works for ALL services
const coupon = generateUniversalCouponForInfluencer(
  1,           // Influencer ID
  'KATHA',   // Code
  20           // 20% discount
);

// This coupon can be used on ANY service!
```

---

## 📈 TRACKING & ANALYTICS

### View What Services an Influencer Promotes

```typescript
import { getServicesForInfluencer } from '@/lib/influencerServiceRelationship';

// Get all services influencer ID 1 can promote
const services = getServicesForInfluencer(1);
console.log(services);
// [
//   { id: 'pitch-deck-standard', name: 'Pitch Deck Creation', ... },
//   { id: 'pitch-deck-premium', name: 'Premium Pitch Deck', ... },
//   { id: 'financial-model', name: 'Financial Model', ... },
//   ...
// ]
```

### View Service Breakdown for Influencer

```typescript
import { getInfluencerServiceBreakdown } from '@/lib/influencerServiceRelationship';

// See how much each service generated for influencer ID 1
const breakdown = getInfluencerServiceBreakdown(1);
// [
//   { service: { name: 'Pitch Deck', ... }, totalUses: 15, couponCodes: ['KATHA-PITCH'] },
//   { service: { name: 'Financial Model', ... }, totalUses: 8, couponCodes: ['KATHA-FIN'] },
//   ...
// ]
```

---

## 🎨 UI: HOW TO DISPLAY IN INTERFACE

### Admin: Create Influencer with Service Restrictions

```tsx
<form onSubmit={handleCreateInfluencer}>
  <input placeholder="Influencer ID" type="number" />
  <input placeholder="Name" type="text" />
  <input placeholder="Email" type="email" />
  
  <label>Can promote which services?</label>
  <select multiple>
    <option value="">All Services (No restrictions)</option>
    <option value="pitch-deck-standard">Pitch Deck</option>
    <option value="financial-model">Financial Model</option>
    <option value="valuation-report">Valuation Report</option>
    <option value="consulting-session">Consulting</option>
  </select>
  
  <button type="submit">Create Influencer</button>
</form>
```

### Influencer Dashboard: Show Their Services

```tsx
// Show influencer ID 1 what services they can promote

<h2>Your Promotable Services</h2>
{getServicesForInfluencer(1).map(service => (
  <div key={service.id}>
    <h3>{service.name}</h3>
    <p>Price: ₹{service.price}</p>
    <button onClick={() => createCouponForService(1, service.id)}>
      Create Coupon for {service.name}
    </button>
  </div>
))}
```

### Admin Analytics: Which Influencers Promote Which Services

```tsx
// Show for each service who's promoting it

{services.map(service => (
  <div key={service.id}>
    <h3>{service.name}</h3>
    <p>Promoted by:</p>
    <ul>
      {getInfluencersForService(service.id).map(inf => (
        <li key={inf.id}>{inf.name} (ID: {inf.id})</li>
      ))}
    </ul>
  </div>
))}
```

---

## 📋 DATA MODEL

### Complete Influencer Data with ID

```typescript
const influencer = {
  id: 1,                          // ← UNIQUE IDENTIFIER
  name: 'Katha Bhavsar',
  code: 'KATHA',                // Their main referral code
  email: 'katha@influencer.com',
  phone: '9876543210',
  commissionRate: 25,             // 25% commission
  sales: 15,                      // 15 successful referrals
  revenue: 1249985,              // Total earned
  joined: '2024-01-01',
  bankDetails: {
    accountName: 'Katha Bhavsar',
    accountNumber: '1234567890123456',
    ifscCode: 'SBIN0001234',
    bankName: 'State Bank of India',
  }
};

// This influencer can have many coupons:
// [
//   { id: 'c1, code: 'KATHA', influencerId: '1', ... },
//   { id: 'c2', code: 'KATHA-PITCH', influencerId: '1', ... },
//   { id: 'c3', code: 'KATHA-FIN', influencerId: '1', ... },
// ]
```

---

## ✅ IMPLEMENTATION CHECKLIST

- [x] Influencers have unique IDs (already exists in influencerStore.ts)
- [x] Coupons reference influencer by ID via `influencerId` field
- [x] Created `influencerServiceRelationship.ts` for multi-service support
- [x] Functions to check service promotion rights
- [x] Functions to generate multiple coupons per service
- [x] Analytics to track service breakdown per influencer
- [ ] (Optional) Add UI to restrict influencer to specific services
- [ ] (Optional) Add UI to create multi-service coupons

---

## 🚀 QUICK START

### To add new influencer:
```typescript
import { addInfluencer } from '@/lib/influencerStore';

addInfluencer({
  id: 4,
  name: 'Finance Expert',
  code: 'FINANCE20',
  email: 'expert@finance.com',
  // ... rest of fields
});
```

### To let them create coupons:
```typescript
import { generateMultiServiceCouponsForInfluencer } from '@/lib/influencerServiceRelationship';

// They want separate coupons for each service
const coupons = generateMultiServiceCouponsForInfluencer(4, 'FINANCE20', 20);
coupons.forEach(c => addCoupon(c));
```

### To check their promotion rights:
```typescript
import { canInfluencerPromoteService } from '@/lib/influencerServiceRelationship';

if (canInfluencerPromoteService(4, 'pitch-deck-premium')) {
  // Show option to create pitch deck coupon
}
```

---

## 📞 SUPPORT

**If an influencer asks:**
- "Can I promote ALL services?" → Answer: Yes (or check if restricted)
- "Can I have multiple coupon codes?" → Answer: Yes, unlimited!
- "Which services should I promote?" → Answer: Check mapping in database
- "How much do I earn per service?" → Answer: Check `getInfluencerServiceBreakdown()`

---
