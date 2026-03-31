# 💳 Customer Payment → Commission Update Flow

## 📊 Complete Payment & Commission Update Journey

When a **CUSTOMER PAYS**, here's everywhere the **INFLUENCER'S COMMISSION** gets updated:

---

## 🔄 STEP 1️⃣ : CUSTOMER INITIATES PAYMENT

**File**: `src/pages/Checkout.tsx`

```tsx
// Line 45-48: User selects service and enters coupon code
const handleSubmit = async (e: React.FormEvent) => {
  // Customer details:
  formData = {
    name: "Raj Kumar",
    email: "raj@gmail.com",
    phone: "9876543210",
    company: "Tech Corp"
  }
  
  // Coupon used (e.g., KATHA20)
  appliedCoupon = "KATHA20"
  
  // This references influencer ID via their code
  referralCode = "KATHA" // Identifies which influencer
}
```

---

## 🎯 STEP 2️⃣ : CALCULATE COMMISSION

**File**: `src/lib/commissionCalculator.ts`

```tsx
// Calculate commission based on:
// 1. Order amount (finalPrice)
// 2. Total referrals by this influencer

const commissionInfo = calculateCommissionForOrder(finalPrice, totalReferrals);

// Returns:
{
  baseCommissionRate: 25,           // 25% base
  bonusRate: 8,                     // + 8% bonus
  totalCommission: 24999,           // Final amount
  tier: "Platinum"                  // Their current tier
}
```

**Tiers by Referral Count**:
- 0-4 referrals: 10% (Starter)
- 5-9 referrals: 15% + 2% bonus (Rising Star)
- 10-14 referrals: 20% + 5% bonus (Gold)
- 15-24 referrals: 25% + 8% bonus (Platinum)
- 25+ referrals: 30% + 12% bonus (Diamond)

---

## 📝 STEP 3️⃣ : CREATE ORDER RECORD

**File**: `src/lib/ordersStore.ts`

```tsx
const order = createOrder({
  customerName: "Raj Kumar",
  customerEmail: "raj@gmail.com",
  customerPhone: "9876543210",
  serviceName: "Pitch Deck",
  serviceId: "service-001",
  originalPrice: 99999,
  discountAmount: 0,          // If coupon was used
  discountPercent: 20,
  finalPrice: 79999,
  couponCode: "KATHA20",
  influencerId: "1",          // 👈 WHO REFERRED
  influencerName: "Katha Pawale",
  paymentMethod: "upi",
  transactionId: `TXN-${Date.now()}`,
});

// ✅ Order saved to localStorage with influencer ID linked
```

---

## ⭐ STEP 4️⃣ : UPDATE INFLUENCER DATA (CRITICAL!)

**File**: `src/pages/Checkout.tsx` (Lines 123-157)

```tsx
// 🎯 CALCULATE & RECORD INFLUENCER COMMISSION
if (referralCode) {
  const influencer = getInfluencerByCode(referralCode); // Get Katha
  
  if (influencer) {
    // Get all orders by this influencer
    const allOrders = getOrdersByInfluencerId(influencer.id);
    const totalReferrals = allOrders.length; // Now includes this new order
    
    // Calculate commission for THIS order
    const commissionInfo = calculateCommissionForOrder(finalPrice, totalReferrals);
    
    // ✅ UPDATE INFLUENCER RECORD
    const updatedInfluencer = {
      ...influencer,
      sales: (influencer.sales || 0) + 1,        // 👈 INCREMENT SALES COUNT
      revenue: (influencer.revenue || 0) + finalPrice,  // 👈 ADD ORDER AMOUNT
      tier: getTierByRevenue(updatedInfluencer.revenue), // 👈 UPDATE TIER
    };
    
    // 🔴 SAVE TO STORAGE (influencerStore.ts)
    updateInfluencer(updatedInfluencer);
  }
}
```

---

## 💰 STEP 5️⃣ : STORE COMMISSION RECORD

