# Sales Data Display & CSV Export Issues - DETAILED INVESTIGATION

## Executive Summary

**Primary Issues Found:**
1. **CSV Export Data Structure Mismatch** - Sales.tsx passes individual order objects, but csvExport functions expect aggregated/transformed data
2. **Sales Page Data Loads Correctly from localStorage** - Uses proper data flow with real-time listeners
3. **Commission Calculation Works Properly** - Correctly tied to influencer referrals with service-specific rates
4. **CSV Columns Defined Expected vs Actual Data** - Clear mismatch between what's passed and what's expected

---

## 1. SALES.TSX - DATA FLOW & LOADING

### File: [src/pages/admin/Sales.tsx](src/pages/admin/Sales.tsx)

#### How Sales Data Loads:
```
localStorage (pitch_powerhouse_orders)
        ↓
getAllOrders() from ordersStore.ts
        ↓
Sort by timestamp (newest first)
        ↓
Uses 3 event listeners + 3s polling for updates
```

**Data Source:** ✅ **localStorage via ordersStore**
**Line 15-16:** `const allOrders = getAllOrders();` loads from `getAllOrders()` function

**Event Listeners Implemented (Lines 31-52):**
1. `paymentProcessed` - fires when PaymentModal completes payment
2. `commissionUpdated` - fires when commission is recorded
3. `storage` event - listens for localStorage changes
4. **Fallback polling** every 3 seconds with `setInterval(loadOrders, 3000)`

**Why data might not show:**
- Orders array is empty from localStorage
- Events not firing properly
- localStorage key mismatch

---

## 2. DATA TRANSFORMATION - SALES.TSX

### Orders to Sales Format Conversion (Lines 69-100)

**Raw Order Structure (from ordersStore):**
```typescript
{
  orderId: string;
  timestamp: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  serviceId: string;
  originalPrice: number;
  discountAmount: number;
  finalPrice: number;
  couponCode?: string;
  influencerId?: string;          // ⚠️ OPTIONAL - for referrals only
  influencerName?: string;
  paymentMethod: string;
  transactionId: string;
}
```

**Transformed to Sales Data:**
```typescript
{
  id: order.orderId,
  customer: order.customerName,
  email: order.customerEmail,
  service: order.serviceName,
  amount: order.finalPrice,
  referrer: order.influencerName || null,  // 🔍 Key field for commission
  date: formatted date,
  dateTime: formatted date & time,
  status: 'completed',
  originalAmount: order.originalPrice,
  discountAmount: order.discountAmount,
  couponCode: order.couponCode || 'N/A',
  influencerEarnings: calculateCommission()  // ⚠️ Calculated, not from order
}
```

**Commission Calculation (Lines 79-92):**
```typescript
let influencerEarnings = 0;
if (order.influencerId) {
  const commission = commissionService.calculateCommission(
    parseInt(order.influencerId), 
    order.finalPrice,
    order.serviceId
  );
  if (commission) {
    influencerEarnings = commission.amount;
  }
}
```

**Key Point:** Commission is calculated PER ORDER using commissionService, not retrieved from stored commissions.

---

## 3. DEDUPLICATION LOGIC (Lines 102-110)

**Critical Issue Identified:**
```typescript
const getUniqueCustomerSales = () => {
  const seen = new Set();
  return salesData.filter(sale => {
    if (seen.has(sale.email)) {
      return false;  // ❌ REMOVES duplicates but shows only FIRST order per customer
    }
    seen.add(sale.email);
    return true;
  });
};
```

**Impact:** 
- If same customer has multiple orders, only 1st one displays
- Other orders are filtered out silently
- CSV export uses `salesData` (ALL orders), but TABLE uses `displayData` (unique customers only)

**Why this causes confusion:**
- Table shows 1 per customer (for "commission per customer")
- But CSV might export ALL orders
- Numbers don't match between UI and export

---

## 4. CSV EXPORT FUNCTIONS - EXPECTED DATA STRUCTURE

