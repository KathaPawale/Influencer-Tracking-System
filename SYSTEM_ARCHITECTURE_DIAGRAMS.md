# 🎨 SYSTEM ARCHITECTURE DIAGRAMS

## 1️⃣ Complete System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    INFLUENCER TRACKING SYSTEM                             │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  INFLUENCERS (With Unique IDs)                                  │  │
│  │  ────────────────────────────────────────────────────           │  │
│  │  ID: 1      ID: 2           ID: 3            ID: 4+            │  │
│  │  Katha      Shark Tank      Startup Guru     Add More...       │  │
│  │  code:      code:           code:                              │  │
│  │  KATHA      SHARK20         DEAL10                              │  │
│  └──────────┬──────────────────┬───────────────────┬────────────────┘  │
│             │                  │                   │                   │
│             │ creates          │ creates           │ creates           │
│             ↓                  ↓                   ↓                   │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  COUPONS & REFERRAL CODES                                       │  │
│  │  ════════════════════════════════════                           │  │
│  │  KATHA-PITCH (influencerId: 1) → Pitch Deck                 │  │
│  │  KATHA-FIN (influencerId: 1)   → Financial Model             │  │
│  │  KATHA-ALL (influencerId: 1)   → ALL SERVICES               │  │
│  │                                                                  │  │
│  │  SHARK20 (influencerId: 2)       → Pitch Deck                 │  │
│  │  DEAL10 (influencerId: 3)        → ALL SERVICES               │  │
│  └──────────┬──────────────────────────────────────────────────────┘  │
│             │                                                         │
│             │ applies to                                              │
│             ↓                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  SERVICES (Customers Purchase)                                  │  │
│  │  ═══════════════════════════════════                            │  │
│  │  ✓ Pitch Deck Creation (₹49,999)                              │  │
│  │  ✓ Financial Model (₹39,999)                                   │  │
│  │  ✓ Valuation Report (₹29,999)                                  │  │
│  │  ✓ Consulting Session (₹50,000)                                │  │
│  │  ✓ Bundle Package (₹100,000)                                   │  │
│  └──────────┬──────────────────────────────────────────────────────┘  │
│             │                                                         │
│             │ customer buys using coupon                              │
│             ↓                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  COMMISSION CALCULATION                                         │  │
│  │  ══════════════════════════════                                 │  │
│  │  1. Customer applies coupon KATHA-PITCH                      │  │
│  │  2. Find: influencerId = "1"                                    │  │
│  │  3. Count: How many customers did ID 1 bring? = 12            │  │
│  │  4. Get tier: 12 referrals = GOLD (20% + 5%)                  │  │
│  │  5. Calculate: ₹50,000 × 25% = ₹12,500 commission             │  │
│  │  6. Award: Add ₹12,500 to Katha's account                   │  │
│  └──────────┬──────────────────────────────────────────────────────┘  │
│             │                                                         │
│             │ real-time sync broadcast                                │
│             ↓                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  DASHBOARDS (Real-Time)                                        │  │
│  │  ═══════════════════════════════════════                        │  │
│  │  📊 Influencer Dashboard: Shows Katha                        │  │
│  │     - Earnings: ₹93,750 (updated!)                             │  │
│  │     - Tier: GOLD (20% + 5%)                                    │  │
│  │     - Next goal: need 3 more referrals → PLATINUM              │  │
│  │     - Recent orders list                                        │  │
│  │                                                                  │  │
│  │  📊 Admin Dashboard: View All                                  │  │
│  │     - Katha (ID 1): ₹93,750                                  │  │
│  │     - Shark (ID 2): ₹67,500                                    │  │
│  │     - Guru (ID 3): ₹45,000                                     │  │
│  │     - Service breakdown                                         │  │
│  │     - Per-tier analytics                                        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2️⃣ Commission Tier System

