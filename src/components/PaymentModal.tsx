import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Service, formatPrice } from '@/lib/servicesStore';
import { X, ArrowLeft, ArrowRight, Check, Mail, Download, Smartphone, CreditCard, Building2, CheckCircle2, Clock, Shield, Users, Star, Zap, Tag, Percent } from 'lucide-react';
import { getCouponCode, getReferralData, validateCoupon, calculateDiscount, setCouponCode } from '@/lib/referralStore';
import { commissionService } from '@/lib/commissionService';
import { getInfluencers, updateInfluencerStats, refreshInfluencersData } from '@/lib/influencerStore';
import { createOrder } from '@/lib/ordersStore';
import { generateInvoicePDF } from '@/lib/invoiceGenerator';
import { toast } from 'sonner';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service;
}

type PaymentStep = 'overview' | 'details' | 'method' | 'success';
type PaymentMethod = 'upi' | 'card' | 'netbanking';

export const PaymentModal = ({ isOpen, onClose, service }: PaymentModalProps) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<PaymentStep>('overview');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    upiId: '',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCVV: '',
    bankName: '',
    accountNumber: '',
  });
  const [phoneError, setPhoneError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [orderId] = useState(`IP${Date.now().toString().slice(-10)}`);
  const [invoiceNo] = useState(`INV-2026-${orderId}`);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState('');
  const [referralSource, setReferralSource] = useState<string | null>(null);

  // Auto-apply coupon from referral link
  useEffect(() => {
    const savedCoupon = getCouponCode();
    const referral = getReferralData();
    if (savedCoupon) {
      const { valid } = validateCoupon(savedCoupon);
      if (valid) {
        setAppliedCoupon(savedCoupon);
        setCouponInput(savedCoupon);
      }
    }
    if (referral?.referralCode) {
      setReferralSource(referral.referralCode);
    }
  }, []);

  // Use service-specific discount for referral customers, not the old validateCoupon logic
  const discount = referralSource 
    ? {
        discountAmount: Math.round(service.price * (service.serviceDiscount || 0) / 100),
        discountPercent: service.serviceDiscount || 0,
        finalPrice: service.price - Math.round(service.price * (service.serviceDiscount || 0) / 100)
      }
    : { discountAmount: 0, discountPercent: 0, finalPrice: service.price };

  const handleApplyCoupon = () => {
    // Only allow coupon application if customer came through an influencer
    if (!referralSource) {
      setCouponError('Discounts are only available through influencer referral links');
      return;
    }

    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code');
      return;
    }
    const { valid } = validateCoupon(code);
    if (valid) {
      setAppliedCoupon(code);
      setCouponCode(code);
      setCouponError('');
    } else {
      setCouponError('Invalid coupon code');
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      // Only allow digits and limit to 10
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData({ ...formData, [name]: digitsOnly });
      
      if (digitsOnly.length > 0 && digitsOnly.length !== 10) {
        setPhoneError('Phone number must be exactly 10 digits');
      } else {
        setPhoneError('');
      }
    } else if (name === 'cardNumber') {
      // Only allow digits and limit to 16
      const digitsOnly = value.replace(/\D/g, '').slice(0, 16);
      setFormData({ ...formData, [name]: digitsOnly });
    } else if (name === 'cardExpiry') {
      // Format as MM/YY
      let formatted = value.replace(/\D/g, '');
      if (formatted.length >= 2) {
        formatted = formatted.slice(0, 2) + '/' + formatted.slice(2, 4);
      }
      setFormData({ ...formData, [name]: formatted });
    } else if (name === 'cardCVV') {
      // Only allow digits and limit to 3-4
      const digitsOnly = value.replace(/\D/g, '').slice(0, 4);
      setFormData({ ...formData, [name]: digitsOnly });
    } else if (name === 'accountNumber') {
      // Only allow digits
      const digitsOnly = value.replace(/\D/g, '').slice(0, 18);
      setFormData({ ...formData, [name]: digitsOnly });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const isPhoneValid = formData.phone.length === 10;

  const handleProceedToPayment = () => {
    if (!formData.fullName || !formData.email || !isPhoneValid) {
      return;
    }
    setStep('method');
  };

  const handlePayment = async () => {
    // Validate payment method specific fields
    setPaymentError('');
    
    if (paymentMethod === 'upi') {
      if (!formData.upiId.trim()) {
        setPaymentError('Please enter your UPI ID');
        return;
      }
      if (!formData.upiId.includes('@')) {
        setPaymentError('Please enter a valid UPI ID (e.g., yourname@upi)');
        return;
      }
    } else if (paymentMethod === 'card') {
      if (!formData.cardNumber || formData.cardNumber.length !== 16) {
        setPaymentError('Card number must be 16 digits');
        return;
      }
      if (!formData.cardName.trim()) {
        setPaymentError('Please enter name on card');
        return;
      }
      if (!formData.cardExpiry || formData.cardExpiry.length !== 5) {
        setPaymentError('Please enter valid expiry date (MM/YY)');
        return;
      }
      if (!formData.cardCVV || formData.cardCVV.length < 3) {
        setPaymentError('Please enter valid CVV (3-4 digits)');
        return;
      }
    } else if (paymentMethod === 'netbanking') {
      if (!formData.bankName.trim()) {
        setPaymentError('Please select a bank');
        return;
      }
      if (!formData.accountNumber || formData.accountNumber.length < 9) {
        setPaymentError('Please enter a valid account number');
        return;
      }
    }
    
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Find influencer by referral source - NO DEFAULT for direct sales
    const influencers = getInfluencers();
    let influencerId: number | undefined = undefined;
    let influencerName: string | undefined = undefined;
    
    if (referralSource) {
      const influencer = influencers.find(inf => inf.code === referralSource);
      if (influencer) {
        influencerId = influencer.id;
        influencerName = influencer.name;
      }
    }

    // Create order record
    const orderData = {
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
      influencerId: influencerId?.toString(),
      influencerName: influencerName,
      paymentMethod,
      transactionId: `TXN-${Date.now()}`,
      discountMode: !!appliedCoupon,
    };
    
    const createdOrder = createOrder({
      ...orderData,
      paymentMethod: (orderData.paymentMethod === 'netbanking' ? 'bank_transfer' : orderData.paymentMethod) as any
    });
    
    // Record commission immediately after payment - ONLY for influencer-referred sales
    let commissionAmount = 0;
    if (influencerId && influencerName) {
      const commissionCalc = commissionService.calculateCommission(influencerId, discount.finalPrice, service.id);
      if (commissionCalc) {
        commissionAmount = commissionCalc.amount;
        commissionService.recordCommission({
          orderId: createdOrder.orderId,
          influencerId,
          influencerName,
          serviceId: service.id,
          serviceName: service.name,
          orderAmount: discount.finalPrice,
          originalPrice: service.price,
          discountAmount: discount.discountAmount,
          discountPercent: discount.discountPercent,
          couponCode: appliedCoupon || undefined,
          customerName: formData.fullName,
          customerEmail: formData.email,
          baseCommissionRate: commissionCalc.baseRate,
          commissionRate: commissionCalc.finalRate,
          commissionAmount: commissionCalc.amount,
          customerCount: commissionCalc.customerCount,
          status: 'pending',
          customerId: `CUST-${createdOrder.orderId}`,
          paymentMethod,
        });
        
        // Update influencer stats
        updateInfluencerStats(influencerId, {
          sales: 1,
          revenue: discount.finalPrice,
        });
        
        refreshInfluencersData();
      }
    } else {
      // Direct sale - no commission recorded
      console.log('📊 Direct sale recorded (no influencer) - Order ID:', createdOrder.orderId);
    }
    
    // Prepare payment data
    const paymentData = {
      orderId: createdOrder.orderId,
      serviceName: service.name,
      serviceId: service.id,
      customerName: formData.fullName,
      customerEmail: formData.email,
      customerPhone: formData.phone,
      originalPrice: service.price,
      discountAmount: discount.discountAmount,
      discountPercent: discount.discountPercent,
      finalPrice: discount.finalPrice,
      couponCode: appliedCoupon || undefined,
      influencerName: influencerName,
      paymentMethod,
      timestamp: new Date().toISOString(),
    };
    
    // Store in localStorage 
    localStorage.setItem('lastPaymentData', JSON.stringify(paymentData));
    
    setIsProcessing(false);
    
    // Show success notification
    toast.success(`✅ Payment successful! Order #${createdOrder.orderId}`);
    
    // Emit events to notify other components (Admin Commission Page, Dashboard, etc.)
    window.dispatchEvent(new CustomEvent('paymentProcessed', { 
      detail: { 
        orderId: createdOrder.orderId, 
        influencerId,
        influencerName,
        commissionAmount
      } 
    }));
    window.dispatchEvent(new CustomEvent('commissionUpdated', { 
      detail: { timestamp: Date.now() } 
    }));
    
    // Trigger localStorage change event for cross-tab sync
    try {
      const commKey = 'pitch_powerhouse_commissions';
      const current = localStorage.getItem(commKey);
      localStorage.setItem(commKey + '_update', current);
      localStorage.removeItem(commKey + '_update');
    } catch (e) {
      console.log('Storage event trigger skipped');
    }
    
    // Generate invoice PDF
    try {
      await generateInvoicePDF({
        orderId: createdOrder.orderId,
        customerName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        date: new Date().toISOString(),
        amount: Math.round(discount.finalPrice),
        serviceName: service.name,
        influencerName: influencerName || undefined,
        paymentMethod: paymentMethod as any,
        transactionId: `TXN-${Date.now()}`,
      });
    } catch (invoiceError) {
      console.error('Invoice generation error:', invoiceError);
      // Continue even if invoice generation fails
    }
    
    // Navigate directly to success page
    navigate('/checkout/success', { state: paymentData });
    handleClose();
  };

  const handleClose = () => {
    setStep('overview');
    setFormData({ 
      fullName: '', 
      email: '', 
      phone: '', 
      upiId: '',
      cardNumber: '',
      cardName: '',
      cardExpiry: '',
      cardCVV: '',
      bankName: '',
      accountNumber: '',
    });
    setPhoneError('');
    setPaymentError('');
    onClose();
  };

  const handleDownloadPDF = () => {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(`Invoice: ${invoiceNo}\nService: ${service.name}\nAmount: ${formatPrice(service.price)}\nCustomer: ${formData.fullName}\nEmail: ${formData.email}`));
    element.setAttribute('download', `${invoiceNo}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const registrationSteps = [
    { icon: Zap, title: 'Choose Service', description: 'Select your preferred package' },
    { icon: Users, title: 'Fill Details', description: 'Enter your contact information' },
    { icon: CreditCard, title: 'Make Payment', description: 'Secure payment via UPI/Card' },
    { icon: CheckCircle2, title: 'Get Access', description: 'Instant access to your service' },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-0 bg-background border-border">
        <AnimatePresence mode="wait">
          {/* Step 0: Service Overview */}
          {step === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">{service.name}</h2>
                <button onClick={handleClose} className="text-muted-foreground hover:text-foreground">
                  <X size={20} />
                </button>
              </div>

              {/* Service Highlights */}
              <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-2xl p-5 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Star className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground capitalize">{service.category.replace('-', ' ')}</p>
                    <p className="text-3xl font-bold text-foreground">{formatPrice(service.price)}</p>
                  </div>
                </div>
                <p className="text-muted-foreground">{service.description}</p>
              </div>

              {/* Features Grid */}
              <div className="mb-6">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Check className="w-5 h-5 text-success" />
                  What's Included
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.features.map((feature, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-2 p-3 rounded-lg bg-secondary/50 border border-border/50"
                    >
                      <CheckCircle2 size={16} className="text-success mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-foreground">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-success" />
                  <span>100% Secure</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>Instant Access</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4 text-primary" />
                  <span>500+ Happy Clients</span>
                </div>
              </div>

              {/* How to Register Steps */}
              <div className="mb-6">
                <h3 className="font-semibold text-foreground mb-4">How to Register</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {registrationSteps.map((stepItem, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="relative p-3 rounded-xl bg-card border border-border text-center"
                    >
                      <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </div>
                      <stepItem.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                      <p className="text-xs font-semibold text-foreground">{stepItem.title}</p>
                      <p className="text-[10px] text-muted-foreground">{stepItem.description}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => setStep('details')}
                className="w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-6 rounded-xl font-semibold text-base"
              >
                Continue to Register
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          )}

          {/* Step 1: Customer Details */}
          {step === 'details' && (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <button onClick={() => setStep('overview')} className="flex items-center gap-2 text-foreground hover:text-primary">
                  <ArrowLeft size={20} />
                  <span className="font-semibold">Your Details</span>
                </button>
                <button onClick={handleClose} className="text-muted-foreground hover:text-foreground">
                  <X size={20} />
                </button>
              </div>

              {/* Order Summary */}
              <div className="bg-secondary/50 rounded-xl p-4 mb-6">
                <h3 className="font-semibold text-sm text-muted-foreground mb-3">Order Summary</h3>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-foreground">{service.name}</p>
                    <p className="text-sm text-primary">One-time purchase</p>
                  </div>
                  <p className="font-semibold text-foreground">{formatPrice(service.price)}</p>
                </div>

                {/* Coupon Code Input */}
                {referralSource ? (
                  <div className="border-t border-border pt-3 mt-3">
                    {referralSource && !appliedCoupon && (
                      <p className="text-xs text-primary mb-2 flex items-center gap-1">
                        <Tag size={12} />
                        ✓ Referred by <span className="font-bold">{referralSource}</span>
                      </p>
                    )}
                    
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-success/10 border border-success/30">
                        <div className="flex items-center gap-2">
                          <Percent size={16} className="text-success" />
                          <span className="text-sm font-semibold text-success">{appliedCoupon}</span>
                          <span className="text-xs text-success">({discount.discountPercent}% off)</span>
                        </div>
                        <button onClick={handleRemoveCoupon} className="text-xs text-muted-foreground hover:text-destructive">
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter coupon code"
                          value={couponInput}
                          onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponError(''); }}
                          className="text-sm uppercase"
                        />
                        <Button variant="outline" onClick={handleApplyCoupon} className="shrink-0 text-sm">
                          Apply
                        </Button>
                      </div>
                    )}
                    {couponError && <p className="text-xs text-destructive mt-1">{couponError}</p>}
                  </div>
                ) : null}

                {/* Price Breakdown */}
                {referralSource && appliedCoupon && (
                  <div className="border-t border-border pt-3 mt-3 space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">{formatPrice(service.price)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-success">
                      <span>Discount ({discount.discountPercent}%)</span>
                      <span>-{formatPrice(discount.discountAmount)}</span>
                    </div>
                  </div>
                )}

                <div className="border-t border-border pt-3 mt-3 flex justify-between">
                  <p className="font-semibold text-foreground">Total</p>
                  <div className="text-right">
                    {referralSource && appliedCoupon && (
                      <p className="text-sm text-muted-foreground line-through">{formatPrice(service.price)}</p>
                    )}
                    <p className="font-bold text-xl text-primary">{formatPrice(discount.finalPrice)}</p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="fullName" className="text-sm font-medium">
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="mt-1.5 border-primary/30 focus:border-primary"
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email Address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="mt-1.5"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Invoice will be sent to this email</p>
                </div>

                <div>
                  <Label htmlFor="phone" className="text-sm font-medium">
                    Phone Number <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">+91</span>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={handleInputChange}
                      maxLength={10}
                      className={`pl-12 ${phoneError ? 'border-destructive' : ''}`}
                    />
                  </div>
                  {phoneError && (
                    <p className="text-xs text-destructive mt-1">{phoneError}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.phone.length}/10 digits
                  </p>
                </div>
              </div>

              <Button
                onClick={handleProceedToPayment}
                disabled={!formData.fullName || !formData.email || !isPhoneValid}
                className="w-full mt-6 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-6 rounded-xl font-semibold text-base"
              >
                Proceed to Payment
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          )}

          {/* Step 2: Payment Method */}
          {step === 'method' && (
            <motion.div
              key="method"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <button onClick={() => setStep('details')} className="flex items-center gap-2 text-foreground hover:text-primary">
                  <ArrowLeft size={20} />
                  <span className="font-semibold">Select Payment Method</span>
                </button>
                <button onClick={handleClose} className="text-muted-foreground hover:text-foreground">
                  <X size={20} />
                </button>
              </div>

              {/* Amount Display */}
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-6 text-center mb-6">
                <p className="text-sm text-muted-foreground mb-1">Amount to Pay</p>
                {appliedCoupon && (
                  <p className="text-sm text-muted-foreground line-through">{formatPrice(service.price)}</p>
                )}
                <p className="text-3xl font-bold text-primary">{formatPrice(discount.finalPrice)}</p>
                {appliedCoupon && (
                  <p className="text-xs text-success mt-1">🎉 {discount.discountPercent}% discount applied</p>
                )}
              </div>

              {/* Payment Options */}
              <div className="space-y-3 mb-6">
                <label 
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="w-5 h-5 text-primary"
                  />
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">UPI</p>
                    <p className="text-sm text-muted-foreground">GPay, PhonePe, Paytm, BHIM</p>
                  </div>
                </label>

                <label 
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="w-5 h-5 text-primary"
                  />
                  <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Credit / Debit Card</p>
                    <p className="text-sm text-muted-foreground">Visa, Mastercard, RuPay</p>
                  </div>
                </label>

                <label 
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'netbanking' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="netbanking"
                    checked={paymentMethod === 'netbanking'}
                    onChange={() => setPaymentMethod('netbanking')}
                    className="w-5 h-5 text-primary"
                  />
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Net Banking</p>
                    <p className="text-sm text-muted-foreground">All major banks supported</p>
                  </div>
                </label>
              </div>

              {/* Error Message */}
              {paymentError && (
                <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
                  <p className="text-sm text-destructive">{paymentError}</p>
                </div>
              )}

              {/* UPI ID Input */}
              {paymentMethod === 'upi' && (
                <div className="mb-6">
                  <Label htmlFor="upiId" className="text-sm font-medium">UPI ID</Label>
                  <Input
                    id="upiId"
                    name="upiId"
                    placeholder="yourname@upi"
                    value={formData.upiId}
                    onChange={handleInputChange}
                    className="mt-1.5"
                  />
                  <p className="text-xs text-muted-foreground mt-2">You'll be redirected to your UPI app to complete the payment</p>
                </div>
              )}

              {/* Credit/Debit Card Input */}
              {paymentMethod === 'card' && (
                <div className="space-y-4 mb-6">
                  <div>
                    <Label htmlFor="cardNumber" className="text-sm font-medium">Card Number</Label>
                    <Input
                      id="cardNumber"
                      name="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={formData.cardNumber.replace(/(.{4})/g, '$1 ').trim()}
                      onChange={handleInputChange}
                      maxLength={19}
                      className="mt-1.5 font-mono"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="cardName" className="text-sm font-medium">Name on Card</Label>
                    <Input
                      id="cardName"
                      name="cardName"
                      placeholder="John Doe"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      className="mt-1.5"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cardExpiry" className="text-sm font-medium">Expiry (MM/YY)</Label>
                      <Input
                        id="cardExpiry"
                        name="cardExpiry"
                        placeholder="12/27"
                        value={formData.cardExpiry}
                        onChange={handleInputChange}
                        maxLength={5}
                        className="mt-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <Label htmlFor="cardCVV" className="text-sm font-medium">CVV</Label>
                      <Input
                        id="cardCVV"
                        name="cardCVV"
                        placeholder="123"
                        value={formData.cardCVV}
                        onChange={handleInputChange}
                        maxLength={4}
                        type="password"
                        className="mt-1.5 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Net Banking Input */}
              {paymentMethod === 'netbanking' && (
                <div className="space-y-4 mb-6">
                  <div>
                    <Label htmlFor="bankName" className="text-sm font-medium">Select Your Bank</Label>
                    <select
                      id="bankName"
                      name="bankName"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="w-full mt-1.5 p-2.5 rounded-lg border border-border bg-background text-foreground text-sm"
                    >
                      <option value="">-- Select Bank --</option>
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="SBI">State Bank of India (SBI)</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra">Kotak Mahindra Bank</option>
                      <option value="Punjab National Bank">Punjab National Bank (PNB)</option>
                      <option value="Bank of Baroda">Bank of Baroda (BOB)</option>
                      <option value="Yes Bank">Yes Bank</option>
                      <option value="IndusInd Bank">IndusInd Bank</option>
                      <option value="IDBI Bank">IDBI Bank</option>
                      <option value="Other Bank">Other Bank</option>
                    </select>
                  </div>
                  
                  <div>
                    <Label htmlFor="accountNumber" className="text-sm font-medium">Account Number</Label>
                    <Input
                      id="accountNumber"
                      name="accountNumber"
                      placeholder="0123456789"
                      value={formData.accountNumber}
                      onChange={handleInputChange}
                      className="mt-1.5 font-mono"
                    />
                  </div>
                  
                  <p className="text-xs text-muted-foreground">You'll be redirected to your bank's secure login page</p>
                </div>
              )}

              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-6 rounded-xl font-semibold text-base"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Processing...
                  </span>
                ) : (
                  `Pay ${formatPrice(discount.finalPrice)}`
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground mt-4">
                🔒 Your payment is secured with 256-bit SSL encryption
              </p>
            </motion.div>
          )}

          {/* Step 3: Success */}
          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="p-6 text-center"
            >
              <button onClick={handleClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
                <X size={20} />
              </button>

              {/* Success Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-success/10 flex items-center justify-center"
              >
                <CheckCircle2 className="w-12 h-12 text-success" />
              </motion.div>

              <h2 className="text-2xl font-bold text-success mb-2">Payment Successful!</h2>
              <p className="text-muted-foreground mb-6">Thank you for your purchase</p>

              {/* Order Details */}
              <div className="bg-secondary/50 rounded-xl p-4 mb-6 text-left">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order ID</span>
                    <span className="font-semibold text-foreground">{orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid</span>
                    <span className="font-semibold text-foreground">{formatPrice(discount.finalPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Service</span>
                    <span className="font-semibold text-foreground">{service.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Customer</span>
                    <span className="font-semibold text-foreground">{formData.fullName}</span>
                  </div>
                </div>
              </div>

              {/* Invoice Info */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
                <div className="flex items-center justify-center gap-2 text-primary mb-2">
                  <Mail size={18} />
                  <span className="font-medium">Invoice sent to {formData.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Invoice No: {invoiceNo}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadPDF}
                    className="flex items-center gap-2 border-primary text-primary hover:bg-primary/10"
                  >
                    <Download size={16} />
                    Download PDF
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1 py-6 rounded-xl"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    const paymentData = {
                      orderId,
                      serviceName: service.name,
                      serviceId: service.id,
                      customerName: formData.fullName,
                      customerEmail: formData.email,
                      customerPhone: formData.phone,
                      originalPrice: service.price,
                      discountAmount: discount.discountAmount,
                      discountPercent: discount.discountPercent,
                      finalPrice: discount.finalPrice,
                      couponCode: appliedCoupon || undefined,
                      influencerName: referralSource || 'Katha Pawale',
                      paymentMethod,
                      timestamp: new Date().toISOString(),
                    };
                    
                    // Store in localStorage as backup
                    localStorage.setItem('lastPaymentData', JSON.stringify(paymentData));
                    
                    // Navigate with state
                    navigate('/checkout/success', { state: paymentData });
                    handleClose();
                  }}
                  className="flex-1 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-6 rounded-xl"
                >
                  <Check size={18} className="mr-2" />
                  View Details
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};