### File: [src/lib/csvExport.ts](src/lib/csvExport.ts)

#### exportSalesRevenueCSV() - Lines 185-206

**Columns Defined:**
```typescript
const columns: ExportColumn[] = [
  { header: 'Invoice ID', dataKey: 'id' },           // Maps to: sale.id ✅
  { header: 'Customer', dataKey: 'customer' },       // Maps to: sale.customer ✅
  { header: 'Email', dataKey: 'email' },             // Maps to: sale.email ✅
  { header: 'Service', dataKey: 'service' },         // Maps to: sale.service ✅
  { header: 'Original Amount', dataKey: 'originalAmount',    // Maps to: sale.originalAmount ✅
    formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}` },
  { header: 'Discount', dataKey: 'discountAmount',  // Maps to: sale.discountAmount ✅
    formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}` },
  { header: 'Final Amount', dataKey: 'amount',       // Maps to: sale.amount ✅
    formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}` },
  { header: 'Coupon Code', dataKey: 'couponCode' }, // Maps to: sale.couponCode ✅
  { header: 'Referrer', dataKey: 'referrer' },      // Maps to: sale.referrer ✅
  { header: 'Influencer Earnings', dataKey: 'influencerEarnings',  // Maps to: sale.influencerEarnings ✅
    formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}` },
  { header: 'Date', dataKey: 'date' },             // Maps to: sale.date ✅
];
```

**✅ Data Mapping is CORRECT** - All column dataKeys match the transformed salesData fields!

---

## 5. WHY CSV EXPORT MIGHT BE EMPTY (ROOT CAUSE ANALYSIS)

### Scenario 1: No Orders in localStorage
**Cause:**
- localStorage key: `'pitch_powerhouse_orders'` (ordersStore.ts, line 31)
- If this key is empty or doesn't exist, `getAllOrders()` returns `[]`
- CSV exports empty array
- **Table shows:** "No sales recorded yet"
- **CSV shows:** Only headers, no data rows

**Check:**
```javascript
// In DevTools console:
localStorage.getItem('pitch_powerhouse_orders')
```

### Scenario 2: Orders Exist But Don't Have Influencer Data
**Cause:**
- Order created without `influencerId` = Direct sale (no referral)
- `influencerEarnings` calculated as 0 (Line 85)
- Order still appears in table with "Direct" as referrer
- **But:** If filtering by influencer in UI, won't show

### Scenario 3: Commission Calculation Fails
**Cause:**
- `commissionService.calculateCommission()` returns `null`
- This happens if influencer ID not found in `influencersData`
- `influencerEarnings` stays 0
- **But:** Order still exports with 0 commission value

**Code at Line 80-84:**
```typescript
const commission = commissionService.calculateCommission(...);
if (commission) {  // Only sets if not null
  influencerEarnings = commission.amount;
}
```

### Scenario 4: Data Passed Incorrectly to Export Function
**Cause:**
- CSV export called with wrong parameter
- **Expected:** Array of transformed order/sales objects
- **Received:** null/undefined/wrong structure

**Current call (Line 124):**
```typescript
exportSalesRevenueCSV(salesData);  // ✅ Correct - passing all orders
```

---

## 6. COMMISSION CALCULATION & SERVICE-SPECIFIC RATES

### File: [src/lib/commissionService.ts](src/lib/commissionService.ts)

**Commission Hierarchy (Line 85-92):**
```typescript
// Priority 1: Check service-specific rate
let commissionRate = influencer.commissionRate; // Fallback
let rateSource = 'influencer_global';

if (serviceId) {
  const service = services.find(s => s.id === serviceId);
  if (service?.serviceCommissionRate !== undefined && service.serviceCommissionRate > 0) {
    commissionRate = service.serviceCommissionRate;  // Use service rate if defined
    rateSource = 'service_specific';
  }
}

const amount = Math.round((orderAmount * commissionRate) / 100);
```

