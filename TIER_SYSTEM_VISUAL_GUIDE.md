# Tier-Based Commission System - Visual Summary

## System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                 CUSTOMER PURCHASES SERVICE                              │
│                    (Order Amount: ₹100,000)                             │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              SYSTEM IDENTIFIES INFLUENCER REFERRER                        │
│         (Who brought this customer? Example: Katha Pawale)               │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│         GET INFLUENCER'S TOTAL CUSTOMER COUNT                            │
│    From all their previous orders (via email deduplication)              │
│                                                                           │
│    Query: How many unique customers has Katha brought total?             │
│    Answer: 10 customers (including this new order)                       │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              DETERMINE TIER (10 customers → GOLD TIER)                    │
│                                                                           │
│              0-4 customers  →  STARTER TIER                              │
│              5-9 customers  →  RISING STAR TIER                          │
│              10-14 customers → GOLD TIER ← (CURRENT)                    │
│              15-24 customers → PLATINUM TIER                             │
│              25+ customers  →  DIAMOND TIER                              │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│         APPLY TIER RATES (GOLD TIER = 20% + 5% BONUS)                   │
│                                                                           │
│    Base Commission Rate:     20%                                         │
│    Tier Bonus:              +5%                                          │
│    ───────────────────────────────                                       │
│    Final Commission Rate:    25%                                         │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│           CALCULATE COMMISSION AMOUNT                                     │
│                                                                           │
│   Commission = Order Amount × Final Rate                                 │
│             = ₹100,000 × 25%                                             │
│             = ₹25,000                                                    │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│           RECORD COMMISSION WITH ALL DETAILS                             │
│                                                                           │
│   ID:              COMM-1770994841329                                    │
│   Influencer:      Katha Pawale                                          │
│   Order Amount:    ₹100,000                                              │
│   Tier:            GOLD TIER                                             │
│   Base Rate:       20%                                                   │
│   Bonus Rate:      5%                                                    │
│   Final Rate:      25%                                                   │
│   Commission:      ₹25,000                                               │
│   Customers Brought: 10                                                  │
│   Status:          Pending Payment                                       │
└─────────────────────────────────────────────────────────────────────────┘
```

## Tier Progression Example

```
Timeline of Influencer Success (Katha Pawale)

┌────────────────────────────────────────────────────────────────┐
│ MONTH 1: 3 Customers Brought                                   │
├────────────────────────────────────────────────────────────────┤
│ Tier: STARTER (10% + 0% bonus)                                │
│ Order: ₹100,000 → Commission: ₹10,000                          │
│                                                                 │
│ Breakdown:                                                      │
│   Base Rate:   10%                                             │
│   Bonus:       0%                                              │
│   TOTAL:       10% = ₹10,000                                   │
└────────────────────────────────────────────────────────────────┘
                           │
                           │ (Brings 3 more customers)
                           ▼
┌────────────────────────────────────────────────────────────────┐
│ MONTH 2: 6 Customers Total (TIER UPGRADE!)                    │
├────────────────────────────────────────────────────────────────┤
│ Tier: RISING STAR (15% + 2% bonus)                             │
│ Order: ₹100,000 → Commission: ₹17,000  (↑7% MORE!)            │
│                                                                 │
│ Breakdown:                                                      │
│   Base Rate:   15%                                             │
│   Bonus:       +2%                                             │
│   TOTAL:       17% = ₹17,000                                   │
│                                                                 │
│ ✨ Gets +2% bonus just for reaching 5 customers!              │
└────────────────────────────────────────────────────────────────┘
                           │
                           │ (Brings 4 more customers)
                           ▼
┌────────────────────────────────────────────────────────────────┐
│ MONTH 3: 10 Customers Total (ANOTHER TIER UPGRADE!)           │
├────────────────────────────────────────────────────────────────┤
│ Tier: GOLD (20% + 5% bonus)                                    │
│ Order: ₹100,000 → Commission: ₹25,000  (↑8% MORE!)            │
│                                                                 │
│ Breakdown:                                                      │
│   Base Rate:   20%                                             │
│   Bonus:       +5%                                             │
│   TOTAL:       25% = ₹25,000                                   │
│                                                                 │
│ ✨ Gets +5% bonus just for reaching 10 customers!             │
└────────────────────────────────────────────────────────────────┘
                           │
                           │ (Brings 5 more customers)
                           ▼
