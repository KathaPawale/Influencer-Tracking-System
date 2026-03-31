# Fraud Prevention Implementation Guide

## 🔒 How to Use Fraud Prevention Functions

---

## 📋 Quick Reference

### New Functions Added

```typescript
// 1. Validate before applying coupon
validateCouponUsage(code, email, phone, influencerId)

// 2. Record usage after successful application
recordCouponUsage(couponId, email, phone)

// 3. Check if email used coupon before
hasEmailUsedCoupon(couponId, email)

// 4. Check if phone used coupon before
hasPhoneUsedCoupon(couponId, phone)

// 5. Create coupon specifically for influencer (with protections)
createInfluencerCoupon(code, discount, influencerId, maxUses)

// 6. Get all coupons for an influencer
getInfluencerCoupons(influencerId)

// 7. Get usage stats (for influencer dashboard)
getCouponUsageStats(couponId)
```

---

## 🎯 Implementation Examples

### Example 1: Checkout - Apply Coupon Safely

```typescript
// Pages/Checkout.tsx
import {
  validateCouponUsage,
  recordCouponUsage,
  calculateDiscount,
} from '@/lib/couponsStore';

export default function CheckoutPage() {
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const handleApplyCoupon = () => {
    // Get current user's influencer ID (if they're an affiliate)
    const influencerId = getCurrentUserInfluencerId();

    // Step 1: Validate coupon usage
    const validation = validateCouponUsage(
      couponCode,
      customerEmail,
      customerPhone,
      influencerId
    );

    if (!validation.valid) {
      toast.error(validation.reason);  // "Email already used this coupon"
      return;
    }

    // Step 2: Calculate discount
    const discountAmount = calculateDiscount(
      validation.coupon!,
      orderTotal
    );

    // Step 3: Record the usage
    recordCouponUsage(
      validation.coupon!.id,
      customerEmail,
      customerPhone
    );

    // Step 4: Apply discount to UI
    setDiscount(discountAmount);
    toast.success(`Discount applied: ₹${discountAmount}`);
  };

  return (
    <div>
      <input
        value={customerEmail}
        onChange={(e) => setCustomerEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        value={customerPhone}
        onChange={(e) => setCustomerPhone(e.target.value)}
        placeholder="Phone"
      />
      <input
        value={couponCode}
        onChange={(e) => setCouponCode(e.target.value)}
        placeholder="Coupon Code"
      />
      <button onClick={handleApplyCoupon}>Apply Coupon</button>
      <p>Discount: ₹{discount}</p>
    </div>
  );
}
```

---

### Example 2: Admin - Create Influencer Coupon

```typescript
// Admin/Influencers.tsx
import { createInfluencerCoupon } from '@/lib/couponsStore';

export default function InfluencersPage() {
  const [influencers] = useSyncInfluencers();

  const handleCreateReferralCode = (influencer: Influencer) => {
    // Create unique code for this influencer
    const code = `${influencer.code.toUpperCase()}20`; // e.g., "KATHA20"
    const discountPercent = 20;
    const maxReferrals = 500;

    // Creates coupon with fraud protection enabled
    const coupon = createInfluencerCoupon(
      code,
      discountPercent,
      influencer.id.toString(),
      maxReferrals
    );

    toast.success(
      `Code ${code} created! Influencer cannot use own code.`
    );
  };

  return (
    <div>
      {influencers.map((influencer) => (
        <div key={influencer.id}>
          <p>{influencer.name}</p>
          <button onClick={() => handleCreateReferralCode(influencer)}>
            Create Referral Code
          </button>
        </div>
      ))}
    </div>
  );
}
```

---

### Example 3: Influencer Dashboard - View Stats