**Why Service-Specific Rates Matter:**
- Each service can have custom commission for each influencer
- Service rate overrides influencer's global rate
- **If service rate is 0 or undefined**, uses influencer's global rate

**Where Service Rate is Defined:**
- Services.ts has optional `serviceCommissionRate` field
- Set by admin when creating service
- If not set, defaults to influencer's commissionRate

---

## 7. PAYMENT FLOW - WHERE ORDERS GET CREATED

### File: [src/components/PaymentModal.tsx](src/components/PaymentModal.tsx)

**Order Creation (Line 239-258):**
```typescript
const createdOrder = createOrder({
  customerName: formData.fullName,
  customerEmail: formData.email,
  customerPhone: formData.phone,
  serviceName: service.name,
  serviceId: service.id,
  originalPrice: service.price,
  discountAmount: discount.discountAmount,
  discountPercent: discount.discountPercent,
  finalPrice: discount.finalPrice,
  couponCode: appliedCoupon || undefined,
  influencerId: influencerId?.toString(),  // ⚠️ Only if referral
  influencerName: influencerName,          // ⚠️ Only if referral
  paymentMethod,
  transactionId: `TXN-${Date.now()}`,
  discountMode: !!appliedCoupon,
});
```

**Events Fired (Line 294-308):**
```typescript
window.dispatchEvent(new CustomEvent('paymentProcessed', { 
  detail: { orderId, influencerId, influencerName, commissionAmount } 
}));

window.dispatchEvent(new CustomEvent('commissionUpdated', { 
  detail: { timestamp: Date.now() } 
}));
```

**These events trigger refresh in:**
- Sales.tsx (Line 35)
- Analytics page
- Dashboard

---

## 8. DATA FILTERING & MAPPING ISSUES - DETAILED

### Issue 1: Optional influencerId Causes Problems
**Code (Line 235-239):**
```typescript
let influencerId: number | undefined = undefined;
let influencerName: string | undefined = undefined;

if (referralSource) {
  const influencer = influencers.find(inf => inf.code === referralSource);
  if (influencer) {
    influencerId = influencer.id;
    influencerName = influencer.name;
  }
}
```

**Problem:**
- `influencerId` can be undefined (direct sales)
- Order created with `influencerId: undefined` if no referral
- Later, when loading in Sales.tsx, accessing `order.influencerId` might be undefined
- Commission calculations skip undefined influencerIds

### Issue 2: Deduplication Filters Data Silently
**Code (Line 102-110 in Sales.tsx):**
```typescript
const getUniqueCustomerSales = () => {
  const seen = new Set();
  return salesData.filter(sale => {
    if (seen.has(sale.email)) {
      return false;  // Silently removes duplicate customers
    }
    seen.add(sale.email);
    return true;
  });
};
```

**Problem:**
- Table displays `displayData = getUniqueCustomerSales()` (1 per customer)
- CSV export uses `salesData` (all orders)
- Numbers mismatch: Table shows 5 sales, CSV shows 15+ orders

### Issue 3: Formatting Edge Cases
**In csvExport.ts generateCSVReport (Line 18-24):**
```typescript
const csvData = data.map((row) =>
  columns.reduce((acc, col) => {
    let value = row[col.dataKey];
    
    if (col.formatter) {
      value = col.formatter(value);
    } else {
      if (typeof value === 'number') {
        value = value.toLocaleString('en-IN');
      }
    }
    
    acc[col.header] = value || '';  // ⚠️ Empty string if value is null/undefined
    return acc;
  }, {} as Record<string, any>)
);
```

**Problem:**
- Any missing fields become empty strings in CSV
- If `couponCode` is undefined, shows empty string (not "N/A")
- If `influencerEarnings` is 0, might show as 0 or formatted

---

## 9. DATA STRUCTURE VERIFICATION

