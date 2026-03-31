# 🚀 QUICK REFERENCE: COMMISSION UPDATE CHECKLIST

## When Customer Pays - What Gets Updated?

### ✅ AUTOMATIC UPDATES (Happen by Default)

| Item | File | Updated | Where |
|------|------|---------|-------|
| **Order Record** | ordersStore.ts | ✅ Immediately | localStorage |
| **Sales Count** | influencerStore.ts | ✅ Immediately | influencer.sales |
| **Revenue Amount** | influencerStore.ts | ✅ Immediately | influencer.revenue |
| **Tier Level** | influencerStore.ts | ✅ Immediately | influencer.tier |
| **Dashboard** | InfluencerCommissionDashboard.tsx | ✅ Auto-refresh | React UI |
| **Admin Orders** | admin/Orders.tsx | ✅ Auto-refresh | React UI |

---

## 📝 FILES TO CHECK/UPDATE

### 1. **Checkout.tsx** (Payment Processing)
```
Location: src/pages/Checkout.tsx
Lines: 100-160
What: Processes payment, creates order, updates influencer, calculates commission
Status: ✅ WORKING
```

### 2. **commissionCalculator.ts** (Commission Math)
```
Location: src/lib/commissionCalculator.ts
Lines: 1-376
What: Calculates commission based on tier and order amount
Status: ✅ WORKING
```

### 3. **influencerStore.ts** (Influencer Data)
```
Location: src/lib/influencerStore.ts
Lines: 1-269
What: Stores influencer data (sales, revenue, tier)
Status: ✅ WORKING
Updates: sales +1, revenue +amount, tier recalculated
```

### 4. **ordersStore.ts** (Order Tracking)
```
Location: src/lib/ordersStore.ts
What: Creates and stores order records
Status: ✅ WORKING
```

### 5. **commissionService.ts** (Commission Tracking)
```
Location: src/lib/commissionService.ts
What: Stores commission records
Status: ⚠️ PARTIAL - Not called from Checkout yet
**TODO**: Add commissionService.addCommission() call
```

### 6. **InfluencerCommissionDashboard.tsx** (Display)
```
Location: src/components/InfluencerCommissionDashboard.tsx
What: Shows commission dashboard to influencer
Status: ✅ DISPLAYS correctly
```

### 7. **admin/Orders.tsx** (Admin View)
```
Location: src/pages/admin/Orders.tsx
What: Shows all orders to admin with commission
Status: ✅ DISPLAYS correctly
```

### 8. **admin/Analytics.tsx** (Analytics)
```
Location: src/pages/admin/Analytics.tsx
What: Shows analytics dashboard
Status: ✅ DISPLAYS correctly
```

---

## 🔄 COMMISSION UPDATE SEQUENCE

```
1️⃣  Customer Payment → Checkout.tsx:handleSubmit()
2️⃣  Order Created → ordersStore.ts:createOrder()
3️⃣  Commission Calculated → commissionCalculator.ts:calculateCommissionForOrder()
4️⃣  Influencer Updated → influencerStore.ts:updateInfluencer()
    ├─ sales = +1
    ├─ revenue = +amount
    └─ tier = recalculate
5️⃣  Commission Record → commissionService.ts:addCommission() [TODO]
6️⃣  Dashboard Refresh → Auto-refresh with new data
7️⃣  Admin Page Refresh → Auto-refresh with new data
8️⃣  ✅ COMPLETE!
```

---

## 💾 STORAGE LOCATIONS

### localStorage Keys Used

```javascript
// Influencers
localStorage['impactful_pitch_influencers']
// Example: [{ id: 1, name: 'Katha', sales: 26, revenue: 1955000, ... }]

// Orders
localStorage['impactful_pitch_orders']
// Example: [{ orderId: 'ORD-6789', influencerId: 1, finalPrice: 79999, ... }]

// Commissions
localStorage['pitch_powerhouse_commissions']
// Example: [{ id: 'COMM-ORD-6789', influencerId: 1, commissionAmount: 33599, ... }]
```

---

## 📊 REAL-TIME SYNC

### What Triggers Dashboard Update?

1. **React State Updates** - Component re-renders with new data
2. **Custom Events** - `notifyInfluencersChange()` and `notifyCommissionsChange()`
3. **localStorage Change** - Data persists across sessions

### How to Test Updates

```javascript
// Open DevTools Console
// Check if data is updating:

// 1. Check influencer data
JSON.parse(localStorage.getItem('impactful_pitch_influencers'))

// 2. Check orders
JSON.parse(localStorage.getItem('impactful_pitch_orders'))

// 3. Check commissions
JSON.parse(localStorage.getItem('pitch_powerhouse_commissions'))
```

---

## 🎯 COMMISSION TIERS