```typescript
// Dashboard/InfluencerCouponStats.tsx
import { getInfluencerCoupons, getCouponUsageStats } from '@/lib/couponsStore';

export default function InfluencerCouponStats() {
  const influencerId = getCurrentUserInfluencerId();
  const coupons = getInfluencerCoupons(influencerId);

  return (
    <div>
      <h2>My Referral Codes</h2>
      {coupons.map((coupon) => {
        const stats = getCouponUsageStats(coupon.id);

        return (
          <div key={coupon.id} className="coupon-stats">
            <div className="code-display">
              <p className="code">{coupon.code}</p>
              <p className="description">{coupon.description}</p>
            </div>

            <div className="stats-grid">
              {/* Usage Progress */}
              <div className="stat">
                <p className="label">Total Uses</p>
                <p className="value">
                  {stats.totalUses} / {stats.maxUses}
                </p>
                <div className="progress-bar">
                  <div
                    className="progress"
                    style={{
                      width: `${stats.usagePercentage}%`,
                    }}
                  />
                </div>
              </div>

              {/* Unique Customers */}
              <div className="stat">
                <p className="label">Unique Customers</p>
                <p className="value">{stats.uniqueEmails}</p>
              </div>

              {/* Time Remaining */}
              <div className="stat">
                <p className="label">Days Until Expiry</p>
                <p className={`value ${stats.daysUntilExpiry < 30 ? 'warning' : ''}`}>
                  {stats.daysUntilExpiry ?? 'No expiry'}
                </p>
              </div>

              {/* Active Status */}
              <div className="stat">
                <p className="label">Status</p>
                <p className={`value ${stats.isActive ? 'active' : 'inactive'}`}>
                  {stats.isActive ? '🟢 Active' : '🔴 Inactive'}
                </p>
              </div>
            </div>

            {/* Share Link */}
            <div className="share-section">
              <p className="label">Share Your Link:</p>
              <input
                type="text"
                readOnly
                value={`https://pitch.com/checkout?ref=${coupon.code}&influencer=${influencerId}`}
              />
              <button
                onClick={() =>
                  navigator.clipboard.writeText(
                    `https://pitch.com/checkout?ref=${coupon.code}&influencer=${influencerId}`
                  )
                }
              >
                Copy Link
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

---

### Example 4: Detect Self-Referral Fraud

```typescript
// Admin/FraudDetection.tsx
import {
  validateCouponUsage,
  getInfluencerCoupons,
  getCouponById,
} from '@/lib/couponsStore';

export function checkForFraud(
  couponCode: string,
  customerEmail: string,
  customerPhone: string,
  customerId: string,
  influencerId: string
) {
  // Validate
  const validation = validateCouponUsage(
    couponCode,
    customerEmail,
    customerPhone,
    influencerId
  );

  if (!validation.valid) {
    // Normal rejection
    return {
      isFraud: false,
      reason: validation.reason,
      flagForReview: false,
    };
  }

  const coupon = validation.coupon;

  // Check 1: Self-referral attempt (influencer using own code)
  if (coupon?.influencerId && coupon.influencerId === influencerId) {
    return {
      isFraud: true,
      reason: 'Self-referral attempt detected',
      flagForReview: true,
      details: {
        influencerId,
        couponCode,
        customerEmail,
      },
    };
  }

  // Check 2: Multiple accounts from same IP
  // (Would require IP tracking)

  // Check 3: Duplicate emails across codes
  const allInfluencerCoupons = getInfluencerCoupons(influencerId);
  const usedInMultipleCodes = allInfluencerCoupons.filter((c) =>
    c.usedByEmails?.includes(customerEmail)
  );

  if (usedInMultipleCodes.length > 1) {
    return {
      isFraud: false,
      reason: 'Same email used multiple codes (normal for campaign switching)',
      flagForReview: false,
      details: {
        codesUsed: usedInMultipleCodes.map((c) => c.code),
      },
    };
  }

  return {
    isFraud: false,
    reason: 'Valid transaction',
    flagForReview: false,
  };
}
```

---

## 🛡️ Fraud Prevention Scenarios

### Scenario 1: Legitimate Use ✅
```
Influencer: katha (ID: 123)
Code: KATHA20 (prohibit_self_use: true, influencer_id: 123)

Customer: Raj Kumar
Email: raj@gmail.com
Phone: 9876543210
Influencer ID: null (not an influencer)

Validation:
1. Code exists? ✓
2. Active? ✓
3. Not expired? ✓
4. Email used before? ✗ No
5. Phone used before? ✗ No
6. Self-referral? ✗ No (Raj is not katha)

Result: ✅ APPROVED
Discount: Applied
Commission: katha gets 20%
```

---

### Scenario 2: Self-Referral Fraud ❌
```
Influencer: katha (ID: 123)
Code: KATHA20 (prohibit_self_use: true, influencer_id: 123)

Fraud Attempt: katha creates account "customer@gmail.com"
Email: customer@gmail.com
Phone: 9876543211
Influencer ID: 123  ← Same as code creator!

Validation:
1. Code exists? ✓
2. Active? ✓
3. Not expired? ✓
4. Email used before? ✗ No
5. Phone used before? ✗ No
6. Self-referral? ✓ YES! (katha.id === code.influencer_id)

Result: ❌ BLOCKED
Error: "Influencers cannot use their own referral code"
Discount: NOT applied
Commission: NOT paid
Admin Alert: Fraud attempt logged
```

