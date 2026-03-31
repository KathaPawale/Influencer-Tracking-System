// Coupons Store with localStorage persistence
import { notifyCouponsChange } from './dataSync';

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxUses: number;
  currentUses: number;
  minOrderValue?: number;
  applicableServices?: string[]; // service IDs
  expiryDate?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;

  // Fraud Prevention Fields
  influencerId?: string;              // Which influencer owns this code
  prohibitInfluencerUse?: boolean;    // Prevent influencer from using own code
  usedByEmails?: string[];            // Track which emails used this code (prevent duplicate)
  usedByPhones?: string[];            // Track which phones used this code (prevent duplicate)
}

const COUPONS_STORAGE_KEY = 'pitch_powerhouse_coupons';

const INITIAL_COUPONS: Coupon[] = [
  // Generic promotional coupons
  {
    id: 'coupon-launch-2024',
    code: 'LAUNCH30',
    description: 'Launch special - 30% off on all services',
    discountType: 'percentage',
    discountValue: 30,
    maxUses: 100,
    currentUses: 45,
    isActive: true,
    expiryDate: new Date(2026, 2, 31).toISOString(), // March 31, 2026
  },
  {
    id: 'coupon-influencer-20',
    code: 'INFLUENCER20',
    description: 'Special discount for influencer referrals',
    discountType: 'percentage',
    discountValue: 20,
    maxUses: 500,
    currentUses: 123,
    minOrderValue: 50000,
    isActive: true,
    expiryDate: new Date(2026, 12, 31).toISOString(), // Dec 31, 2026
  },
  {
    id: 'coupon-bulk-5000',
    code: 'BULK5000',
    description: 'Save ₹5,000 on orders above ₹1,00,000',
    discountType: 'fixed',
    discountValue: 5000,
    maxUses: 50,
    currentUses: 12,
    minOrderValue: 100000,
    isActive: true,
  },

  // Influencer-specific coupons
  {
    id: 'coupon-influencer-1-katha',
    code: 'KATHA',
    description: 'Katha Pawale - Exclusive referral code',
    discountType: 'percentage',
    discountValue: 20,
    maxUses: 500,
    currentUses: 87,
    isActive: true,
    influencerId: '1',
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
  },
  {
    id: 'coupon-influencer-2-shark20',
    code: 'SHARK20',
    description: 'Shark Tank Fan Page - Exclusive referral code',
    discountType: 'percentage',
    discountValue: 20,
    maxUses: 500,
    currentUses: 54,
    isActive: true,
    influencerId: '2',
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
  },
  {
    id: 'coupon-influencer-3-deal10',
    code: 'DEAL10',
    description: 'Startup Guru - Exclusive referral code',
    discountType: 'percentage',
    discountValue: 10,
    maxUses: 500,
    currentUses: 34,
    isActive: true,
    influencerId: '3',
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
  },
  {
    id: 'coupon-influencer-4-vcinsider',
    code: 'VCINSIDER15',
    description: 'VC Insider - Exclusive referral code',
    discountType: 'percentage',
    discountValue: 15,
    maxUses: 500,
    currentUses: 22,
    isActive: true,
    influencerId: '4',
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
  },
  {
    id: 'coupon-influencer-5-founders',
    code: 'FOUNDERS',
    description: "Founder's Circle - Exclusive referral code",
    discountType: 'percentage',
    discountValue: 25,
    maxUses: 500,
    currentUses: 41,
    isActive: true,
    influencerId: '5',
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
  },
  {
    id: 'coupon-influencer-6-invnow',
    code: 'INVNOW',
    description: 'Investor Network - Exclusive referral code',
    discountType: 'percentage',
    discountValue: 15,
    maxUses: 500,
    currentUses: 28,
    isActive: true,
    influencerId: '6',
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
  },
];

// Get all coupons from localStorage or initial data
const getAllCoupons = (): Coupon[] => {
  if (typeof window === 'undefined') return INITIAL_COUPONS;

  try {
    const stored = localStorage.getItem(COUPONS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : INITIAL_COUPONS;
  } catch {
    return INITIAL_COUPONS;
  }
};

// Shared coupons data - single source of truth
export let couponsData: Coupon[] = getAllCoupons();

// Save coupons to localStorage
const saveCoupons = (coupons: Coupon[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(coupons));
    couponsData = coupons;
  } catch (error) {
    console.error('Failed to save coupons:', error);
  }
};