```
┌────────────────────────────────────────────────────────────────┐
│                  COMMISSION TIER PYRAMID                       │
│                                                                │
│                                                                │
│                          💎 DIAMOND                           │
│                        25+ referrals                          │
│                      30% + 12% = 42%                          │
│                    ₹42,000 per ₹1,00,000 order               │
│                                                                │
│                   ♛ PLATINUM                                  │
│                  15-24 referrals                              │
│                25% + 8% = 33%                                 │
│              ₹33,000 per ₹1,00,000 order                     │
│                                                                │
│                ⭐ GOLD                                         │
│               10-14 referrals              YOUR QUESTION:   │
│             20% + 5% = 25%            Can one influencer    │
│           ₹25,000 per ₹1,00,000 order  promote multiple      │
│                                           services?           │
│              🌟 RISING STAR                                   │
│             5-9 referrals            ANSWER: YES! ✅         │
│           15% + 2% = 17%             Multiple coupons per    │
│         ₹17,000 per ₹1,00,000 order  influencer (ID tracks) │
│                                                                │
│            ✨ STARTER                                          │
│           0-4 referrals                                       │
│              10%                                               │
│         ₹10,000 per ₹1,00,000 order                           │
│                                                                │
└────────────────────────────────────────────────────────────────┘

Key Point: Higher volume = Higher commission rate automatically!
```

---

## 3️⃣ Multi-Service Promotion Pattern

```
┌─────────────────────────────────────────────────────────────────┐
│  INFLUENCER: ID 1 (Katha Bhavsar)                            │
│  ═══════════════════════════════════════════════════════════════│
│                                                                  │
│  Strategy A: Multiple Coupons (Track per Service)             │
│  ─────────────────────────────────────────────────────         │
│                                                                  │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐   │
│  │ KATHA-PITCH   │  │ KATHA-FIN     │  │ KATHA-VAL  │   │
│  │ influencerId: 1 │  │ influencerId: 1 │  │ influencerId: 1│   │
│  │ → Pitch Deck    │  │ → Financial     │  │ → Valuation  │   │
│  │ → 20% discount  │  │ → 20% discount  │  │ → 20% off    │   │
│  │ Reads: People   │  │ Reads: Finance  │  │ Reads: How   │   │
│  │ interested in   │  │ interested in   │  │ much is      │   │
│  │ presentations   │  │ projections     │  │ my startup   │   │
│  └────────────┬────┘  └────────────┬────┘  └──────────┬───┘   │
│               │                    │                   │        │
│          Apply to            Apply to            Apply to      │
│               ↓                    ↓                   ↓        │
│        PITCH DECK SALES     FINANCIAL SALES    VALUATION SALES│
│        Analytic: ???        Analytic: ???      Analytic: ???   │
│                                                                  │
│  Strategy B: Universal Coupon (Simple)                         │
│  ────────────────────────────────────                          │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐     │
│  │ KATHA                                              │     │
│  │ influencerId: 1                                      │     │
│  │ → ALL SERVICES                                       │     │
│  │ → Works on everything                               │     │
│  │ One code, many uses                                 │     │
│  └────────────┬─────────────────────────────────────────┘     │
│               │                                                 │
│          Apply to ALL                                          │
│               ↓                                                 │
│    ┌──────────────────┬─────────────────┬──────────────┐      │
│    ↓                  ↓                 ↓              ↓       │
│  PITCH         FINANCIAL        VALUATION        CONSULTING   │
│  ✓             ✓                ✓               ✓             │
│                                                                  │
│  Result: 1 Influencer (ID 1) can promote ALL services! 🎯    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4️⃣ Unique ID Tracking Flow

```
┌──────────────────────────────────────────────────────────────┐
│  HOW UNIQUE IDs ENSURE CORRECT COMMISSION TRACKING          │
│                                                               │
│  Step 1: Influencer is created                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Influencer {                                        │   │
│  │   id: 1           ← UNIQUE IDENTIFIER              │   │
│  │   name: "Katha"                                   │   │
│  │   code: "KATHA"                                   │   │
│  │ }                                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  Step 2: Influencer creates coupon                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Coupon {                                            │   │
│  │   code: "KATHA-PITCH"                             │   │
│  │   influencerId: "1"  ← REFERENCES INFLUENCER ID    │   │
│  │   discount: 20%                                     │   │
│  │ }                                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  Step 3: Customer uses coupon at checkout                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Checkout Request {                                  │   │
│  │   coupon: "KATHA-PITCH"                          │   │
│  │   customer: {email, phone, address}                │   │
│  │   orderAmount: ₹50,000                             │   │
│  │ }                                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                 ↓                                             │
│  Step 4: System looks up coupon                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Found: influencerId = "1"                           │   │
│  │ Find influencer: Katha (ID 1)                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                 ↓                                             │
│  Step 5: Get influencer's referral count                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ getCouponsForInfluencer(1).length = 12             │   │
│  │ Katha has brought 12 customers                   │   │
│  │ Tier: GOLD (20% + 5%)                              │   │
│  └─────────────────────────────────────────────────────┘   │
│                 ↓                                             │
│  Step 6: Calculate commission                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Commission = ₹50,000 × 25% = ₹12,500               │   │
│  │ Store: {                                            │   │
│  │   influencerId: 1,  ← ONLY ID 1 GETS CREDIT       │   │
│  │   amount: 12500,                                    │   │
│  │   tier: "GOLD",                                     │   │
│  │   timestamp: now                                    │   │
│  │ }                                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                 ↓                                             │
│  Step 7: Update dashboard (real-time)                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Katha's Dashboard (ID 1):                        │   │
│  │ Total Earnings: ₹93,750 (updated!)                │   │
│  │ ✨ Real-time sync broadcast triggered              │   │
│  │ All open dashboards refresh instantly              │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  Result: Unique ID = No confusion, perfect tracking! ✓      │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## 5️⃣ Data Relationships

