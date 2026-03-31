// INFLUENCER-SERVICE RELATIONSHIP & MULTI-SERVICE PROMOTION

/**
 * QUESTION 1: Does each influencer have a unique ID?
 * ANSWER: YES! ✅
 * 
 * The Influencer interface has:
 * 
 * interface Influencer {
 *   id: number;           // UNIQUE ID (1, 2, 3, etc.)
 *   name: string;
 *   code: string;         // Their referral code
 *   ...
 * }
 * 
 * Examples:
 * - Influencer ID: 1, Name: "Katha Pawale", Code: "KATHA"
 * - Influencer ID: 2, Name: "Shark Tank Fan Page", Code: "SHARK20"
 * - Influencer ID: 3, Name: "Startup Guru", Code: "DEAL10"
 */

/**
 * QUESTION 2: Can one influencer promote only ONE service or MULTIPLE services?
 * ANSWER: MULTIPLE SERVICES! ✅✅✅
 * 
 * Current architecture:
 * - ONE influencer (ID = 1) creates MULTIPLE coupons/referral codes
 * - EACH coupon can apply to DIFFERENT services
 * - OR one coupon can apply to MULTIPLE services
 * 
 * Example:
 * Influencer ID: 1 (Katha) can have:
 * 
 * Coupon 1: "KATHA-PITCH" → applies to "Pitch Deck" service
 * Coupon 2: "KATHA-FINANCIAL" → applies to "Financial Model" service
 * Coupon 3: "KATHA-ALL" → applies to ALL services (bundle)
 */

import {
  getInfluencerByCode,
  getInfluencers,
  getInfluencerById,
} from './influencerStore';
import { services, Service } from './services';
import {
  getCouponByCode,
  getCoupons,
  Coupon,
} from './couponsStore';

// ============================================================
// INFLUENCER-SERVICE RELATIONSHIP MAPPING
// ============================================================

/**
 * Track which services an influencer can/should promote
 * Business rule: One influencer can promote multiple services
 */
export interface InfluencerServiceMapping {
  influencerId: string | number;    // Link to influencer
  influencerName: string;           // For display
  allowedServiceIds: string[];      // Which services they can promote
  isAllServicesAllowed: boolean;    // If true, can promote all current and future services
  hasServiceRestrictions: boolean;  // If true, only specific services allowed
  notes?: string;                   // e.g., "Specializes in pitch decks"
}

/**
 * Default service restrictions for new influencers
 * By default, influencers can promote ALL services
 */
export const INFLUENCER_SERVICE_MAPPINGS: InfluencerServiceMapping[] = [
  {
    influencerId: 1, // Katha Pawale
    influencerName: 'Katha Pawale',
    allowedServiceIds: ['pitch-deck-standard', 'pitch-deck-premium', 'financial-model', 'valuation-report', 'consulting-session'],
    isAllServicesAllowed: true,
    hasServiceRestrictions: false,
    notes: 'Senior influencer - can promote all services',
  },
  {
    influencerId: 2, // Shark Tank Fan Page
    influencerName: 'Shark Tank Fan Page',
    allowedServiceIds: ['pitch-deck-standard', 'pitch-deck-premium'],
    isAllServicesAllowed: false,
    hasServiceRestrictions: true,
    notes: 'Specializes in pitch decks only',
  },
  {
    influencerId: 3, // Startup Guru
    influencerName: 'Startup Guru',
    allowedServiceIds: [],
    isAllServicesAllowed: true,
    hasServiceRestrictions: false,
    notes: 'New influencer - unrestricted access',
  },
];

// ============================================================
// CORE FUNCTIONS: INFLUENCER-SERVICE RELATIONSHIPS
// ============================================================

/**
 * Get mapping for an influencer
 * Shows which services they can promote
 */
export const getInfluencerServiceMapping = (
  influencerId: string | number
): InfluencerServiceMapping | null => {
  return INFLUENCER_SERVICE_MAPPINGS.find(
    (m) => m.influencerId === influencerId
  ) || null;
};

/**
 * Get all services an influencer can promote
 * Returns actual service objects, not just IDs
 */
export const getServicesForInfluencer = (
  influencerId: string | number
): Service[] => {
  const mapping = getInfluencerServiceMapping(influencerId);

  if (!mapping) {
    // No mapping found = unrestricted
    return services;
  }

  if (mapping.isAllServicesAllowed) {
    return services;
  }

  // Return only allowed services
  return services.filter((service) =>
    mapping.allowedServiceIds.includes(service.id)
  );
};