---

### Scenario 3: Same Email Multiple Times ❌
```
Influencer: katha (ID: 123)
Code: KATHA20

First Use:
Email: customer@gmail.com
Phone: 9876543210
Result: ✅ APPROVED
usedByEmails: ["customer@gmail.com"]

Second Use (Same Email):
Email: customer@gmail.com  ← Same!
Phone: 9999999999
Result: ❌ BLOCKED
Error: "This email has already used this coupon"
```

---

### Scenario 4: Multiple Influencer Codes (Normal) ✅
```
Influencer: katha (ID: 123)

Code 1: KATHA20 (20% discount)
- Used by: 50 customers
- usedByEmails: [email1, email2, ...]

Code 2: KATHA_YOUTUBE (25% discount)
- Used by: 30 customers (different audience)
- usedByEmails: [emailA, emailB, ...]

Note: Same influencer can have multiple codes
Result: ✅ Perfectly fine
Tracking: Can see which channel is more effective
```

---

## 📊 Data Structure

### How Email/Phone Tracking Looks

```typescript
const coupon = {
  id: "coupon-123",
  code: "KATHA20",
  influencerId: "123",
  prohibitInfluencerUse: true,
  maxUses: 500,
  currentUses: 45,
  
  // Fraud Prevention Tracking
  usedByEmails: [
    "customer1@gmail.com",
    "customer2@yahoo.com",
    "customer3@outlook.com",
    // ... 45 unique emails total
  ],
  
  usedByPhones: [
    "9876543210",
    "9876543211",
    "9876543212",
    // ... 45 unique phones total
  ]
};
```

---

## ✅ Best Practices

### For Checkout Page
1. ✅ Always validate coupon before applying
2. ✅ Get customer email AND phone (for dual tracking)
3. ✅ Create referral link with `ref=CODE&influencer=ID`
4. ✅ Record usage AFTER payment confirmation
5. ✅ Log fraud attempts for admin review

### For Admin
1. ✅ Create influencer-specific codes (not generic)
2. ✅ Set `prohibitInfluencerUse: true` for referrals
3. ✅ Monitor high usage rates
4. ✅ Review flagged fraud attempts
5. ✅ Verify commission payouts

### For Influencers
1. ✅ Share unique link with `influencer=ID`
2. ✅ View stats in dashboard
3. ✅ Don't create fake accounts
4. ✅ Track which channels work best
5. ✅ Report suspicious activity

---

## 🔄 Flow Diagram

```
Customer enters coupon code at checkout
         ↓
validateCouponUsage(code, email, phone, influencerId)
         ↓
Check 1-6 (Active, Not Expired, Email?, Phone?, Self-referral?)
         ↓
Valid? (Yes/No)
    ├─ YES → Calculate discount → recordCouponUsage()
    │          → Apply discount → Success ✅
    │
    └─ NO → Show error message → Suggest other codes
           (Different error for each fraud type)
```

---

## 🧪 Testing Checklist

- [ ] Valid coupon applied successfully
- [ ] Duplicate email rejected correctly
- [ ] Duplicate phone rejected correctly
- [ ] Self-referral blocked (influencer can't use own code)
- [ ] Usage count increments properly
- [ ] Email/Phone list populates correctly
- [ ] Expired coupons rejected
- [ ] Inactive coupons rejected
- [ ] Admin can create influencer codes
- [ ] Influencer can view stats
- [ ] Multiple influencer codes work independently

---

## 🚀 Summary

| Issue | Solution | Status |
|-------|----------|--------|
| One coupon = how many uses? | `maxUses` field | ✅ |
| Multiple codes per influencer? | `influencerId` field | ✅ |
| Prevent self-referral? | `prohibitInfluencerUse` + validation | ✅ |
| Prevent duplicate usage? | `usedByEmails[] usedByPhones[]` | ✅ |
| Track influencer performance? | `getCouponUsageStats()` | ✅ |
| Flag fraud attempts? | Validation logs | ✅ |

---

**Status**: ✅ Ready for Implementation
**Last Updated**: February 12, 2026