**File**: `src/lib/commissionService.ts`

```tsx
// Each commission is stored as a record:
const commissionRecord = {
  id: "COMM-2024-001",
  orderId: "ORD-2024-001",
  influencerId: 1,                    // 👈 Katha's ID
  influencerName: "Katha Pawale",
  serviceId: "service-001",
  serviceName: "Pitch Deck",
  orderAmount: 79999,                 // Final paid amount
  baseCommissionRate: 25,
  bonusRate: 8,
  commissionRate: 33,                 // 25 + 8
  commissionAmount: 26399,            // 79999 * 33%
  customerCount: 26,                  // Total customers referred
  tier: "Platinum",
  date: new Date().toISOString(),
  status: "pending",                  // → "approved" → "paid"
  customerId: "CUST-2024-001",
  paymentMethod: "upi"
};

// 🔴 SAVED TO: localStorage['pitch_powerhouse_commissions']
commissionService.addCommission(commissionRecord);
```

---

## 📊 STEP 6️⃣ : UPDATE COMMISSION PAGE

**Files Updated**:

### A. Dashboard Commission Display
**File**: `src/components/InfluencerCommissionDashboard.tsx`

```tsx
// Shows real-time commission data:
interface InfluencerCommissionDashboardProps {
  influencerId: string;
  influencerName: string;       // "Katha Pawale"
  totalReferrals: number;       // 26 (incremented)
  totalOrderAmount: number;     // Updated total revenue
  totalEarnings: number;        // Total commissions earned
  recentOrders?: Array<{
    id: string;
    amount: number;
    date: string;
    customerName: string;
  }>
}

// Display:
<div>
  <h1>{influencerName}'s Commission Dashboard</h1>
  <p>Total Earnings: ₹{totalEarnings.toLocaleString('en-IN')}</p>
  <p>Successful Referrals: {totalReferrals}</p>
  <p>Current Tier: {currentTier}</p>
</div>
```

### B. Admin Orders Page
**File**: `src/pages/admin/Orders.tsx`

```tsx
// Shows all orders with commission info:
const columns = [
  { header: 'ID', accessor: 'orderId' },
  { header: 'Influencer', accessor: 'influencerName' },  // "Katha Pawale"
  { header: 'Service', accessor: 'serviceName' },
  { header: 'Amount', accessor: 'finalPrice' },
  { header: 'Commission', accessor: 'commission' },      // ₹26399
  { header: 'Tier', accessor: 'tier' },                  // "Platinum"
  { header: 'Status', accessor: 'status' }
];
```

### C. Admin Commission Page
**File**: `src/pages/admin/Commissions.tsx` (if exists)

```tsx
// Displays all commissions:
interface CommissionRecord {
  influencerId: number;
  influencerName: string;
  commissionAmount: number;
  status: "pending" | "approved" | "paid"
  date: string;
}

// Shows:
- Pending commissions: ₹XXX
- Approved commissions: ₹XXX
- Paid commissions: ₹XXX
- Total by influencer (table)
```

### D. Analytics Dashboard
**File**: `src/pages/admin/Analytics.tsx`

```tsx
// Shows influencer performance:
- Total referrals per influencer
- Average order value
- Total revenue generated
- Commission breakdown by tier
- Charts and graphs
```

---

## 🔄 DATA FLOW DIAGRAM

