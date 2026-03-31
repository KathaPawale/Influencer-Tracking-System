# Coupon & Influencer Referral System - Detailed Explanation

## 📊 Understanding Coupon Usage

### Current System
```typescript
interface Coupon {
  code: string;           // e.g., "LAUNCH30"
  maxUses: number;        // e.g., 100 (max times any user can use this code)
  currentUses: number;    // e.g., 45 (already used 45 times)
}
```

### What "Usage" Means

**One Coupon Code (e.g., "LAUNCH30"):**
- `maxUses: 100` = **100 different people can use this code**
- `currentUses: 45` = **45 people have already used it**
- Remaining uses: `100 - 45 = 55` people can still use it

**Example:**
- Admin creates coupon "LAUNCH30" with `maxUses: 100`
- User 1 uses it → currentUses becomes 1
- User 2 uses it → currentUses becomes 2
- User 3 uses it → currentUses becomes 3
- ... after 100 users → currentUses = 100 (FULL - can't be used anymore)

---

## 🎯 Can One Influencer Have Multiple Coupon Codes?

### ✅ YES - Recommended Architecture

```typescript
// Each influencer has their own unique referral code
const influencerCoupons = {
  'katha-bhavsar': {      // Influencer name/ID
    code: 'KATHA20',      // Their personal code
    commission: 20,         // 20% commission
    maxUses: 500,           // Can be used by 500 customers
    currentUses: 123,       // Already used 123 times
  },
  'sharma-influencer': {
    code: 'SHARMA15',       // Different code
    commission: 15,
    maxUses: 300,
    currentUses: 45,
  },
  'tech-guru': {
    code: 'TECHGURU25',      // Another code
    commission: 25,
    maxUses: 1000,
    currentUses: 567,
  }
};
```

### Why Multiple Codes?
- ✅ Track which influencer brought each customer
- ✅ Calculate commissions per influencer
- ✅ Different commission rates per influencer
- ✅ Season/campaign specific codes
- ✅ Platform-specific codes (Instagram, YouTube, etc.)

---

## ⚠️ FRAUD PREVENTION - The Self-Referral Problem

### The Issue You Identified ❌

```
Scenario: Influencer "katha" has code "katha20" (20% discount)

FRAUD:
1. katha creates account with email "customer@gmail.com"
2. Uses code "katha20" → Gets 20% discount ✗
3. katha receives 20% commission for their own sale ✗
4. Profit: Both customer discount + influencer commission = Fraud!

Result: Platform loses money!
```

---

## 🔒 Solutions Implemented

### Solution 1: Prevent Self-Use (CURRENT)

```typescript
// Enhanced Coupon Interface
export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxUses: number;
  currentUses: number;
  
  // NEW FIELDS FOR FRAUD PREVENTION
  influencerId?: string;        // Which influencer owns this code
  prohibitInfluencerUse?: boolean; // Prevent influencer from using own code
  usedByEmails?: string[];      // Track which emails used this code
  usedByPhones?: string[];      // Track which phones used this code
  
  minOrderValue?: number;
  expiryDate?: string;
  isActive: boolean;
  createdAt?: string;
}
```

### Solution 2: Referral Link + Usage Tracking

```typescript
// When influencer shares link:
// https://pitch-powerhouse.com/checkout?ref=katha20&influencer_id=123

// Before applying coupon, check:
export const validateCouponUsage = (
  coupon: Coupon,
  customerEmail: string,
  customerPhone: string,
  influencerId?: string
): ValidationResult => {
  
  // Check 1: Prevent influencer from using own code
  if (influencerId && coupon.influencerId === influencerId) {
    if (coupon.prohibitInfluencerUse) {
      return { valid: false, reason: "Influencers cannot use their own code" };
    }
  }
  
  // Check 2: Prevent duplicate email usage
  if (coupon.usedByEmails?.includes(customerEmail)) {
    return { valid: false, reason: "Email already used this coupon" };
  }
  
  // Check 3: Prevent duplicate phone usage
  if (coupon.usedByPhones?.includes(customerPhone)) {
    return { valid: false, reason: "Phone already used this coupon" };
  }
  
  // Check 4: Check remaining uses
  if (coupon.currentUses >= coupon.maxUses) {
    return { valid: false, reason: "Coupon usage limit reached" };
  }
  
  // Check 5: Check if active
  if (!coupon.isActive) {
    return { valid: false, reason: "Coupon is inactive" };
  }
  
  // Check 6: Check expiry
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    return { valid: false, reason: "Coupon expired" };
  }
  
  return { valid: true };
};
```

### Solution 3: Smart Commission Calculation

```typescript
// Don't pay commission for self-referrals
export const calculateInfluencerCommission = (
  couponCode: string,
  orderAmount: number,
  customerInfluencerId: string,
  couponInfluencerId: string
): CommissionResult => {
  
  if (customerInfluencerId === couponInfluencerId) {
    // Same person - no commission (fraud prevention)
    return {
      commission: 0,
      reason: "No commission for self-referral",
      flagged: true
    };
  }
  
  // Normal commission calculation
  const commission = (orderAmount * commissionRate) / 100;
  return { commission, reason: "Valid referral" };
};
```

---

## 🏗️ Complete System Architecture

### Recommended Database Schema

```sql
-- Influencers Table
CREATE TABLE influencers (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  tier VARCHAR(50),
  created_at TIMESTAMP
);

-- Referral Codes Table (One influencer → Multiple codes)
CREATE TABLE referral_codes (
  id UUID PRIMARY KEY,
  influencer_id UUID REFERENCES influencers(id),
  code VARCHAR(50) UNIQUE,        -- e.g., "katha20"
  commission_rate DECIMAL(5,2),   -- e.g., 20
  max_uses INTEGER DEFAULT 500,
  current_uses INTEGER DEFAULT 0,
  prohibit_self_use BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP,
  expires_at TIMESTAMP
);

-- Usage Tracking (For fraud prevention)
CREATE TABLE coupon_usage (
  id UUID PRIMARY KEY,
  coupon_id UUID REFERENCES referral_codes(id),
  customer_email VARCHAR(255),
  customer_phone VARCHAR(20),
  order_id UUID,
  discount_amount DECIMAL(10,2),
  created_at TIMESTAMP,
  UNIQUE(coupon_id, customer_email)  -- Prevent duplicate email
);

-- Commission Tracking
CREATE TABLE influencer_commissions (
  id UUID PRIMARY KEY,
  influencer_id UUID REFERENCES influencers(id),
  order_id UUID,
  coupon_code VARCHAR(50),
  commission_amount DECIMAL(10,2),
  order_amount DECIMAL(10,2),
  is_self_referral BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP
);
```

---

## 📋 Implementation Checklist

### Phase 1: Current System (Completed)
- [x] Basic coupon CRUD
- [x] localStorage persistence
- [x] Real-time sync

### Phase 2: Fraud Prevention (Recommended)
- [ ] Add `influencerId` to coupons
- [ ] Add `usedByEmails` array
- [ ] Add `usedByPhones` array
- [ ] Implement `validateCouponUsage()`
- [ ] Implement duplicate prevention
- [ ] Add self-referral checks

### Phase 3: Commission Tracking
- [ ] Create commission ledger
- [ ] Flag self-referrals
- [ ] Prevent commission payment for fraud
- [ ] Admin reports on suspicious activity

### Phase 4: Backend Integration
- [ ] Move to Supabase database
- [ ] Add server-side validation
- [ ] Implement email verification
- [ ] Add phone verification (OTP)

---

## 🔍 Real-World Examples

### Example 1: Honest Influencer
```
Influencer: Katha Bhavsar
Code: KATHA20
Commission: 20%

Customer: Raj Kumar
- Visits referral link: https://pitch.com?ref=KATHA20
- Uses code "KATHA20" → Gets 20% discount
- Buys service for ₹100,000
- Discount: ₹20,000

Influencer Katha:
- Commission: ₹20,000 (20% of ₹100,000)
- Both earn: ✅ Legitimate ✅
```

### Example 2: Attempted Fraud (Self-Referral)
```
Influencer: Katha Bhavsar
Code: KATHA20
Commission: 20%

Katha (Fraudster):
- Creates fake account: "customer@gmail.com"
- Uses code "katha20" (his own code)
- Buys service for ₹100,000

Security Check:
1. Email validation: customer@gmail.com ≠ katha@gmail.com ✓ (Different)
2. Phone check: Used before? ✗ No
3. IP address check: Same IP as influencer? ⚠️ Flag for review
4. Self-referral check: Does influencer_id match? ✗ NO - Different account

Result:
- Discount applied: ✓
- Commission paid: ✗ NO COMMISSION
- Order flagged: ⚠️ SUSPICIOUS
- Admin review: Manual approval required
```

### Example 3: Multiple Legitimate Codes (One Influencer)
```
Influencer: Katha Bhavsar (ID: 123)

Code 1: katha20 (General referral)
- Max Uses: 500
- Current Uses: 250
- Commission Rate: 20%

Code 2: katha_YOUTUBE (YouTube-specific)
- Max Uses: 300
- Current Uses: 180
- Commission Rate: 20%

Code 3: katha_SPECIAL (Limited time Oct 2025)
- Max Uses: 100
- Current Uses: 95
- Commission Rate: 25% (Higher)
- Expires: 2025-10-31

Result: katha has 3 different codes, can track:
- Which channel works best (YouTube vs general)
- Seasonal campaigns
- Different promotion rates
```

---

## ✅ Best Practices

### For Admin
✅ Create unique codes per influencer
✅ Set reasonable max uses (not unlimited)
✅ Monitor usage patterns
✅ Flag suspicious activity
✅ Verify emails/phones

### For Influencers
✅ Share links with real followers only
✅ Don't create fake accounts
✅ Track your code performance
✅ Use different codes for different channels

### For Customers
✅ Use codes shared by trusted influencers
✅ One code per account per purchase
✅ Report suspicious offers

---

## 💾 Current vs. Proposed

### Current (Simple)
```typescript
interface Coupon {
  code: string;
  maxUses: number;      // Total times code can be used
  currentUses: number;  // Times already used
}
```
**Limitation**: No fraud prevention

### Proposed (Secure)
```typescript
interface Coupon {
  code: string;
  maxUses: number;
  currentUses: number;
  influencerId?: string;              // Which influencer = "no commission"
  usedByEmails?: string[];            // "same email = duplicate"
  prohibitInfluencerUse?: boolean;    // "prevent self-referral"
}
```
**Benefit**: Full fraud prevention

---

## 🎯 Summary Answers

### Q1: "One coupon code has how many usage?"
**A**: One code can be used by up to `maxUses` different people. E.g., "LAUNCH30" with `maxUses: 100` means 100 different customers can use it.

### Q2: "Can one influencer have multiple coupon codes?"
**A**: ✅ YES - Recommended! Each influencer can have multiple codes for different campaigns, channels, or promotion tiers.

### Q3: "What if an influencer uses their own code?"
**A**: ⚠️ FRAUD RISK! Solutions:
1. Set `prohibitInfluencerUse: true` → Prevent them from using it
2. Track email/phone → Detect duplicate usage
3. Check influencer_id → No commission for self-referrals
4. Flag for admin review → Manual approval

---

## 🚀 Next Steps

1. **Immediate**: Add fraud prevention fields to Coupon interface
2. **Soon**: Implement `validateCouponUsage()` function
3. **Later**: Connect to Supabase for backend validation
4. **Future**: Add email/phone verification for customers

---

**Status**: ✅ System Design Complete | 🔄 Implementation Ready