┌────────────────────────────────────────────────────────────────┐
│ MONTH 4: 15 Customers Total (PLATINUM TIER!)                  │
├────────────────────────────────────────────────────────────────┤
│ Tier: PLATINUM (25% + 8% bonus)                                │
│ Order: ₹100,000 → Commission: ₹33,000  (↑8% MORE!)            │
│                                                                 │
│ Breakdown:                                                      │
│   Base Rate:   25%                                             │
│   Bonus:       +8%                                             │
│   TOTAL:       33% = ₹33,000                                   │
│                                                                 │
│ ✨ Gets +8% bonus just for reaching 15 customers!             │
└────────────────────────────────────────────────────────────────┘
                           │
                           │ (Brings 10 more customers)
                           ▼
┌────────────────────────────────────────────────────────────────┐
│ MONTH 5: 25 Customers Total (DIAMOND TIER!)                   │
├────────────────────────────────────────────────────────────────┤
│ Tier: DIAMOND (30% + 12% bonus)                                │
│ Order: ₹100,000 → Commission: ₹42,000  (↑9% MORE!)            │
│                                                                 │
│ Breakdown:                                                      │
│   Base Rate:   30%                                             │
│   Bonus:       +12%                                            │
│   TOTAL:       42% = ₹42,000                                   │
│                                                                 │
│ ✨ Gets +12% bonus - HIGHEST TIER REACHED!                    │
└────────────────────────────────────────────────────────────────┘

TOTAL EARNINGS IN 5 MONTHS:
₹10,000 + ₹17,000 + ₹25,000 + ₹33,000 + ₹42,000 = ₹127,000
(From just 5 orders of ₹100,000 each!)
```

## Real Data Example from Orders Table

```
Order 1: ORD-1771572446838
├─ Customer: driti (summeghapawale564@gmail.com)
├─ Service: Pitch Deck Creation
├─ Amount: ₹44,999
├─ Influencer: Startup Guru
├─ Customer Count at Order: 1
├─ Tier: STARTER TIER
├─ Base Rate: 10% + Bonus: 0% = 10%
└─ Commission: ₹4,499

Order 2: ORD-1771000391631
├─ Customer: driti (summeghapawale564@gmail.com) [SAME CUSTOMER]
├─ Service: Pitch Deck Creation
├─ Amount: ₹39,999
├─ Influencer: Katha Pawale
├─ Customer Count at Order: 2
├─ Tier: STARTER TIER
├─ Base Rate: 10% + Bonus: 0% = 10%
└─ Commission: ₹3,999

Order 3: ORD-1770998269424
├─ Customer: driti (summeghapawale564@gmail.com) [SAME CUSTOMER]
├─ Service: Pitch Deck Creation
├─ Amount: ₹39,999
├─ Influencer: Katha Pawale
├─ Customer Count at Order: 3
├─ Tier: STARTER TIER
├─ Base Rate: 10% + Bonus: 0% = 10%
└─ Commission: ₹3,999

[More orders from other customers...]

Order 12: (When Katha brings 10th unique customer)
├─ Customer: NEW EMAIL
├─ Amount: ₹50,000
├─ Influencer: Katha Pawale
├─ Customer Count at Order: 10 ✨ TIER UPGRADE!
├─ Tier: GOLD TIER
├─ Base Rate: 20% + Bonus: 5% = 25%
└─ Commission: ₹12,500 (vs ₹5,000 at starter tier)
```

## System Benefits

✅ **Incentivizes Growth**: More customers = Higher commissions
✅ **Transparent**: Shows base rate, bonus, and total clearly  
✅ **Fair**: Everyone starts at same rate, earns bonuses by bringing customers
✅ **Automatic**: No manual tier updates needed
✅ **Historical**: Each commission records the tier at that moment
✅ **Real-time**: Customers can see their earning potential

## Key Implementation Details

- **Customer Deduplication**: Uses email to identify unique customers
- **Tier Calculation**: Automatic based on ALL previous customers brought
- **Real-time Updates**: As soon as a 10th customer is added, next order uses GOLD tier (25%)
- **Storage**: Full tier info stored with each commission (baseRate, bonusRate, tier, customerCount)
- **Export**: CSV exports include all tier information for records
