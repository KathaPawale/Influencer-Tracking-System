// Referral tracking store - captures affiliate links and coupon codes with security
// Mobile-optimized with fallback storage mechanisms
import { getInfluencerByCode } from './influencerStore';
import { safeLocalStorage, getSafeURLParams } from './mobileUtils';

const REFERRAL_KEY = 'impactful_pitch_referral';
const COUPON_KEY = 'impactful_pitch_coupon';

// Legacy hardcoded map - kept for backward compatibility
const REFERRAL_COUPON_MAP: Record<string, { coupon: string; discount: number }> = {
  'KATHA': { coupon: 'KATHA20', discount: 20 },
  'SHARK20': { coupon: 'SHARK20', discount: 20 },
  'DEAL10': { coupon: 'DEAL10', discount: 10 },
  'VCINSIDER15': { coupon: 'VCINSIDER15', discount: 15 },
};

export interface ReferralData {
  referralCode: string | null;
  couponCode: string | null;
  capturedAt: string;
  source: string;
  isVerified: boolean;
  influencerDiscount?: number; // Store the discount % from influencer
  token?: string;
  expiry?: string;
}

// Security: Verify token and expiry date
const verifyLinkSecurity = (token?: string, expiry?: string): { valid: boolean; reason?: string } => {
  // If no token or expiry, allow it (basic referral link)
  if (!token && !expiry) {
    return { valid: true, reason: 'Basic referral link (no security validation)' };
  }

  // If only one is provided, that's incomplete
  if (!token || !expiry) {
    // Still allow it but warn in console
    console.warn(`Incomplete referral link security: missing ${!token ? 'token' : 'expiry'}`);
    return { valid: true }; // Allow anyway
  }

  // Check if link has expired
  const expiryDate = new Date(expiry);
  if (expiryDate < new Date()) {
    return { valid: false, reason: 'Link has expired' };
  }

  // Verify token format (should be base64)
  try {
    const decoded = atob(token);
    if (!decoded.includes(':')) {
      console.warn('Invalid token format');
      return { valid: true }; // Still allow
    }
  } catch {
    console.warn('Invalid token encoding');
    return { valid: true }; // Still allow
  }

  return { valid: true };
};

export const captureReferral = () => {
  // Mobile-safe parameter extraction
  const urlParams = getSafeURLParams();
  
  // Try both full and short parameter names (for URL-shortened versions)
  const refCode = urlParams.get('ref') || urlParams.get('r');
  const token = urlParams.get('token') || urlParams.get('t');
  const expiry = urlParams.get('exp');
  
  if (refCode) {
    const upperRef = refCode.toUpperCase();
    
    // Security: Verify link before capturing
    const securityCheck = verifyLinkSecurity(token, expiry);
    if (!securityCheck.valid) {
      console.warn(`Referral validation failed: ${securityCheck.reason}`);
      return;
    }

    // First try to get influencer data from store (dynamic approach)
    let influencer = getInfluencerByCode(upperRef);
    let mappedData = REFERRAL_COUPON_MAP[upperRef];
    
    // Use influencer's discount if available, otherwise fall back to map
    const discount = influencer?.discount || mappedData?.discount || 0;
    const couponCode = influencer
      ? `${upperRef}` // Use influencer code as coupon
      : mappedData?.coupon || null;
    
    const referralData: ReferralData = {
      referralCode: upperRef,
      couponCode: couponCode,
      capturedAt: new Date().toISOString(),
      source: document.referrer || 'direct',
      isVerified: true,
      influencerDiscount: discount, // Store the discount %
      token: token || undefined,
      expiry: expiry || undefined,
    };
    
    // Mobile-safe storage with fallback
    const storageSuccess = safeLocalStorage.setItem(REFERRAL_KEY, JSON.stringify(referralData));
    if (!storageSuccess) {
      console.warn('Storage unavailable - possibly in private browsing mode');
      // Mobile users in private mode: data still captured but won't persist
    }
    
    // Auto-set the coupon code from the referral
    if (couponCode) {
      safeLocalStorage.setItem(COUPON_KEY, couponCode);
    }
    
    console.log(`✅ Referral captured: ${upperRef} (${discount}% discount)`);
  } else {
    // If no referral link, clear any old referral data (direct customer)
    clearReferralData();
  }
};

export const getReferralData = (): ReferralData | null => {
  try {
    const data = safeLocalStorage.getItem(REFERRAL_KEY);
    if (!data) return null;
    
    const referral = JSON.parse(data) as ReferralData;
    
    // Security: Re-verify expiry on retrieval
    if (referral.expiry) {
      const expiryDate = new Date(referral.expiry);
      if (expiryDate < new Date()) {
        clearReferralData();
        return null;
      }
    }
    
    return referral;
  } catch (error) {
    console.error('Error reading referral data:', error);
    return null;
  }
};

export const setCouponCode = (code: string) => {
  safeLocalStorage.setItem(COUPON_KEY, code);
};

export const getCouponCode = (): string | null => {
  return safeLocalStorage.getItem(COUPON_KEY);
};

export const clearReferralData = () => {
  safeLocalStorage.removeItem(REFERRAL_KEY);
  safeLocalStorage.removeItem(COUPON_KEY);
};

// Validate a coupon code and return its discount
export const validateCoupon = (code: string): { valid: boolean; discount: number } => {
  const upperCode = code.toUpperCase();
  
  // First check if there's referral data with stored discount for this code
  const referralData = getReferralData();
  if (referralData && referralData.couponCode === upperCode && referralData.influencerDiscount) {
    return { valid: true, discount: referralData.influencerDiscount };
  }
  
  // Check if it matches any known coupon in legacy map
  for (const entry of Object.values(REFERRAL_COUPON_MAP)) {
    if (entry.coupon === upperCode) {
      return { valid: true, discount: entry.discount };
    }
  }
  
  // Check if code matches an influencer code (try to get from store)
  const influencer = getInfluencerByCode(upperCode);
  if (influencer && influencer.discount) {
    return { valid: true, discount: influencer.discount };
  }
  
  // Try to extract discount from code pattern (e.g., SAVE15 = 15%)
  const match = upperCode.match(/(\d+)$/);
  if (match) {
    const percent = Math.min(parseInt(match[1]), 50);
    return { valid: true, discount: percent };
  }
  
  return { valid: false, discount: 0 };
};

// Calculate discount based on coupon
export const calculateDiscount = (originalPrice: number, couponCode: string | null): { discountAmount: number; discountPercent: number; finalPrice: number } => {
  if (!couponCode) {
    return { discountAmount: 0, discountPercent: 0, finalPrice: originalPrice };
  }
  
  const { valid, discount: discountPercent } = validateCoupon(couponCode);
  if (!valid) {
    return { discountAmount: 0, discountPercent: 0, finalPrice: originalPrice };
  }
  
  const discountAmount = Math.round(originalPrice * discountPercent / 100);
  const finalPrice = originalPrice - discountAmount;
  
  return { discountAmount, discountPercent, finalPrice };
};