// Add new coupon
export const addCoupon = (coupon: Coupon): void => {
  const couponWithDates = {
    ...coupon,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const updated = [...couponsData, couponWithDates];
  saveCoupons(updated);
  refreshCouponsData();
  notifyCouponsChange(updated);
};

// Update coupon
export const updateCoupon = (id: string, updates: Partial<Coupon>): void => {
  const updated = couponsData.map((coupon) =>
    coupon.id === id
      ? {
          ...coupon,
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      : coupon
  );
  saveCoupons(updated);
  refreshCouponsData();
  notifyCouponsChange(updated);
};

// Delete coupon
export const deleteCoupon = (id: string): void => {
  const updated = couponsData.filter((coupon) => coupon.id !== id);
  saveCoupons(updated);
  refreshCouponsData();
  notifyCouponsChange(updated);
};

// Get all coupons (always fresh from storage)
export const getCoupons = (): Coupon[] => {
  return getAllCoupons();
};

// Get active coupons only
export const getActiveCoupons = (): Coupon[] => {
  return getAllCoupons().filter((coupon) => {
    if (!coupon.isActive) return false;
    if (coupon.currentUses >= coupon.maxUses) return false;
    if (
      coupon.expiryDate &&
      new Date(coupon.expiryDate) < new Date()
    )
      return false;
    return true;
  });
};

// Get coupon by code
export const getCouponByCode = (code: string): Coupon | undefined => {
  const coupon = getAllCoupons().find(
    (c) => c.code.toUpperCase() === code.toUpperCase()
  );

  if (!coupon) return undefined;

  // Check if coupon is still valid
  if (!coupon.isActive) return undefined;
  if (coupon.currentUses >= coupon.maxUses) return undefined;
  if (
    coupon.expiryDate &&
    new Date(coupon.expiryDate) < new Date()
  )
    return undefined;

  return coupon;
};

// Get coupon by ID
export const getCouponById = (id: string): Coupon | undefined => {
  return getAllCoupons().find((c) => c.id === id);
};

// Calculate discount amount
export const calculateDiscount = (
  coupon: Coupon,
  orderAmount: number
): number => {
  if (!coupon) return 0;

  // Check minimum order value
  if (coupon.minOrderValue && orderAmount < coupon.minOrderValue) {
    return 0;
  }

  if (coupon.discountType === 'percentage') {
    return Math.floor((orderAmount * coupon.discountValue) / 100);
  } else {
    return Math.min(coupon.discountValue, orderAmount);
  }
};

// Apply coupon (increment usage)
export const applyCoupon = (couponId: string): void => {
  const coupon = getCouponById(couponId);
  if (coupon) {
    updateCoupon(couponId, {
      currentUses: coupon.currentUses + 1,
    });
  }
};

// Hook to refresh data
export const refreshCouponsData = (): void => {
  couponsData = getAllCoupons();
};

// Get coupon statistics
export const getCouponStats = (): {
  total: number;
  active: number;
  expired: number;
  maxedOut: number;
} => {
  const all = getAllCoupons();
  const active = all.filter((c) => {
    if (!c.isActive) return false;
    if (c.currentUses >= c.maxUses) return false;
    if (c.expiryDate && new Date(c.expiryDate) < new Date()) return false;
    return true;
  });
  const expired = all.filter((c) => c.expiryDate && new Date(c.expiryDate) < new Date());
  const maxedOut = all.filter((c) => c.currentUses >= c.maxUses);

  return {
    total: all.length,
    active: active.length,
    expired: expired.length,
    maxedOut: maxedOut.length,
  };
};

// ===== FRAUD PREVENTION FUNCTIONS =====

export interface CouponValidationResult {
  valid: boolean;
  reason?: string;
  coupon?: Coupon;
}

/**
 * Validate coupon usage before applying discount
 * Prevents fraud like self-referrals and duplicate usage
 */
export const validateCouponUsage = (
  code: string,
  customerEmail?: string,
  customerPhone?: string,
  influencerId?: string
): CouponValidationResult => {
  const coupon = getCouponByCode(code);

  if (!coupon) {
    return { valid: false, reason: 'Coupon code not found' };
  }

  // Check 1: Is coupon active?
  if (!coupon.isActive) {
    return { valid: false, reason: 'Coupon is inactive' };
  }

  // Check 2: Has reached max uses?
  if (coupon.currentUses >= coupon.maxUses) {
    return { valid: false, reason: 'Coupon usage limit reached' };
  }

  // Check 3: Is expired?
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    return { valid: false, reason: 'Coupon has expired' };
  }

  // Check 4: Prevent influencer from using their own code
  if (coupon.prohibitInfluencerUse && coupon.influencerId) {
    if (influencerId && coupon.influencerId === influencerId) {
      return {
        valid: false,
        reason: 'Influencers cannot use their own referral code',
      };
    }
  }

  // Check 5: Prevent duplicate email usage (same person multiple times)
  if (customerEmail && coupon.usedByEmails?.includes(customerEmail)) {
    return {
      valid: false,
      reason: 'This email has already used this coupon',
    };
  }

  // Check 6: Prevent duplicate phone usage
  if (customerPhone && coupon.usedByPhones?.includes(customerPhone)) {
    return {
      valid: false,
      reason: 'This phone number has already used this coupon',
    };
  }

  return { valid: true, coupon };
};

/**
 * Record coupon usage to prevent duplicates
 * Call this after successful coupon application
 */
export const recordCouponUsage = (
  couponId: string,
  customerEmail?: string,
  customerPhone?: string
): void => {
  const coupon = getCouponById(couponId);
  if (!coupon) return;

  const updates: Partial<Coupon> = {
    currentUses: coupon.currentUses + 1,
  };

  // Add email to tracking list
  if (customerEmail && !coupon.usedByEmails?.includes(customerEmail)) {
    updates.usedByEmails = [...(coupon.usedByEmails || []), customerEmail];
  }

  // Add phone to tracking list
  if (customerPhone && !coupon.usedByPhones?.includes(customerPhone)) {
    updates.usedByPhones = [...(coupon.usedByPhones || []), customerPhone];
  }

  updateCoupon(couponId, updates);
};

/**
 * Check if an email has already used this coupon
 */
export const hasEmailUsedCoupon = (couponId: string, email: string): boolean => {
  const coupon = getCouponById(couponId);
  return coupon?.usedByEmails?.includes(email) ?? false;
};

/**
 * Check if a phone has already used this coupon
 */
export const hasPhoneUsedCoupon = (couponId: string, phone: string): boolean => {
  const coupon = getCouponById(couponId);
  return coupon?.usedByPhones?.includes(phone) ?? false;
};

/**
 * Create coupon for influencer (with self-referral protection)
 */
export const createInfluencerCoupon = (
  code: string,
  discountValue: number,
  influencerId: string,
  maxUses: number = 500
): Coupon => {
  const coupon: Coupon = {
    id: `coupon-${Date.now()}`,
    code: code.toUpperCase(),
    description: `${code} - Influencer referral code`,
    discountType: 'percentage',
    discountValue,
    maxUses,
    currentUses: 0,
    isActive: true,
    influencerId,
    prohibitInfluencerUse: true, // Prevent self-referral
    usedByEmails: [],            // Track usage
    usedByPhones: [],            // Track usage
    createdAt: new Date().toISOString(),
  };

  addCoupon(coupon);
  return coupon;
};

/**
 * Get all coupons for a specific influencer
 */
export const getInfluencerCoupons = (influencerId: string): Coupon[] => {
  return getAllCoupons().filter((c) => c.influencerId === influencerId);
};

/**
 * Get usage statistics for a coupon (for influencer dashboard)
 */
export const getCouponUsageStats = (couponId: string) => {
  const coupon = getCouponById(couponId);
  if (!coupon) return null;

  return {
    code: coupon.code,
    totalUses: coupon.currentUses,
    maxUses: coupon.maxUses,
    remainingUses: coupon.maxUses - coupon.currentUses,
    usagePercentage: (coupon.currentUses / coupon.maxUses) * 100,
    uniqueEmails: coupon.usedByEmails?.length ?? 0,
    uniquePhones: coupon.usedByPhones?.length ?? 0,
    isActive: coupon.isActive,
    daysUntilExpiry: coupon.expiryDate
      ? Math.ceil((new Date(coupon.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : null,
  };
};
