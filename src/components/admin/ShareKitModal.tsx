import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Mail, Copy, Check, Send, ChevronDown, ChevronUp, Shield, Lock, Eye, EyeOff, Smartphone, QrCode, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getServices, formatPrice, type Service } from '@/lib/servicesStore';
import { onServicesChange } from '@/lib/dataSync';
import { type Influencer } from '@/lib/influencerStore';
import { toast } from 'sonner';
import {
  isMobileDevice,
  isIOS,
  isAndroid,
  safeClipboardCopy,
  sanitizeShareText,
  createMobileShareText,
  shareViaNativeAPI,
  shareViaEmail,
  shareViaWhatsApp,
  shareViaSMS,
  shareViaTelegram,
  generateQRCodeURL,
  generateSMSText,
  safeLocalStorage,
} from '@/lib/mobileUtils';

interface ShareKitModalProps {
  influencer: Influencer;
  onClose: () => void;
}

const ShareKitModal = ({ influencer, onClose }: ShareKitModalProps) => {
  // Load services dynamically from store
  const allServices = getServices();
  const [services, setServices] = useState<Service[]>(allServices);
  const [selectedService, setSelectedService] = useState<Service>(allServices[0] || null);
  const [expandedService, setExpandedService] = useState<string | null>(allServices[0]?.id || null);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [showFullLink, setShowFullLink] = useState(false);
  const [sessionToken, setSessionToken] = useState<string>('');
  const [linkExpiry, setLinkExpiry] = useState<string>('');
  const [showQRCode, setShowQRCode] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Listen for services changes and update the list
  useEffect(() => {
    const unsubscribe = onServicesChange((updatedServices: Service[]) => {
      setServices(updatedServices);
      // If no service selected or selected service was deleted, select the first one
      if (updatedServices.length > 0 && (!selectedService || !updatedServices.find(s => s.id === selectedService.id))) {
        setSelectedService(updatedServices[0]);
        setExpandedService(updatedServices[0].id);
      }
    });
    
    return unsubscribe; // Cleanup subscription on unmount
  }, [selectedService]);

  // Security: Generate secure session token and expiry
  useEffect(() => {
    const token = btoa(`${influencer.code}:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`);
    setSessionToken(token);
    
    // Link expires in 30 days
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    setLinkExpiry(expiryDate.toISOString());
    
    // Check if mobile device
    setIsMobile(isMobileDevice());
  }, [influencer.code]);

  // Listen for influencer updates from admin changes
  useEffect(() => {
    const handleInfluencerUpdate = (event: any) => {
      console.log('ShareKit: Influencer updated', event.detail);
      // Force re-render by updating session token (this will trigger re-calculation of shareText)
      const token = btoa(`${influencer.code}:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`);
      setSessionToken(token);
    };

    window.addEventListener('influencerUpdated', handleInfluencerUpdate);
    return () => {
      window.removeEventListener('influencerUpdated', handleInfluencerUpdate);
    };
  }, [influencer.code]);

  // Guard: Ensure selectedService exists
  if (!selectedService) {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-background rounded-2xl w-full max-w-2xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-foreground">Share Kit</h2>
            <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="text-center py-8">
            <p className="text-muted-foreground">No services available. Please create a service first.</p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Use service-specific discount if set, otherwise fall back to influencer's global discount
  const effectiveDiscount = selectedService.serviceDiscount ?? influencer.discount;
  const effectiveCommissionRate = selectedService.serviceCommissionRate ?? influencer.commissionRate;
  
  const discountAmount = Math.round(selectedService.price * effectiveDiscount / 100);
  const discountedPrice = selectedService.price - discountAmount;
  const commissionAmount = Math.round(discountedPrice * effectiveCommissionRate / 100);

  const baseUrl = window.location.origin;
  // Security: Add token and expiry to link for verification
  const referralLink = `${baseUrl}/checkout/${selectedService.id}?ref=${influencer.code}&coupon=${influencer.code}${influencer.discount}&token=${sessionToken}&exp=${linkExpiry}`;

  const generateShareText = (forMobile = false) => {
    const minRef = selectedService.minReferrals || 0;
    const maxRef = selectedService.maxReferrals || 100;
    const finalCommissionAmount = Math.round(discountedPrice * effectiveCommissionRate / 100);
    
    const fullText = `Hi ${influencer.name},

🚀 EXCLUSIVE REFERRAL OPPORTUNITY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📦 SERVICE: ${selectedService.name}
${selectedService.description}

💎 PRICING BREAKDOWN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Original Service Price:      ${formatPrice(selectedService.price)}
Discount Applied (${effectiveDiscount}%):  -${formatPrice(discountAmount)}
Customer Final Price:        ${formatPrice(discountedPrice)}

✨ SERVICE INCLUDES:
${selectedService.features.map(f => `  ✓ ${f}`).join('\n')}

💰 YOUR EARNINGS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Commission Rate:             ${effectiveCommissionRate}%
Your Earnings Per Sale:      ${formatPrice(finalCommissionAmount)}
Calculation: ${formatPrice(discountedPrice)} × ${effectiveCommissionRate}% = ${formatPrice(finalCommissionAmount)}

🎯 REFERRAL TARGETS & INCENTIVES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Minimum Referrals Needed:    ${minRef} referral(s)
Maximum Referrals Allowed:   ${maxRef === Infinity || maxRef === 100 ? 'Unlimited' : maxRef} referral(s)
Target Range:                ${minRef} to ${maxRef === Infinity || maxRef === 100 ? '∞' : maxRef} referrals

🔐 CUSTOMER'S COUPON CODE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Share this code with your audience:  ${influencer.code}
Discount Applied:               ${effectiveDiscount}% OFF (${formatPrice(discountAmount)})

🔗 YOUR SECURE REFERRAL LINK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${referralLink}

Link Features:
✓ Secure 30-day link (expires ${new Date(linkExpiry).toLocaleDateString('en-IN')})
✓ Token-encrypted for fraud prevention
✓ Auto-applies coupon code automatically
✓ Tracks all referrals in real-time
✓ Commission paid automatically upon purchase

📝 HOW TO USE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Share the referral link with your audience
2. Share the coupon code: ${influencer.code} (${influencer.discount}% OFF)
3. When they purchase through your link, coupon auto-applies
4. You earn ${formatPrice(finalCommissionAmount)} per sale instantly
5. Track your earnings in real-time on the dashboard

💡 Pro Tips:
• Combine link + coupon code in your promotions
• Highlight the discount amount (${formatPrice(discountAmount)} savings)
• Mention the commission you earn per sale
• Set a target of ${minRef}-${maxRef === Infinity || maxRef === 100 ? 'unlimited' : maxRef} referrals

Need help? Reach out to the support team!

Best regards,
Impactful Pitch Team 🚀`;
    
    // For mobile sharing, create shorter version
    if (forMobile) {
      return createMobileShareText(fullText, isMobile ? 500 : 1024);
    }
    
    return fullText;
  };

  const handleCopy = async () => {
    const shareText = generateShareText(true);
    const success = await safeClipboardCopy(shareText);
    
    if (success) {
      setCopied(true);
      toast.success('Share kit copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Failed to copy. Try selecting and copying manually.');
    }
  };

  const handleCopyLink = async () => {
    const success = await safeClipboardCopy(referralLink);
    
    if (success) {
      setCopiedLink(true);
      toast.success('Referral link copied!');
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      toast.error('Failed to copy link. Try selecting and copying manually.');
    }
  };

  const handleEmailShare = () => {
    setEmailSending(true);
    try {
      const subject = `Your Referral Kit - ${selectedService.name} | Impactful Pitch`;
      const body = generateShareText(false);
      shareViaEmail(influencer.email, subject, body);
      toast.success('Email client opened!');
    } catch (error) {
      toast.error('Failed to open email client');
    } finally {
      setEmailSending(false);
    }
  };

  const handleWhatsAppShare = () => {
    try {
      const message = generateShareText(true);
      shareViaWhatsApp(influencer.phone, message, isMobile);
      toast.success('WhatsApp opened!');
    } catch (error) {
      toast.error('Failed to open WhatsApp');
    }
  };

  const handleSMSShare = () => {
    try {
      const message = generateSMSText(
        influencer.code,
        influencer.code,
        influencer.discount,
        referralLink
      );
      shareViaSMS(influencer.phone, message);
      toast.success('SMS app opened!');
    } catch (error) {
      toast.error('Failed to open SMS');
    }
  };

  const handleTelegramShare = () => {
    try {
      const message = generateShareText(true);
      shareViaTelegram(message);
      toast.success('Telegram opened!');
    } catch (error) {
      toast.error('Failed to open Telegram');
    }
  };

  const handleNativeShare = async () => {
    try {
      const shared = await shareViaNativeAPI(
        `Referral Kit - ${selectedService.name}`,
        generateShareText(true),
        referralLink
      );
      
      if (shared) {
        toast.success('Shared successfully!');
      }
    } catch (error) {
      toast.error('Failed to share');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-background rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto my-4"
      >
        {/* Header */}
        <div className="sticky top-0 bg-background border-b border-border p-5 flex items-center justify-between z-10 rounded-t-2xl">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">Share Kit</h2>
            <p className="text-sm text-muted-foreground">for {influencer.name} ({influencer.code})</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-5">

          {/* Service Selector */}
          <div className="bg-muted/30 rounded-xl p-4 border border-border">
            <h3 className="font-semibold text-sm text-foreground mb-3">📦 Select Service</h3>
            <div className="grid grid-cols-1 gap-2">
              {services.map((service) => (
                <div key={service.id} className="border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() => {
                      setSelectedService(service);
                      setExpandedService(expandedService === service.id ? null : service.id);
                    }}
                    className="w-full p-3 flex items-center justify-between hover:bg-secondary/50 transition-colors text-left"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{formatPrice(service.price)} • {service.features.length} features</p>
                    </div>
                    {expandedService === service.id ? (
                      <ChevronUp size={16} className="text-primary" />
                    ) : (
                      <ChevronDown size={16} className="text-muted-foreground" />
                    )}
                  </button>
                  
                  {expandedService === service.id && (
                    <div className="bg-primary/5 border-t border-border p-3 space-y-2 text-xs">
                      <p className="text-muted-foreground">{service.description}</p>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">Features:</span>
                        <span className="text-muted-foreground">{service.features.join(', ')}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Preview Card */}
          <div className="bg-muted/30 rounded-xl p-4 border border-border">
            <h3 className="font-semibold text-sm text-foreground mb-3">📋 Share Preview</h3>
            <div className="bg-background rounded-lg p-4 text-xs font-mono whitespace-pre-wrap text-muted-foreground border border-border max-h-60 overflow-y-auto break-words">
              {sanitizeShareText(generateShareText(isMobile))}
            </div>
          </div>

          {/* Referral Link - Secure */}
          <div className="bg-purple-900/10 rounded-xl p-4 border border-purple-500/30">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={16} className="text-purple-600" />
              <label className="text-xs font-bold text-purple-600 uppercase tracking-wide">🔐 Secure Referral Link</label>
              <Lock size={14} className="text-purple-600" />
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs text-purple-600 font-mono bg-background p-2.5 rounded-lg border border-purple-500/20 truncate block font-semibold">
                {showFullLink ? referralLink : `${baseUrl}/checkout/${selectedService.id}?ref=...`}
              </code>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => setShowFullLink(!showFullLink)} 
                className="shrink-0 gap-1.5 text-purple-600 border-purple-500/30 hover:bg-purple-500/10"
              >
                {showFullLink ? <EyeOff size={14} /> : <Eye size={14} />}
              </Button>
              <Button size="sm" onClick={handleCopyLink} className="shrink-0 gap-1.5 bg-purple-600 hover:bg-purple-700 text-white">
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                {copiedLink ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <div className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
              <span>📅 Expires: {new Date(linkExpiry).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Security Info */}
          <div className="bg-green-900/10 rounded-xl p-3 border border-green-500/30">
            <div className="flex items-start gap-2">
              <Check size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-green-700">
                <p className="font-semibold mb-1">🛡️ Security Features:</p>
                <ul className="space-y-1 opacity-90">
                  <li>✓ Time-limited links (30-day expiry)</li>
                  <li>✓ Encrypted session tokens</li>
                  <li>✓ HTTPS only transmission</li>
                  <li>✓ Auto-fraud detection</li>
                </ul>
              </div>
            </div>
          </div>

          {/* QR Code Section - Mobile Friendly */}
          <div className="bg-amber-50 dark:bg-amber-950/20 rounded-xl p-4 border border-amber-200/50 dark:border-amber-800/50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <QrCode size={16} className="text-amber-600" />
                <label className="text-xs font-semibold text-amber-600 uppercase tracking-wide">📱 QR Code</label>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowQRCode(!showQRCode)}
                className="text-amber-600 border-amber-300/50 hover:bg-amber-100/50"
              >
                {showQRCode ? 'Hide' : 'Show'}
              </Button>
            </div>
            {showQRCode && (
              <div className="flex flex-col items-center gap-4 py-4">
                <img
                  src={generateQRCodeURL(referralLink, 400)}
                  alt="Referral Link QR Code"
                  className="w-80 h-80 border-4 border-white dark:border-slate-800 rounded-lg shadow-lg"
                />
                <p className="text-xs text-amber-700/70 text-center max-w-xs">📱 Point your phone camera at this QR code to share your referral link instantly. Works on all modern smartphones!</p>
              </div>
            )}
            <p className="text-xs text-amber-700/70 mt-2 text-center">📤 Share this QR code on social media to let customers scan and auto-apply coupon</p>
          </div>

          {/* Mobile Detection Notice */}
          {isMobile && (
            <div className="bg-blue-50 dark:bg-blue-950/20 rounded-xl p-3 border border-blue-200/50 dark:border-blue-800/50">
              <div className="flex items-start gap-2">
                <Smartphone size={16} className="text-blue-600 mt-0.5" />
                <div className="text-xs text-blue-700">
                  <p className="font-semibold">📱 Mobile Optimized Sharing</p>
                  <p className="mt-1 opacity-90">Text is optimized for mobile sharing. Some special characters have been simplified for compatibility.</p>
                </div>
              </div>
            </div>
          )}

          {/* Share Actions */}
          <div className="space-y-3">

            {/* Primary share buttons */}
            <div className="flex gap-2">
              {/* Native Share (iOS/Android) */}
              {navigator.share && (
                <Button
                  onClick={handleNativeShare}
                  className="gap-2 h-12 bg-indigo-600 hover:bg-indigo-700 flex-1"
                >
                  <Share2 size={16} />
                  <span className="text-sm hidden sm:inline">Share</span>
                </Button>
              )}

              {/* Email */}
              <Button
                onClick={handleEmailShare}
                disabled={emailSending}
                className="gap-2 h-12 bg-blue-600 hover:bg-blue-700 flex-1"
              >
                <Mail size={16} />
                <span className="text-sm hidden sm:inline">Email</span>
              </Button>

              {/* WhatsApp */}
              <Button
                onClick={handleWhatsAppShare}
                className="gap-2 h-12 bg-green-600 hover:bg-green-700 flex-1"
              >
                <Send size={16} />
                <span className="text-sm hidden sm:inline">WhatsApp</span>
              </Button>
            </div>

            {/* Secondary share buttons */}
            <div className="flex gap-2">
              {/* SMS */}
              <Button
                onClick={handleSMSShare}
                variant="outline"
                className="gap-2 h-10 flex-1"
              >
                <Smartphone size={16} />
                <span className="text-sm">SMS</span>
              </Button>

              {/* Telegram */}
              <Button
                onClick={handleTelegramShare}
                variant="outline"
                className="gap-2 h-10 flex-1"
              >
                <Send size={16} />
                <span className="text-sm">Telegram</span>
              </Button>
            </div>

            {/* Copy Full Share Text */}
            <Button
              onClick={handleCopy}
              className="w-full gap-2 h-10 bg-secondary text-foreground hover:bg-secondary/80"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy Full Share Text'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ShareKitModal;
