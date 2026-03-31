// Commission Calculator with Volume-Based Tiers
// When influencer brings 10-15+ people, they get higher commission

import { Influencer } from './influencerStore';

/**
 * Commission tier definition
 * Based on total number of referrals brought by influencer
 */
export interface CommissionTier {
  name: string;                    // e.g., "Bronze", "Silver", "Gold", "Platinum"
  minReferrals: number;           // Minimum referrals needed
  maxReferrals: number;           // Maximum referrals for this tier (or Infinity)
  commissionRate: number;         // Commission percentage (e.g., 15%)
  description: string;            // e.g., "10-15 successful referrals"
  bonus?: number;                 // Extra bonus percentage
  color?: string;                 // For UI display
}

/**
 * Define commission tiers based on referral volume
 * More people = Higher commission!
 */
export const COMMISSION_TIERS: CommissionTier[] = [
  {
    name: 'Starter',
    minReferrals: 0,
    maxReferrals: 4,
    commissionRate: 10,
    bonus: 0,
    description: '0-4 referrals',
    color: 'bg-gray-100 text-gray-800',
  },
  {
    name: 'Rising Star',
    minReferrals: 5,
    maxReferrals: 9,
    commissionRate: 15,
    bonus: 2,
    description: '5-9 referrals → 15% + 2% bonus',
    color: 'bg-blue-100 text-blue-800',
  },
  {
    name: 'Gold',
    minReferrals: 10,
    maxReferrals: 14,
    commissionRate: 20,
    bonus: 5,
    description: '10-14 referrals → 20% + 5% bonus',
    color: 'bg-yellow-100 text-yellow-800',
  },
  {
    name: 'Platinum',
    minReferrals: 15,
    maxReferrals: 24,
    commissionRate: 25,
    bonus: 8,
    description: '15-24 referrals → 25% + 8% bonus',
    color: 'bg-purple-100 text-purple-800',
  },
  {
    name: 'Diamond',
    minReferrals: 25,
    maxReferrals: Infinity,
    commissionRate: 30,
    bonus: 12,
    description: '25+ referrals → 30% + 12% bonus',
    color: 'bg-pink-100 text-pink-800',
  },
];

/**
 * Visible tiers for UI display (excludes Starter and Rising Star)
 */
export const VISIBLE_COMMISSION_TIERS: CommissionTier[] = COMMISSION_TIERS.filter(
  (tier) => !['Starter', 'Rising Star'].includes(tier.name)
);

/**
 * Get commission tier based on number of referrals
 * @param totalReferrals - Total number of people influencer brought
 */
export const getCommissionTier = (totalReferrals: number): CommissionTier => {
  return (
    COMMISSION_TIERS.find(
      (tier) =>
        totalReferrals >= tier.minReferrals &&
        totalReferrals <= tier.maxReferrals
    ) || COMMISSION_TIERS[0]
  );
};

/**
 * Calculate commission for an influencer based on referral volume
 * @param orderAmount - Amount of single order
 * @param totalReferrals - Total successful referrals by this influencer
 * @returns Commission amount for this order
 */
export const calculateCommissionForOrder = (
  orderAmount: number,
  totalReferrals: number
): CommissionCalculation => {
  const tier = getCommissionTier(totalReferrals);

  // Base commission
  const baseCommission = (orderAmount * tier.commissionRate) / 100;

  // Bonus commission (extra for high volume)
  const bonusCommission = (orderAmount * (tier.bonus || 0)) / 100;

  // Total commission
  const totalCommission = baseCommission + bonusCommission;

  return {
    orderAmount,
    tier: tier.name,
    tierLevel: COMMISSION_TIERS.indexOf(tier),
    baseCommissionRate: tier.commissionRate,
    bonusRate: tier.bonus || 0,
    baseCommission: Math.round(baseCommission),
    bonusCommission: Math.round(bonusCommission),
    totalCommission: Math.round(totalCommission),
    totalReferrals,
    nextTierReferrals: tier.maxReferrals === Infinity ? null : tier.maxReferrals + 1,
    referralsUntilNextTier:
      tier.maxReferrals === Infinity ? null : tier.maxReferrals + 1 - totalReferrals,
  };
};

/**
 * Calculate total commission for multiple orders by same influencer
 * @param orders - Array of order amounts
 * @param totalReferrals - Total successful referrals
 */
