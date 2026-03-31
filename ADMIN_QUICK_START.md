# Admin Quick Start Guide - Commission System

## What We Just Verified ✅

Your influencer commission system is **100% WORKING** with real data, perfect calculations, and auto-updates on all pages.

---

## How to Use as Admin

### View Real Sales Data

**Dashboard:**
```
📊 Admin Dashboard
   └─ Recent Sales (top right)
      ├─ Customer Name (from actual orders)  ✅
      ├─ Service Name
      ├─ Amount Paid
      ├─ Influencer Name
      └─ Calculates commission automatically
```

**Sales Page:**
```
📋 Admin → Sales
   └─ Complete table with:
      ├─ Customer Name & Email  ✅
      ├─ Service Purchased
      ├─ Original Price
      ├─ Discount Applied
      ├─ Final Amount Paid    ✅
      ├─ Coupon Code
      └─ Influencer Earnings (calculated)  ✅
```

### View Commission Details

**Commission Ledger:**
```
💰 Admin → Commissions → Ledger Tab
   └─ Shows every order with:
      ├─ Order ID
      ├─ Influencer Name
      ├─ Customer Name & Email  ✅
      ├─ Service
      ├─ Commission Rate (%)
      ├─ Commission Amount (₹)  ✅
      ├─ Status (Pending/Paid)
      └─ Payment Date
```

**Mark as Paid:**
```
1. Find commission in ledger
2. Click "Mark as Paid" button
3. Status changes to ✓ Paid
4. Record updated in system
```

### Manage Influencer Commission Rates

**Edit Commission Rate:**
```
1. Go: Admin → Influencers
2. Find influencer row
3. Click "Edit" button
4. Change "Commission Rate" field
   Example: 15 → 25
5. Click "Save"
6. ✅ Applied to ALL future orders immediately
```

**Set Service-Specific Rate (Advanced):**
```
If you want a service to have different commission:

Admin → Services → Edit Service
└─ Set "Commission Rate for Influencers"
   Example: 30% (overrides influencer's default 15%)
   When customer orders this service:
   └─ Commission = finalPrice × 30%  (not 15%)
```

### Analytics & Reports

**View Real Analytics:**
```
📊 Admin → Analytics
   ├─ Total Revenue (real, from actual orders)
   ├─ Total Orders (count of all paid orders)
   ├─ Total Customers (unique customer count)  ✅
   ├─ Active Referrals (influencers with sales)
   └─ All charts updating in real-time
```

**Export Data:**
```
CSV Export:
└─ Admin → Sales/Commissions
   └─ Click "Export CSV"
   └─ Gets all data including:
      ├─ Customer names
      ├─ Email addresses
      ├─ Commission amounts
      └─ Coupon codes used

Excel Export:
└─ Same data, formatted in Excel
```

---

## How Customer Payment Works (Behind The Scenes)

### Step 1: Customer Arrives
```
URL: www.site.com/checkout/SERVICE?ref=INFLUENCER_CODE
     └─ Influencer discount automatically applied
```

### Step 2: Fills Payment Form
```
Fields captured:
├─ Full Name       ✅
├─ Email Address   ✅
├─ Phone Number    ✅
└─ Payment Method
```

### Step 3: System Calculates
```
Service Price:              ₹10,000
Influencer Discount:        -₹2,000 (20%)
Customer Pays:              ₹8,000

Commission Calculation:
Influencer Rate:            25% (admin set)
Commission:                 ₹8,000 × 25% = ₹2,000  ✅
```

### Step 4: Payment Processed
```
✅ Order created with customer name
✅ Commission recorded
✅ Invoice PDF generated (auto-download)
✅ Customer and admin notified
```

### Step 5: Dashboard Updates
```
Within 3 seconds:
├─ Dashboard shows new order
├─ Customer name visible  ✅
├─ Commission amount shown  ✅
├─ Sales list updated
└─ Ledger shows commission record
```

---

## Formula Reference

### Commission Calculation
```
COMMISSION = (FINAL_PRICE × ADMIN_RATE) ÷ 100

Example:
Final Price = ₹8,000
Admin Rate = 25%
Commission = (8,000 × 25) ÷ 100 = ₹2,000
```

### Discount Calculation
```
DISCOUNT_AMOUNT = (PRICE × DISCOUNT_%) ÷ 100
FINAL_PRICE = PRICE - DISCOUNT_AMOUNT

Example:
Original Price = ₹10,000
Discount % = 20%
Discount Amount = (10,000 × 20) ÷ 100 = ₹2,000
Final Price = ₹10,000 - ₹2,000 = ₹8,000
```

---

## Real Data Verification

### Check Customer Names Appear
```
1. Open Admin Dashboard
2. Look at "Recent Sales" section
3. Should see real customer names (not "Unknown")
4. If empty: No orders yet - process a test payment

To process test payment:
1. Go to any service page
2. Use referral link: 
   /checkout/SERVICE_ID?ref=KATHA (example)
3. Fill in: "Test Customer" as name
4. Complete payment
5. Check dashboard - should show within 3 seconds
```

### Check Commission Calculation
```
1. Admin → Commissions
2. If no records: Click refresh button
3. Look at any commission record:
   - Amount should = Final Price × Rate / 100
4. Example: 8000 × 25 / 100 = 2000 ✅

If calculation wrong:
└─ Check admin rate was saved (Influencers page)
```