```
                           ┌─────────────────┐
                           │  INFLUENCER     │
                           │  ═════════════  │
                           │  id: number     │ ← UNIQUE
                           │  name: string   │
                           │  code: string   │
                           │  email: string  │
                           └────────┬────────┘
                                    │
                         has_many (many coupons)
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ↓                               ↓
          ┌─────────────────┐            ┌─────────────────┐
          │ COUPON          │            │ COUPON          │
          │ ═══════════════ │            │ ═══════════════ │
          │ id: string      │            │ id: string      │
          │ code: string    │            │ code: string    │
          │ influencerId: 1 │            │ influencerId: 1 │
          │ applicable      │            │ applicable      │
          │ Services: [     │            │ Services: [     │
          │  "pitch-deck"   │            │  "financial"    │
          │ ]               │            │ ]               │
          │ discount: 20%   │            │ discount: 20%   │
          └────┬────────────┘            └────┬────────────┘
               │                              │
         applies to                    applies to
               │                              │
               ↓                              ↓
        ┌─────────────────┐          ┌─────────────────┐
        │  SERVICE        │          │  SERVICE        │
        │  ═════════════  │          │  ═════════════  │
        │  id: "pitch-"  │          │  id: "finan-"  │
        │  name: "Pitch" │          │  name: "Fin"   │
        │  price: 49999  │          │  price: 39999  │
        └────┬───────────┘          └────┬───────────┘
             │                           │
        ordered_by                  ordered_by
             │                           │
             ↓                           ↓
        ┌─────────────────┐          ┌─────────────────┐
        │  CUSTOMER       │          │  CUSTOMER       │
        │  ═════════════  │          │  ═════════════  │
        │  email: string  │          │  email: string  │
        │  phone: string  │          │  phone: string  │
        │  used_coupon:   │          │  used_coupon:   │
        │  "KATHA-"    │          │  "KATHA-"    │
        │  order_amount:  │          │  order_amount:  │
        │  ₹50,000        │          │  ₹39,999        │
        └─────────────────┘          └─────────────────┘
```

---

## 6️⃣ File Dependencies

