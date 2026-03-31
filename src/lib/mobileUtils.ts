/**
 * Mobile-Safe Utilities for Referral Sharing
 * Handles cross-device/cross-browser compatibility issues
 */

// Detect mobile device
export const isMobileDevice = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|Android|Mobile|webOS|BlackBerry|Opera Mini|IEMobile/i.test(
    navigator.userAgent
  );
};

// Detect iOS specifically
export const isIOS = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
};

// Detect Android
export const isAndroid = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  return /Android/.test(navigator.userAgent);
};

// Safe clipboard copy with fallback for older browsers
export const safeClipboardCopy = async (text: string): Promise<boolean> => {
  try {
    // Modern API (Chrome, Firefox, Edge, Safari 13.1+)
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Fallback for older browsers or non-secure context
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);

    const selection = document.getSelection();
    if (!selection) {
      document.body.removeChild(textarea);
      return false;
    }

    const range = document.createRange();
    range.selectNodeContents(textarea);
    selection.removeAllRanges();
    selection.addRange(range);

    const successful = document.execCommand('copy');
    selection.removeAllRanges();
    document.body.removeChild(textarea);

    return successful;
  } catch (error) {
    console.error('Clipboard copy failed:', error);
    return false;
  }
};

// Safe localStorage with fallback to sessionStorage
export const safeLocalStorage = {
  setItem: (key: string, value: string): boolean => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      // Fallback to sessionStorage if localStorage fails (private mode)
      try {
        sessionStorage.setItem(key, value);
        return true;
      } catch (err) {
        console.warn('Storage unavailable:', err);
        return false;
      }
    }
  },

  getItem: (key: string): string | null => {
    try {
      const item = localStorage.getItem(key);
      if (item) return item;
    } catch (e) {
      console.warn('localStorage access failed');
    }

    // Try sessionStorage
    try {
      return sessionStorage.getItem(key);
    } catch (err) {
      console.warn('Storage unavailable:', err);
      return null;
    }
  },

  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      // Ignore
    }

    try {
      sessionStorage.removeItem(key);
    } catch (err) {
      // Ignore
    }
  },
};

// Sanitize text for mobile sharing (remove problematic characters)
export const sanitizeShareText = (text: string): string => {
  // Remove zero-width characters
  let sanitized = text.replace(/[\u200b\u200c\u200d\ufeff]/g, '');

  // Replace complex box-drawing characters with simpler alternatives
  sanitized = sanitized
    .replace(/━+/g, '-') // Box drawing lines
    .replace(/═+/g, '=')
    .replace(/─+/g, '-')
    .replace(/│/g, '|')
    .replace(/║/g, '|');

  // Normalize line breaks (consistent across platforms)
  sanitized = sanitized.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  return sanitized;
};

// Create mobile-optimized share text (shorter for SMS, fits in URLs)
export const createMobileShareText = (baseText: string, characterLimit: number = 500): string => {
  const sanitized = sanitizeShareText(baseText);

  if (sanitized.length <= characterLimit) {
    return sanitized;
  }

  // Truncate and add ellipsis with link hint
  const sections = sanitized.split('\n\n');
  let result = '';

  for (const section of sections) {
    if ((result + section).length <= characterLimit - 20) {
      result += (result ? '\n\n' : '') + section;
    } else {
      break;
    }
  }

  return result.trim() + '\n\n... (see full details in link)';
};

// Safe URL parameter parsing for mobile
export const getSafeURLParams = (): URLSearchParams => {
  try {
    // First try query params
    if (window.location.search) {
      return new URLSearchParams(window.location.search);
    }

    // Fallback: try hash params (for mobile redirects that preserve hash)
    if (window.location.hash.startsWith('#')) {
      const hashParams = window.location.hash.substring(1);
      return new URLSearchParams(hashParams);
    }

    return new URLSearchParams();
  } catch (error) {
    console.error('URL param parsing failed:', error);
    return new URLSearchParams();
  }
};