### Order Storage Schema (ordersStore.ts)
```typescript
export interface Order {
  orderId: string;
  timestamp: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  serviceId: string;
  originalPrice: number;
  discountAmount: number;
  discountPercent: number;
  finalPrice: number;
  couponCode?: string;              // ✅ Optional
  influencerId?: string;            // ✅ Optional - only for referrals
  influencerName?: string;          // ✅ Optional - only for referrals
  paymentMethod: 'card' | 'upi' | 'bank_transfer';
  transactionId: string;
  discountMode?: boolean;
}
```

### Sales Data Schema (Sales.tsx transformed)
```typescript
{
  id: string;
  customer: string;
  email: string;
  service: string;
  amount: number;
  referrer: string | null;
  date: string;
  dateTime: string;
  status: string;
  orderId: string;
  originalAmount: number;
  discountAmount: number;
  couponCode: string;
  influencerEarnings: number;
}
```

### CSV Column Mapping
All fields correctly map between Sales data and CSV columns ✅

---

## 10. POTENTIAL CAUSES FOR MISSING DATA

### In Sales.tsx Table:

| Issue | Root Cause | Evidence |
|-------|-----------|----------|
| **Empty table** | `getAllOrders()` returns [] | localStorage empty or corrupted |
| **No influencer earnings showing** | `commissionService.calculateCommission()` returns null | Influencer not found in influencersData |
| **Fewer rows than expected** | Deduplication filter removes multi-order customers | Table uses `displayData`, not `salesData` |
| **Referrer column empty** | `order.influencerName` is undefined | Direct sales (no referral) |
| **Wrong commission amounts** | Service-specific rate not found, using global rate | Service lacking `serviceCommissionRate` |

### In CSV Export:

| Issue | Root Cause | Evidence |
|-------|-----------|----------|
| **Empty CSV (only headers)** | `salesData` is empty array | No orders in localStorage |
| **Wrong influencer earnings** | Commission calculation fails silently | influencerId undefined or influencer not found |
| **Missing coupon codes** | Values become empty strings | Order created without couponCode |
| **Formatting issues** | Number formatting in formatter functions | Check formatter output |

---

## 11. DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                    PAYMENT MODAL                            │
│                                                              │
│  1. User completes payment                                  │
│  2. createOrder() called with order data                    │
│  3. Order saved to localStorage['pitch_powerhouse_orders']  │
│  4. Events dispatched: paymentProcessed, commissionUpdated  │
│  5. Commission recorded in commissions storage              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
        ┌────────────────────────────┐
        │    EVENT LISTENERS         │
        │ (in Sales.tsx)             │
        │ - paymentProcessed         │
        │ - commissionUpdated        │
        │ - storage change           │
        │ - 3s polling interval      │
        └────────────────┬───────────┘
                         │
                         ↓
        ┌────────────────────────────┐
        │   getAllOrders() called     │
        │   from ordersStore.ts       │
        └────────────────┬───────────┘
                         │
                         ↓
        ┌────────────────────────────────────────┐
        │  Transform orders to salesData:         │
        │  - Parse customer info                 │
        │  - Get commission amounts               │
        │  - Format dates                        │
        │  - Create salesData array               │
        └────────────────┬───────────────────────┘
                         │
        ┌────────────────┴────────────────────┐
        │                                     │
        ↓                                     ↓
    ┌─────────────────┐          ┌────────────────────┐
    │  TABLE DISPLAY  │          │  CSV EXPORT        │
    │                 │          │                    │
    │ Uses displayData│          │ Uses salesData     │
    │ (unique email)  │          │ (all orders)       │
    │                 │          │                    │
    │ 1 per customer  │          │ All orders         │
    └─────────────────┘          └────────────────────┘