/**
 * Check if influencer can promote a specific service
 */
export const canInfluencerPromoteService = (
  influencerId: string | number,
  serviceId: string
): boolean => {
  const mapping = getInfluencerServiceMapping(influencerId);

  if (!mapping) {
    // No restrictions = can promote
    return true;
  }

  if (mapping.isAllServicesAllowed) {
    return true;
  }

  return mapping.allowedServiceIds.includes(serviceId);
};

/**
 * Get all influencers who can promote a specific service
 */
export const getInfluencersForService = (serviceId: string) => {
  const allInfluencers = getInfluencers();

  return allInfluencers.filter((influencer) =>
    canInfluencerPromoteService(influencer.id, serviceId)
  );
};

/**
 * Get all coupons for an influencer
 * Shows every coupon/referral code they created
 */
export const getCouponsForInfluencer = (influencerId: string | number) => {
  const allCoupons = getCoupons();
  return allCoupons.filter((coupon) => coupon.influencerId === influencerId.toString());
};

/**
 * Get coupons for a specific influencer + service combination
 * Shows only coupons that apply to that service
 */
export const getCouponsForInfluencerAndService = (
  influencerId: string | number,
  serviceId: string
) => {
  const coupons = getCouponsForInfluencer(influencerId);

  return coupons.filter((coupon) => {
    // If applicableServices is empty, applies to all
    if (!coupon.applicableServices || coupon.applicableServices.length === 0) {
      return true;
    }
    return coupon.applicableServices.includes(serviceId);
  });
};

// ============================================================
// MULTI-COUPON MANAGEMENT FOR INFLUENCERS
// ============================================================

/**
 * Create separate coupons for each service an influencer promotes
 * Strategy: One coupon per service for better tracking
 */