// Share via native API (iOS/Android)
export const shareViaNativeAPI = async (
  title: string,
  text: string,
  url: string
): Promise<boolean> => {
  if (!navigator.share) {
    return false;
  }

  try {
    await navigator.share({
      title,
      text: sanitizeShareText(text),
      url,
    });
    return true;
  } catch (error) {
    // User cancelled share, not an error
    if ((error as Error).name === 'AbortError') {
      return false;
    }
    console.error('Share failed:', error);
    return false;
  }
};

// Generate SMS-safe text
export const generateSMSText = (
  influencerId: string,
  couponCode: string,
  discount: number,
  referralLink: string
): string => {
  // SMS has ~160 character limit
  const cleanLink = referralLink.split('?')[0] + `?ref=${influencerId}`;
  return `${couponCode} - ${discount}% OFF. Shop now: ${cleanLink}`;
};

// Safe email sharing
export const shareViaEmail = (
  email: string,
  subject: string,
  body: string
): void => {
  try {
    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(sanitizeShareText(body));
    window.location.href = `mailto:${email}?subject=${encodedSubject}&body=${encodedBody}`;
  } catch (error) {
    console.error('Email share failed:', error);
  }
};

// Safe WhatsApp sharing
export const shareViaWhatsApp = (
  phoneNumber: string,
  message: string,
  isMobileWeb: boolean = false
): void => {
  try {
    // Format phone number (remove special chars except +)
    const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');

    // Truncate and sanitize message
    const shortMessage = createMobileShareText(message, 1024);
    const encodedMessage = encodeURIComponent(sanitizeShareText(shortMessage));

    // iOS app vs web
    const isIOS_Device = isIOS();
    const url = isIOS_Device
      ? `whatsapp://send?phone=${cleanPhone}&text=${encodedMessage}`
      : `https://wa.me/${cleanPhone}?text=${encodedMessage}`;

    window.open(url);
  } catch (error) {
    console.error('WhatsApp share failed:', error);
  }
};

// Safe Telegram sharing
export const shareViaTelegram = (message: string): void => {
  try {
    const encodedMessage = encodeURIComponent(sanitizeShareText(message));
    window.open(`https://t.me/share/url?text=${encodedMessage}`);
  } catch (error) {
    console.error('Telegram share failed:', error);
  }
};

// Safe SMS sharing
export const shareViaSMS = (phoneNumber: string, message: string): void => {
  try {
    const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
    const shortMessage = generateSMSText('', message, 0, message);
    const encodedMessage = encodeURIComponent(sanitizeShareText(shortMessage));

    // iOS and Android support different SMS URL schemes
    const isIOS_Device = isIOS();
    const url = isIOS_Device
      ? `sms:${cleanPhone}?body=${encodedMessage}`
      : `sms:${cleanPhone}?body=${encodedMessage}`;

    window.location.href = url;
  } catch (error) {
    console.error('SMS share failed:', error);
  }
};

// Generate QR Code URL (using free service)
export const generateQRCodeURL = (text: string, size: number = 200): string => {
  const encodedText = encodeURIComponent(text);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedText}`;
};

// Create secure, mobile-friendly referral link
export const createMobileOptimizedLink = (
  baseUrl: string,
  serviceId: string,
  influencerId: string,
  couponCode: string,
  token: string
): string => {
  // Use compact URL parameters
  const params = new URLSearchParams({
    s: serviceId, // s for service (shorter)
    r: influencerId, // r for referral code
    c: couponCode, // c for coupon
    t: token, // t for token
  });

  return `${baseUrl}/checkout/?${params.toString()}`;
};

// Check network connectivity
export const isOnline = (): boolean => {
  return typeof navigator !== 'undefined' && navigator.onLine;
};

// Get device info for debugging
export const getDeviceInfo = () => {
  return {
    isMobile: isMobileDevice(),
    isIOS: isIOS(),
    isAndroid: isAndroid(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
    isOnline: isOnline(),
    hasClipboard: typeof navigator !== 'undefined' && !!navigator.clipboard,
    hasShare: typeof navigator !== 'undefined' && !!navigator.share,
    hasStorage: typeof localStorage !== 'undefined',
  };
};