export const calculateTotalCommission = (
  orders: number[],
  totalReferrals: number
): TotalCommissionCalculation => {
  const tier = getCommissionTier(totalReferrals);
  const totalOrderAmount = orders.reduce((sum, amount) => sum + amount, 0);

  const baseCommission = (totalOrderAmount * tier.commissionRate) / 100;
  const bonusCommission = (totalOrderAmount * (tier.bonus || 0)) / 100;
  const totalCommission = baseCommission + bonusCommission;

  const orderBreakdown = orders.map((amount) =>
    calculateCommissionForOrder(amount, totalReferrals)
  );

  return {
    totalOrderAmount: Math.round(totalOrderAmount),
    totalOrders: orders.length,
    tier: tier.name,
    commissionRate: tier.commissionRate,
    bonusRate: tier.bonus || 0,
    totalBaseCommission: Math.round(baseCommission),
    totalBonusCommission: Math.round(bonusCommission),
    totalCommission: Math.round(totalCommission),
    averageOrderValue: Math.round(totalOrderAmount / orders.length),
    totalReferrals,
    orderBreakdown,
  };
};

/**
 * Compare what influencer would earn at different tiers
 * Shows incentive to bring more people
 */
export const showCommissionComparison = (
  orderAmount: number
): CommissionComparison[] => {
  return COMMISSION_TIERS.map((tier) => ({
    tier: tier.name,
    referralRange: {
      min: tier.minReferrals,
      max: tier.maxReferrals === Infinity ? '∞' : tier.maxReferrals,
    },
    commissionRate: tier.commissionRate,
    bonusRate: tier.bonus || 0,
    totalRate: tier.commissionRate + (tier.bonus || 0),
    commission: Math.round(orderAmount * (tier.commissionRate + (tier.bonus || 0)) / 100),
    customerDiscount: `Same for all (20%)`,
  }));
};

/**
 * Predict future earnings at different referral levels
 * For influencer motivation dashboard
 */
export const projectedEarnings = (
  averageOrderValue: number,
  currentReferrals: number
): ProjectedEarning[] => {
  const scenarios: number[] = [5, 10, 15, 20, 25];

  return scenarios.map((referrals) => {
    const newCustomers = referrals - currentReferrals;
    const calculation = calculateTotalCommission(
      Array(newCustomers).fill(averageOrderValue),
      referrals
    );

    return {
      targetReferrals: referrals,
      newCustomersNeeded: newCustomers,
      tier: calculation.tier,
      projectedTotalEarnings: calculation.totalCommission,
      earningsPerOrder: calculation.totalCommission / newCustomers,
      commissionRate: `${calculation.commissionRate + (calculation.bonusRate || 0)}%`,
    };
  });
};

/**
 * Get next tier threshold for influencer
 * Shows what they need to achieve to get higher commission
 */
export const getNextTierThreshold = (currentReferrals: number) => {
  const currentTier = getCommissionTier(currentReferrals);
  const currentTierIndex = COMMISSION_TIERS.indexOf(currentTier);

  if (currentTierIndex === COMMISSION_TIERS.length - 1) {
    // Already at highest tier
    return {
      currentTier: currentTier.name,
      isMaxTier: true,
      message: `🌟 You're at the highest tier! Keep bringing customers!`,
    };
  }

  const nextTier = COMMISSION_TIERS[currentTierIndex + 1];
  const referralsNeeded = nextTier.minReferrals - currentReferrals;
  const commissionIncrease =
    nextTier.commissionRate - currentTier.commissionRate +
    ((nextTier.bonus || 0) - (currentTier.bonus || 0));

  return {
    currentTier: currentTier.name,
    nextTier: nextTier.name,
    currentReferrals,
    nextTierAt: nextTier.minReferrals,
    referralsNeeded,
    currentCommission: currentTier.commissionRate + (currentTier.bonus || 0),
    nextCommission: nextTier.commissionRate + (nextTier.bonus || 0),
    commissionIncrease,
    message: `Bring ${referralsNeeded} more customers to reach ${nextTier.name} (${nextTier.commissionRate + (nextTier.bonus || 0)}% commission!)`,
  };
};

// ===== TYPE DEFINITIONS =====

export interface CommissionCalculation {
  orderAmount: number;
  tier: string;
  tierLevel: number;
  baseCommissionRate: number;
  bonusRate: number;
  baseCommission: number;
  bonusCommission: number;
  totalCommission: number;
  totalReferrals: number;
  nextTierReferrals: number | null;
  referralsUntilNextTier: number | null;
}