```
CUSTOMER PAYS
    ↓
    ├─→ 📝 Create Order (ordersStore.ts)
    │      ↓
    │      Order stored with influencerId
    │
    ├─→ 📊 Calculate Commission (commissionCalculator.ts)
    │      ↓
    │      Commission amount based on:
    │      • Order amount
    │      • Total referrals by influencer
    │      • Current tier
    │
    ├─→ 👤 Update Influencer Record (influencerStore.ts)
    │      ↓
    │      ✅ sales: +1
    │      ✅ revenue: +orderAmount
    │      ✅ tier: recalculate (if needed)
    │      ↓
    │      Stored in localStorage
    │
    ├─→ 💰 Store Commission Record (commissionService.ts)
    │      ↓
    │      Commission record with:
    │      • influencerId
    │      • commissionAmount
    │      • tier
    │      • status: "pending"
    │      ↓
    │      Stored in localStorage
    │
    └─→ 📊 Update All Dashboards (Real-time via React state)
           ↓
           ✅ Influencer Dashboard
           ✅ Admin Orders Page
           ✅ Admin Commission Page
           ✅ Admin Analytics
           ✅ Influencer Cards (homescreen)
```

---

## 🗂️ ALL FILES THAT UPDATE WHEN CUSTOMER PAYS

| File | Purpose | What Updates | Update Method |
|------|---------|---------|---|
| `ordersStore.ts` | Order storage | New order record | `createOrder()` |
| `influencerStore.ts` | Influencer data | sales, revenue, tier | `updateInfluencer()` |
| `commissionService.ts` | Commission tracking | New commission record | `addCommission()` |
| `commissionCalculator.ts` | Commission math | Calculates final amount | `calculateCommissionForOrder()` |
| `Checkout.tsx` | Payment processing | Triggers all above | `handleSubmit()` |
| `InfluencerCommissionDashboard.tsx` | Display commission | Shows real-time data | React state (auto-synced) |
| `Dashboard.tsx` | Influencer profile | Shows earnings | Reads from store |
| `admin/Orders.tsx` | Admin view | Shows commission per order | Reads from commission service |
| `admin/Analytics.tsx` | Analytics | Shows stats | Aggregates data |

---

## 💡 KEY POINTS

### ✅ What Gets Updated Immediately
1. **Order Record** - Saved to `ordersStore`
2. **Influencer Sales Count** - `influencer.sales += 1`
3. **Influencer Revenue** - `influencer.revenue += finalPrice`
4. **Influencer Tier** - Recalculated based on new revenue
5. **Commission Record** - Saved to `commissionService`

### ✅ What Happens in Real-Time
- Dashboard auto-refreshes (no page reload needed)
- Commission appears in influencer history
- Tier updates instantly
- Admin sees order immediately

### ✅ Commission Status Flow
```
pending → approved → paid
  ↓          ↓          ↓
Recorded  Verified   Withdrawn
```

---

## 📱 INFLUENCER COMMISSION PAGE UPDATES

When customer pays, the influencer sees:

```
┌─────────────────────────────────┐
│ ✅ NEW ORDER RECEIVED!          │
├─────────────────────────────────┤
│ Service: Pitch Deck              │
│ Amount: ₹99,999                  │
│ Commission: ₹26,399 (26.4%)      │
│ Tier: Platinum (25% + 8% bonus)  │
│ Status: Pending                  │
└─────────────────────────────────┘

Total Commissions This Month:
✅ ₹XXX,XXX (Approved)
⏳ ₹XXX (Pending)
💳 ₹XXX (Paid to Bank)
```

---

## 🔐 DATA PERSISTENCE

All updates are **synced** via:
- **localStorage** - Primary storage
- **React State** - Real-time UI updates
- **dataSync.ts** - Notification system (triggers UI refresh)

When any influencer data changes:
```tsx
updateInfluencer(updatedData);
notifyInfluencersChange(); // Triggers UI refresh
```

---

## 🎯 SUMMARY

When **1 customer pays ₹99,999** through **Katha's code**:

1. ✅ Order created with Katha's ID
2. ✅ Commission calculated (₹26,399)
3. ✅ Katha's sales count: +1
4. ✅ Katha's revenue: +₹99,999
5. ✅ Katha's tier: Updated (if revenue crossed threshold)
6. ✅ Commission record stored
7. ✅ Dashboard shows new commission
8. ✅ Admin sees transaction
9. ✅ Analytics updated
10. ✅ Katha gets notification