| Tier | Min Referrals | Max Referrals | Base Rate | Bonus | Total | Color |
|------|---------|---------|------|-------|-------|-------|
| Starter | 0 | 4 | 10% | 0% | 10% | Gray |
| Rising Star | 5 | 9 | 15% | 2% | 17% | Blue |
| Gold | 10 | 14 | 20% | 5% | 25% | Yellow |
| Platinum | 15 | 24 | 25% | 8% | 33% | Purple |
| Diamond | 25+ | ∞ | 30% | 12% | 42% | Pink |

---

## ✅ VERIFICATION CHECKLIST

After customer pays, verify these updates:

```
☐ Order appears in orders list
☐ Influencer sales count increased by 1
☐ Influencer revenue increased by order amount
☐ Influencer tier updated (if threshold crossed)
☐ Commission amount calculated correctly
☐ Commission recorded in system
☐ Influencer dashboard shows new earnings
☐ Admin orders page shows new order
☐ Admin commission page shows pending commission
☐ Analytics updated with new stats
☐ localStorage data persists after page refresh
```

---

## 🐛 COMMON ISSUES & FIXES

### ❌ Order created but commission not updating

**Check:**
1. Is influencerId being passed correctly?
2. Is `updateInfluencer()` being called?
3. Check browser console for errors

**Fix:**
```tsx
// Ensure this code runs:
if (referralCode) {
  const influencer = getInfluencerByCode(referralCode);
  if (influencer) {
    const updatedInfluencer = {
      ...influencer,
      sales: (influencer.sales || 0) + 1,
      revenue: (influencer.revenue || 0) + finalPrice,
    };
    updateInfluencer(updatedInfluencer); // Critical!
  }
}
```

### ❌ Dashboard not refreshing

**Check:**
1. Is `notifyInfluencersChange()` being called?
2. Is component listening to the event?
3. Browser console for JavaScript errors

**Fix:**
```tsx
// Make sure this runs:
notifyInfluencersChange(); // Triggers dashboard refresh
```

### ❌ Tier not updating

**Check:**
1. Is revenue calculation correct?
2. Is `getTier()` function working?
3. Check tier thresholds in influencerStore.ts

---

## 📞 QUICK LINKS

- **Payment Flow**: Checkout.tsx - Lines 100-160
- **Commission Calc**: commissionCalculator.ts - Lines 80-130
- **Influencer Update**: influencerStore.ts - Lines 150-200
- **Commission Service**: commissionService.ts - Lines 100-200
- **Dashboard**: InfluencerCommissionDashboard.tsx
- **Admin Orders**: admin/Orders.tsx
- **Admin Analytics**: admin/Analytics.tsx

---

## 🎓 KEY FORMULAS

### Commission Calculation
```
Commission = finalPrice × (baseRate + bonusRate) / 100

Example:
finalPrice = ₹79,999.20
baseRate = 30%
bonusRate = 12%
Commission = 79999.20 × 42 / 100 = ₹33,599.66
```

### Tier Determination
```
Get tier based on:
- Number of referrals (for commissionCalculator.ts)
OR
- Total revenue (for influencerStore.ts)

COMMISSION_TIERS array defines all tiers
```

### Revenue Update
```
New Revenue = Old Revenue + Order Amount

Example:
Old: ₹1,875,000
Order: ₹79,999.20
New: ₹1,875,000 + ₹79,999.20 = ₹1,955,000
```

---

## 🚀 PERFORMANCE TIPS

1. **localStorage is synchronous** - be careful with large data
2. **React re-renders on state change** - component will auto-update
3. **Events are instant** - notifyInfluencersChange() is fast
4. **No API calls** - all updates are instantly in-browser

---

## 📋 IMPLEMENTATION CHECKLIST

### What's Already Done ✅
- ✅ Order creation
- ✅ Influencer sales/revenue updates
- ✅ Commission calculation
- ✅ Tier system
- ✅ Dashboard display
- ✅ Admin orders view
- ✅ Admin analytics

### What's Optional 🔧
- ⚠️ Commission record storage to commissionService
- ⚠️ Commission status tracking (pending/approved/paid)
- ⚠️ Email notifications to influencer
- ⚠️ Withdrawal requests

---

## 💬 SUMMARY

**When a customer pays using an influencer's code:**

| Step | What | File | Status |
|------|------|------|--------|
| 1 | Order Created | ordersStore.ts | ✅ |
| 2 | Influencer Updated | influencerStore.ts | ✅ |
| 3 | Commission Calculated | commissionCalculator.ts | ✅ |
| 4 | Commission Stored | commissionService.ts | ⚠️ |
| 5 | Dashboard Refreshed | UI Components | ✅ |
| 6 | Admin Updated | Admin Pages | ✅ |

**Result**: Everything automatically updates in real-time! 🎉