export interface TotalCommissionCalculation {
  totalOrderAmount: number;
  totalOrders: number;
  tier: string;
  commissionRate: number;
  bonusRate: number;
  totalBaseCommission: number;
  totalBonusCommission: number;
  totalCommission: number;
  averageOrderValue: number;
  totalReferrals: number;
  orderBreakdown: CommissionCalculation[];
}

export interface CommissionComparison {
  tier: string;
  referralRange: {
    min: number;
    max: number | string;
  };
  commissionRate: number;
  bonusRate: number;
  totalRate: number;
  commission: number;
  customerDiscount: string;
}

export interface ProjectedEarning {
  targetReferrals: number;
  newCustomersNeeded: number;
  tier: string;
  projectedTotalEarnings: number;
  earningsPerOrder: number;
  commissionRate: string;
}

// ===== EXAMPLE USAGE =====

/**
 * EXAMPLE 1: Calculate commission for single order
 */
export function exampleSingleOrder() {
  console.log('=== EXAMPLE 1: Single Order ===');

  const orderAmount = 100000; // ₹1,00,000
  const totalReferrals = 12; // Influencer brought 12 people

  const commission = calculateCommissionForOrder(orderAmount, totalReferrals);

  console.log(`Order Amount: ₹${commission.orderAmount.toLocaleString('en-IN')}`);
  console.log(`Tier: ${commission.tier} (Referrals: ${commission.totalReferrals})`);
  console.log(`Base Commission: ${commission.baseCommissionRate}% = ₹${commission.baseCommission.toLocaleString('en-IN')}`);
  console.log(`Bonus (Volume): ${commission.bonusRate}% = ₹${commission.bonusCommission.toLocaleString('en-IN')}`);
  console.log(`Total Commission: ₹${commission.totalCommission.toLocaleString('en-IN')}`);
  console.log(`Next tier at: ${commission.nextTierReferrals} referrals`);
  console.log(`Referrals until next tier: ${commission.referralsUntilNextTier}\n`);
}

/**
 * EXAMPLE 2: Calculate total commission for multiple orders
 */
export function exampleMultipleOrders() {
  console.log('=== EXAMPLE 2: Multiple Orders ===');

  const orders = [50000, 100000, 75000, 150000]; // 4 customers
  const totalReferrals = 12; // Influencer brought 12 people total

  const total = calculateTotalCommission(orders, totalReferrals);

  console.log(`Total Order Amount: ₹${total.totalOrderAmount.toLocaleString('en-IN')}`);
  console.log(`Total Orders: ${total.totalOrders}`);
  console.log(`Tier: ${total.tier} (Referrals: ${total.totalReferrals})`);
  console.log(`Commission Rate: ${total.commissionRate}%`);
  console.log(`Bonus Rate: ${total.bonusRate}%`);
  console.log(`Base Commission: ₹${total.totalBaseCommission.toLocaleString('en-IN')}`);
  console.log(`Bonus Commission: ₹${total.totalBonusCommission.toLocaleString('en-IN')}`);
  console.log(`Total Commission: ₹${total.totalCommission.toLocaleString('en-IN')}\n`);
}

/**
 * EXAMPLE 3: Show tier comparison
 */
export function exampleTierComparison() {
  console.log('=== EXAMPLE 3: Tier Comparison ===');
  console.log('If one customer buys ₹1,00,000:\n');

  const comparison = showCommissionComparison(100000);

  comparison.forEach((row) => {
    console.log(
      `${row.tier.padEnd(15)} (${row.referralRange.min}-${row.referralRange.max}): ₹${row.commission.toLocaleString('en-IN')} commission`
    );
  });
  console.log();
}

/**
 * EXAMPLE 4: Show next tier threshold
 */
export function exampleNextTier() {
  console.log('=== EXAMPLE 4: Next Tier Threshold ===\n');

  const scenarios = [2, 5, 12, 20];

  scenarios.forEach((referrals) => {
    const threshold = getNextTierThreshold(referrals);
    console.log(`Current: ${referrals} referrals`);
    console.log(`  ${threshold.message}`);
    if (!threshold.isMaxTier && 'commissionIncrease' in threshold) {
      console.log(
        `  Commission increase: +${threshold.commissionIncrease}%\n`
      );
    } else {
      console.log();
    }
  });
}