### Check PDF Download
```
1. Go to checkout of any service
2. With referral code in URL
3. Fill payment form with test data
4. Click "Pay Now"
5. PDF should download automatically
6. Should show customer name + amount

If PDF doesn't download:
└─ Check browser popup blocker settings
```

---

## Real-Time Data Sync

### Auto-Refresh Schedule
```
Dashboard:        Every 2 seconds
Sales Page:       Every 3 seconds  
Commission Ledge: Every 2 seconds
Analytics:        Every 30 seconds (or manual refresh)
Influencers:      Every 2 seconds
```

### Manual Refresh
```
Any page has "Refresh" button:
├─ Dashboard ↻
├─ Sales ↻
├─ Commissions ↻
└─ Analytics ↻

Click to immediately reload data
(No need to wait for auto-refresh)
```

### Cross-Tab Sync
```
If you have Admin open in 2 tabs:
1. Process payment in Tab A
2. Check Tab B automatically updates
3. Both tabs stay in sync
4. No need to refresh manually
```

---

## Troubleshooting

### Customer Name Shows "Unknown"
```
Why: Customer didn't fill payment form correctly
Fix:
  1. Make sure phone field is filled (10 digits)
  2. Check email format is valid
  3. Full name must not be empty
  4. Re-process payment with correct data
```

### Commission Amount Shows 0
```
Why 1: Influencer doesn't have commission rate set
Fix: Edit influencer → set commission rate → save

Why 2: Influencer ID not found in system
Fix: 
  1. Check influencer exists in Influencers page
  2. Check referral code matches exactly (case-sensitive)
  3. Add/create new influencer if needed

Why 3: Order not for influencer referral
Fix: Use referral link with ?ref=CODE parameter
```

### Orders Not Showing in Admin
```
Why: Data needs refresh or orders not saved
Fix:
  1. Click Refresh button on page
  2. Check Recent Sales section on Dashboard
  3. If still nothing: process a test order first
  4. Wait 3 seconds and refresh
```

### PDF Not Downloading
```
Why 1: Browser popup blocker enabled
Fix: Allow popups for this website in browser settings

Why 2: PDF generation failed
Fix:
  1. Check customer data is complete
  2. Try again with valid email format
  3. Check browser console for errors

Why 3: Amount is 0 or invalid
Fix:
  1. Payment amount must be valid number
  2. Check service price is set
  3. Check discount calculation
```

---

## Testing Checklist

✅ **Order with Real Customer Data**
- [ ] Process payment with customer name filled
- [ ] Check Dashboard for customer name within 3 seconds
- [ ] Verify Sales page shows customer email
- [ ] Check Commission ledger has customer details

✅ **Commission Calculation**
- [ ] Note influencer commission rate (e.g., 25%)
- [ ] Payment amount (e.g., ₹8,000)
- [ ] Expected commission: 8,000 × 25 ÷ 100 = ₹2,000
- [ ] Check Commission ledger shows ₹2,000
- [ ] Check Commissions stats: Total Commission = ₹2,000

✅ **PDF Invoice**
- [ ] Complete a payment
- [ ] PDF should auto-download
- [ ] Check PDF has customer name + amount
- [ ] Check date and invoice number
- [ ] Check service details included

✅ **Admin Rate Change**
- [ ] Note current influencer rate
- [ ] Change rate to different value (e.g., 20 → 30)
- [ ] Process new payment (same service, same amount)
- [ ] New commission should reflect new rate
- [ ] Old commissions remain unchanged

---

## Customer Invoice Example

After payment, customer receives PDF:

```
┌─────────────────────────────────────────────┐
│           IMPACTFUL PITCH                   │
│         TAX INVOICE                         │
├─────────────────────────────────────────────┤
│ BILL TO:                                    │
│ Rajesh Kumar                                │
│ rajesh@email.com                            │
│ 9876543210                                  │
├─────────────────────────────────────────────┤
│ SERVICE: Career Transformation              │
│ QUANTITY: 1                                 │
│ RATE: ₹8,000                                │
├─────────────────────────────────────────────┤
│ Sub Total:              ₹8,000              │
│ 18% GST:                ₹1,440              │
│ TOTAL:                  ₹9,440              │
├─────────────────────────────────────────────┤
│ Payment Method: UPI/Card                    │
│ Transaction ID: TXN-xxxxx                   │
└─────────────────────────────────────────────┘
```

---

## Need Help?

### I want to:
- **Change commission rate** → Admin → Influencers → Edit → Commission Rate
- **See all orders with customers** → Admin → Sales page
- **Export commission data** → Admin → Commissions → Export CSV/Excel
- **Check real-time analytics** → Admin → Analytics (auto-refreshes)
- **View commission ledger** → Admin → Commissions → Ledger tab
- **Mark commission as paid** → Admin → Commissions → Action button

### Resources:
- Commission page: `Admin → Commissions` (full details + customer names)
- Analytics page: `Admin → Analytics` (real revenue, orders, customers)
- Sales page: `Admin → Sales` (complete order history)
- Dashboard: First page on login (quick stats + recent sales)

---

**System Status:** ✅ FULLY OPERATIONAL
**Last Verified:** March 27, 2026
**All Features Working:** Real data, accurate commissions, PDF generation, auto-updates