export const generateMultiServiceCouponsForInfluencer = (
  influencerId: string | number,
  baseCouponCode: string,
  discountPercentage: number = 20
): Coupon[] => {
  const influencer = getInfluencerById(influencerId as any);
  if (!influencer) return [];

  const allowedServices = getServicesForInfluencer(influencerId);

  return allowedServices.map((service) => ({
    id: `coupon-${influencerId}-${service.id}`,
    code: `${baseCouponCode}-${service.id.toUpperCase().slice(0, 4)}`,
    description: `${influencer.name}'s referral for ${service.name}`,
    discountType: 'percentage' as const,
    discountValue: discountPercentage,
    maxUses: 100,
    currentUses: 0,
    applicableServices: [service.id],
    isActive: true,
    influencerId: influencerId.toString(),
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
};

/**
 * Create a single coupon that applies to ALL services
 * Strategy: Best for general/launch promotions
 */
export const generateUniversalCouponForInfluencer = (
  influencerId: string | number,
  baseCouponCode: string,
  discountPercentage: number = 20
): Coupon => {
  const influencer = getInfluencerById(influencerId as any);

  return {
    id: `coupon-${influencerId}-universal`,
    code: baseCouponCode,
    description: `${influencer?.name || 'Influencer'}'s universal referral code - works on all services`,
    discountType: 'percentage' as const,
    discountValue: discountPercentage,
    maxUses: 200,
    currentUses: 0,
    applicableServices: [], // Empty = applies to ALL services
    isActive: true,
    influencerId: influencerId.toString(),
    prohibitInfluencerUse: true,
    usedByEmails: [],
    usedByPhones: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

// ============================================================
// ANALYTICS & REPORTING
// ============================================================

/**
 * Get breakdown of which services an influencer is driving sales in
 */
export const getInfluencerServiceBreakdown = (influencerId: string | number) => {
  const coupons = getCouponsForInfluencer(influencerId);
  const services_map = new Map<string, any>();

  // Group by service
  coupons.forEach((coupon) => {
    const applicableServices = coupon.applicableServices || [];

    if (applicableServices.length === 0) {
      // Applies to all services
      services.forEach((service) => {
        if (!services_map.has(service.id)) {
          services_map.set(service.id, {
            service,
            couponCodes: [],
            totalUses: 0,
          });
        }
        const entry = services_map.get(service.id);
        entry.couponCodes.push(coupon.code);
        entry.totalUses += coupon.currentUses;
      });
    } else {
      // Applies to specific services
      applicableServices.forEach((serviceId) => {
        const service = services.find((s) => s.id === serviceId);
        if (service) {
          if (!services_map.has(serviceId)) {
            services_map.set(serviceId, {
              service,
              couponCodes: [],
              totalUses: 0,
            });
          }
          const entry = services_map.get(serviceId);
          entry.couponCodes.push(coupon.code);
          entry.totalUses += coupon.currentUses;
        }
      });
    }
  });

  return Array.from(services_map.values());
};

// ============================================================
// EXAMPLES & USE CASES
// ============================================================

/**
 * USE CASE 1: Add new influencer with service restrictions
 */
export function exampleNewInfluencerRestricted() {
  console.log('=== USE CASE 1: New Influencer with Restrictions ===\n');

  // Influencer ID 4: "Finance Pro" - only wants to promote financial services
  const serviceMapping: InfluencerServiceMapping = {
    influencerId: 4,
    influencerName: 'Finance Pro',
    allowedServiceIds: [
      'financial-model',
      'valuation-report',
      'consulting-session',
    ],
    isAllServicesAllowed: false,
    hasServiceRestrictions: true,
    notes: 'Specializes in financial services',
  };

  INFLUENCER_SERVICE_MAPPINGS.push(serviceMapping);
  console.log(`✅ Added ${serviceMapping.influencerName} with restrictions`);
  console.log(`   Can promote: ${serviceMapping.allowedServiceIds.join(', ')}`);
  console.log();
}

/**
 * USE CASE 2: Generate multiple coupons for one influencer (one per service)
 */
export function exampleMultiServiceCoupons() {
  console.log('=== USE CASE 2: Generate Multiple Coupons (One Per Service) ===\n');

  const coupons = generateMultiServiceCouponsForInfluencer(
    1, // Katha
    'KATHA',
    20 // 20% discount
  );

  console.log(`Generated ${coupons.length} coupons for Katha:\n`);

  coupons.forEach((coupon) => {
    const service = services.find((s) => s.id === coupon.applicableServices?.[0]);
    console.log(`  Code: ${coupon.code}`);
    console.log(`  Service: ${service?.name}`);

    console.log(`  Discount: ${coupon.discountValue}%\n`);
  });
}

/**
 * USE CASE 3: Create a universal coupon for all services
 */
export function exampleUniversalCoupon() {
  console.log('=== USE CASE 3: Universal Coupon (All Services) ===\n');

  const coupon = generateUniversalCouponForInfluencer(
    2, // Shark Tank
    'SHARK-UNIVERSAL',
    20
  );

  console.log(`Coupon: ${coupon.code}`);
  console.log(`Influencer: ${coupon.description}`);
  console.log(`Applies to: ALL services`);
  console.log(`Discount: ${coupon.discountValue}%\n`);
}

/**
 * USE CASE 4: Check if influencer can promote service
 */
export function exampleServiceRestrictionCheck() {
  console.log('=== USE CASE 4: Check Service Promotion Rights ===\n');

  const influencierId = 2; // Shark Tank (restricted)
  const serviceId = 'pitch-deck-premium';

  const canPromote = canInfluencerPromoteService(influencierId, serviceId);

  console.log(`Can Shark Tank promote "${serviceId}"?`);
  console.log(`Answer: ${canPromote ? '✅ YES' : '❌ NO'}\n`);

  // Show what they CAN promote
  const allowedServices = getServicesForInfluencer(influencierId);
  console.log(`Services they CAN promote:`);
  allowedServices.forEach((service) => {
    console.log(`  ✓ ${service.name}`);
  });
  console.log();
}

/**
 * USE CASE 5: Track which influencers drive sales in each service
 */
export function exampleServiceInfluencerMapping() {
  console.log('=== USE CASE 5: Which Influencers Promote Each Service ===\n');

  const serviceId = 'pitch-deck-premium';
  const influencers = getInfluencersForService(serviceId);

  console.log(`Influencers promoting "${serviceId}":\n`);
  influencers.forEach((inf) => {
    const coupons = getCouponsForInfluencerAndService(inf.id, serviceId);
    console.log(`  ${inf.name} (ID: ${inf.id})`);
    console.log(`    Coupon codes: ${coupons.map((c) => c.code).join(', ')}`);
    console.log();
  });
}

/**
 * USE CASE 6: View influencer's service breakdown
 */
export function exampleInfluencerServiceBreakdown() {
  console.log('=== USE CASE 6: Influencer Service Sales Breakdown ===\n');

  const breakdown = getInfluencerServiceBreakdown(1); // Katha

  console.log('Services promoted by Katha:\n');
  breakdown.forEach((item) => {
    console.log(`  ${item.service.name}`);
    console.log(`    Coupon codes: ${item.couponCodes.join(', ')}`);
    console.log(`    Total referrals: ${item.totalUses}`);
    console.log();
  });
}