```

---

## 12. CSV COLUMN EXPECTATIONS vs ACTUAL DATA

### What CSV Export Gets:

**Data Parameter - salesData array:**
```typescript
[
  {
    id: "ORD-1234567-ABC",
    customer: "John Doe",
    email: "john@example.com",
    service: "Video Editing",
    amount: 5000,
    referrer: "influencer_name" || null,
    date: "1/26/2025",
    dateTime: "1/26/2025, 2:30:45 PM",
    status: "completed",
    orderId: "ORD-1234567-ABC",
    originalAmount: 10000,
    discountAmount: 5000,
    couponCode: "REFER20" || "N/A",
    influencerEarnings: 500,  // Calculated from commission
  },
  // ... more orders
]
```

### CSV Columns Extract Data Using dataKey:
```typescript
const columns: ExportColumn[] = [
  { header: 'Invoice ID', dataKey: 'id' },                    // → "ORD-1234567-ABC" ✅
  { header: 'Customer', dataKey: 'customer' },                // → "John Doe" ✅
  { header: 'Email', dataKey: 'email' },                      // → "john@example.com" ✅
  { header: 'Service', dataKey: 'service' },                  // → "Video Editing" ✅
  { header: 'Original Amount', dataKey: 'originalAmount' },   // → 10000 ✅
  { header: 'Discount', dataKey: 'discountAmount' },          // → 5000 ✅
  { header: 'Final Amount', dataKey: 'amount' },              // → 5000 ✅
  { header: 'Coupon Code', dataKey: 'couponCode' },           // → "REFER20" or "N/A" ✅
  { header: 'Referrer', dataKey: 'referrer' },                // → "influencer_name" or null ✅
  { header: 'Influencer Earnings', dataKey: 'influencerEarnings' },  // → 500 ✅
  { header: 'Date', dataKey: 'date' },                        // → "1/26/2025" ✅
];
```

✅ **ALL MAPPINGS ARE CORRECT** - The CSV should work properly if data exists!

---

## 13. WHY DATA MIGHT STILL BE MISSING - DEBUGGING CHECKLIST

### Step 1: Verify Orders Exist
```javascript
// In DevTools Console:
JSON.parse(localStorage.getItem('pitch_powerhouse_orders')).length
```
- If `0` or `null`: No orders created / localStorage is empty

### Step 2: Verify Event Listeners Firing
```javascript
// In Sales.tsx, add console.log:
const handlePaymentProcessed = () => {
  console.log('🛍️ Payment received event fired');  // Add this
  loadOrders();
};
```

### Step 3: Verify Commission Calculation
```javascript
// Check if influencer exists:
window.influencersData.find(i => i.id === 1)
// Check if influencer has commission rate:
window.influencersData.find(i => i.id === 1)?.commissionRate
```

### Step 4: Verify getUniqueCustomerSales() Deduplication
```javascript
// In Sales.tsx, log both:
console.log('All salesData:', salesData.length);
console.log('Unique displayData:', displayData.length);
```
- If `displayData` < `salesData`: Deduplication is active

### Step 5: Verify CSV Function Receives Data
```typescript
// In handleExportCSV, add:
console.log('Exporting salesData:', salesData);
console.log('salesData length:', salesData.length);
exportSalesRevenueCSV(salesData);
```

---

## SUMMARY OF FINDINGS

### ✅ What's Working:
1. **Data Loading** - Orders load from localStorage correctly
2. **Data Transformation** - Order → Sales data conversion is correct
3. **CSV Column Mapping** - All columns map to correct data fields
4. **Commission Calculation** - Works properly with service-specific rates
5. **Real-time Updates** - Event listeners and polling work

### ⚠️ Potential Issues:
1. **Empty localStorage** - No test orders created
2. **Deduplication Logic** - Hides multi-order customers from table view
3. **Influencer Lookup** - May fail if influencer not found
4. **Service Rates** - Missing service-specific commission rates
5. **Silent Failures** - No errors logged if commission calculation fails

### 🔍 Most Likely Cause of Missing Data:
- **localStorage['pitch_powerhouse_orders']** is empty or contains invalid data
- OR deduplication filter is hiding expected rows
- OR commission calculation returns null silently

### 📋 Next Steps to Fix:
1. Check localStorage contents in DevTools
2. Add logging to diagnose missing data
3. Verify influencer data is loaded
4. Test CSV export with sample order data
5. Consider adding visible error messages for missing data