```
┌────────────────────────────────────────────────────────────┐
│  DATA LAYER (Storage)                                      │
├────────────────────────────────────────────────────────────┤
│  ✓ influencerStore.ts       (influencers with ID)         │
│  ✓ servicesStore.ts         (service offerings)            │
│  ✓ couponsStore.ts          (coupons with influencerId)   │
│  ✓ dataSync.ts              (real-time broadcasts)        │
└─────────────────────┬────────────────────────────────────┘
                      │
                imports
                      │
┌─────────────────────↓────────────────────────────────────┐
│  LOGIC LAYER (Business Rules)                            │
├──────────────────────────────────────────────────────────┤
│  ✓ commissionCalculator.ts                               │
│    └── depends on: referral count by influencer ID       │
│                                                            │
│  ✓ influencerServiceRelationship.ts                      │
│    └── depends on: influencerStore, servicesStore       │
└─────────────────────┬────────────────────────────────────┘
                      │
                imports
                      │
┌─────────────────────↓────────────────────────────────────┐
│  PRESENTATION LAYER (UI Components)                      │
├──────────────────────────────────────────────────────────┤
│  ✓ InfluencerCommissionDashboard.tsx                    │
│    └── uses: commissionCalculator                        │
│                                                            │
│  ✓ TierChartComponent.tsx                                │
│    └── uses: commissionCalculator                        │
│                                                            │
│  ✓ InfluencerServiceManager.tsx                          │
│    └── uses: influencerServiceRelationship               │
└─────────────────────┬────────────────────────────────────┘
                      │
                used_in
                      │
┌─────────────────────↓────────────────────────────────────┐
│  PAGE INTEGRATION (Where components are used)            │
├──────────────────────────────────────────────────────────┤
│  ✓ Checkout.tsx                                          │
│    └── imports & uses: commissionCalculator              │
│                                                            │
│  ✓ InfluencerDashboard.tsx                               │
│    └── imports & uses: InfluencerCommissionDashboard    │
│                                                            │
│  ✓ AdminDashboard.tsx                                    │
│    └── imports & uses: InfluencerServiceManager         │
│                                                            │
│  ✓ Services.tsx (or landing page)                        │
│    └── imports & uses: TierChartComponent               │
└──────────────────────────────────────────────────────────┘
```

---

## 7️⃣ Tier Progression Visual

```
Your Question: "Can one influencer promote 10-15 people?"

Answer: YES! And here's what happens:

Month 1: 0-4 Customers        Month 2: 5-9 Customers
━━━━━━━━━━━━━━━━━━━━━         ━━━━━━━━━━━━━━━━━━
📊 Tier: STARTER             📊 Tier: RISING STAR
📈 Commission: 10%           📈 Commission: 17%
💰 Per ₹1,00,000: ₹10,000    💰 Per ₹1,00,000: ₹17,000
📝 Status: Just starting      📝 Status: Building momentum
   
                              ↓
                              
Month 3: 10-14 Customers     Month 4: 15-24 Customers
━━━━━━━━━━━━━━━━━━━━━━━     ━━━━━━━━━━━━━━━━━━━━━━━
📊 Tier: GOLD ⭐            📊 Tier: PLATINUM ♛
📈 Commission: 25%           📈 Commission: 33%
💰 Per ₹1,00,000: ₹25,000    💰 Per ₹1,00,000: ₹33,000
📝 Status: ✅ YOUR QUESTION! 📝 Status: Elite performer
   (10-15 people brought)
   💡 Earn ₹25,000 per order!
   
                              ↓
                              
Month 5: 25+ Customers
━━━━━━━━━━━━━━━━━━━━━
📊 Tier: DIAMOND 💎
📈 Commission: 42%
💰 Per ₹1,00,000: ₹42,000
📝 Status: TOP PERFORMER
   💡 Earn ₹42,000 per order!
   (4.2x more than Starter!)

Progression: 10→15→20→25+
Each step: Automatic tier upgrade
Each tier: Higher commission rate
Motivation: Visual progress dashboard
```

---

**All diagrams created! Your system is complete.** ✓

For more details, see:
- QUICK_REFERENCE.md
- SYSTEM_SUMMARY.md
- INFLUENCER_SYSTEM_VISUAL_SUMMARY.md
