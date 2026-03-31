import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getServiceById, formatPrice } from '@/lib/servicesStore';
import { getReferralData, setCouponCode, calculateDiscount, captureReferral } from '@/lib/referralStore';
import { getInfluencerByCode, getInfluencers, updateInfluencer } from '@/lib/influencerStore';
import { createOrder, getOrdersByInfluencerId } from '@/lib/ordersStore';
import { generateInvoicePDF } from '@/lib/invoiceGenerator';
import { calculateCommissionForOrder } from '@/lib/commissionCalculator';
import { Check, Tag, ArrowLeft, CreditCard, Smartphone, Building2, AlertCircle, Loader } from 'lucide-react';
import { toast } from 'sonner';
import { onServicesChange } from '@/lib/dataSync';
import { razorpayService } from '@/api/razorpayService';
import { openRazorpayCheckout, formatAmountForRazorpay, loadRazorpayScript } from '@/api/razorpayCheckout';

type PaymentMethod = 'upi' | 'debit-card' | 'credit-card' | 'netbanking';

const Checkout = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(getServiceById(serviceId || ''));
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [influencerName, setInfluencerName] = useState<string | null>(null);
  const [isAutoApplied, setIsAutoApplied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [paymentError, setPaymentError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    upiId: '',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCVV: '',
    bankName: '',
    accountNumber: '',
  });

  useEffect(() => {
    // Capture referral from URL parameters
    captureReferral();
    
    const referral = getReferralData();
    if (referral?.couponCode && referral?.referralCode) {
      setAppliedCoupon(referral.couponCode);
      setReferralCode(referral.referralCode);
      setIsAutoApplied(true);
      
      // Get influencer name
      const influencer = getInfluencerByCode(referral.referralCode);
      if (influencer) {
        setInfluencerName(influencer.name);
      }
    }
  }, []);

  // Subscribe to service changes and reload if service is updated
  useEffect(() => {
    const unsubscribe = onServicesChange(() => {
      console.log('🔄 Service updated! Reloading checkout...');
      const updatedService = getServiceById(serviceId || '');
      if (updatedService) {
        setService(updatedService);
      } else {
        // Service was deleted
        toast.error('This service is no longer available');
        navigate('/services');
      }
    });

    return () => {
      unsubscribe();
    };
  }, [serviceId, navigate]);

  if (!service) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold mb-4">Service not found</h1>
          <Link to="/services" className="text-primary hover:underline">
            Back to Services
          </Link>
        </div>
      </div>
    );
  }

  // Only apply discount if customer came through an influencer referral link
  // Use service-specific discount if available, otherwise fall back to calculateDiscount
  let discountAmount = 0;
  let discountPercent = 0;
  let finalPrice = service.price;

  if (referralCode) {
    // Use service's serviceDiscount for referral customers
    const effectiveDiscount = service.serviceDiscount || 0;
    discountPercent = effectiveDiscount;
    discountAmount = Math.round(service.price * effectiveDiscount / 100);
    finalPrice = service.price - discountAmount;
  }

  const handleApplyCoupon = () => {
    // Only allow coupon application if customer came through an influencer
    if (!referralCode) {
      toast.error('Discounts are only available through influencer referral links');
      return;
    }

    if (!coupon.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }
    
    const testDiscount = calculateDiscount(service.price, coupon.toUpperCase());
    if (testDiscount.discountPercent > 0) {
      setAppliedCoupon(coupon.toUpperCase());
      setCouponCode(coupon.toUpperCase());
      toast.success(`Coupon applied! ${testDiscount.discountPercent}% off`);
    } else {
      toast.error('Invalid coupon code');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCoupon('');
    toast.info('Coupon removed');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData({ ...formData, [name]: digitsOnly });
    } else if (name === 'cardNumber') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 16);
      setFormData({ ...formData, [name]: digitsOnly });
    } else if (name === 'cardExpiry') {
      let formatted = value.replace(/\D/g, '');
      if (formatted.length >= 2) {
        formatted = formatted.slice(0, 2) + '/' + formatted.slice(2, 4);
      }
      setFormData({ ...formData, [name]: formatted });
    } else if (name === 'cardCVV') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 4);
      setFormData({ ...formData, [name]: digitsOnly });
    } else if (name === 'accountNumber') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 18);
      setFormData({ ...formData, [name]: digitsOnly });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');
    
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Generate internal order ID
      const internalOrderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Map payment method types
      const mapPaymentMethod = (method: PaymentMethod): 'card' | 'upi' | 'bank_transfer' => {
        if (method === 'netbanking') return 'bank_transfer';
        if (method === 'debit-card' || method === 'credit-card') return 'card';
        return 'upi';
      };

      // 1️⃣ CREATE RAZORPAY ORDER
      console.log('📦 Creating Razorpay order...');
      
      const razorpayResponse = await razorpayService.createOrder({
        amount: formatAmountForRazorpay(finalPrice),
        orderDescription: `Purchase of ${service.name}`,
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        serviceName: service.name,
        serviceId: service.id,
        orderId: internalOrderId,
        notes: {
          couponCode: appliedCoupon,
          influencerId: referralCode ? String(getInfluencerByCode(referralCode)?.id) : null,
          influencerName: influencerName,
        },
      });

      console.log('✅ Razorpay order created:', razorpayResponse.orderId);
      toast.loading('Redirecting to payment gateway...');

      // 2️⃣ OPEN RAZORPAY CHECKOUT MODAL
      openRazorpayCheckout({
        orderId: internalOrderId,
        razorpayOrderId: razorpayResponse.orderId,
        amount: finalPrice,
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        description: `${service.name} - Invoice: ${internalOrderId}`,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        method: getMappedPaymentMethod(paymentMethod),
        
        // On successful payment
        onSuccess: async (paymentResponse: any) => {
          console.log('✅ Payment authorized:', paymentResponse);
          toast.dismiss();
          
          try {
            // 3️⃣ VERIFY PAYMENT SIGNATURE
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(paymentResponse),
            });

            if (!verifyResponse.ok) {
              throw new Error('Payment verification failed');
            }

            // 4️⃣ CREATE LOCAL ORDER RECORD
            const paymentData = {
              customerName: formData.name,
              customerEmail: formData.email,
              customerPhone: formData.phone,
              serviceName: service.name,
              serviceId: service.id,
              originalPrice: service.price,
              discountAmount: discountAmount,
              discountPercent: discountPercent,
              finalPrice: finalPrice,
              couponCode: appliedCoupon || undefined,
              influencerId: referralCode ? String(getInfluencerByCode(referralCode)?.id) : undefined,
              influencerName: influencerName || undefined,
              paymentMethod: mapPaymentMethod(paymentMethod),
              transactionId: paymentResponse.razorpay_payment_id,
              discountMode: !!appliedCoupon,
              razorpayPaymentId: paymentResponse.razorpay_payment_id,
              razorpayOrderId: paymentResponse.razorpay_order_id,
            };

            const order = createOrder(paymentData);
            console.log('✅ Order created:', order.orderId);

            // 5️⃣ CALCULATE & RECORD INFLUENCER COMMISSION
            if (referralCode) {
              const influencer = getInfluencerByCode(referralCode);
              if (influencer) {
                const allOrders = getOrdersByInfluencerId(String(influencer.id));
                const totalReferrals = allOrders.length;

                const commissionInfo = calculateCommissionForOrder(finalPrice, totalReferrals);

                updateInfluencer(influencer.id, {
                  sales: (influencer.sales || 0) + 1,
                  revenue: (influencer.revenue || 0) + finalPrice,
                });

                console.log(`✅ Commission Recorded:`, {
                  influencer: influencer.name,
                  orderAmount: finalPrice,
                  totalReferrals: totalReferrals + 1,
                  tier: commissionInfo.tier,
                  commission: commissionInfo.totalCommission,
                  commissionRate: `${commissionInfo.baseCommissionRate}%`,
                });

                toast.success(
                  `✅ Commission recorded for ${influencer.name}: ₹${commissionInfo.totalCommission.toLocaleString('en-IN')}`
                );
              }
            }

            // 6️⃣ GENERATE INVOICE
            try {
              await generateInvoicePDF({
                orderId: order.orderId,
                customerName: formData.name,
                email: formData.email,
                phone: formData.phone,
                date: new Date().toLocaleDateString('en-IN'),
                amount: finalPrice,
                serviceName: service.name,
                influencerName: influencerName || undefined,
                paymentMethod: paymentMethod,
                transactionId: paymentResponse.razorpay_payment_id,
              });
            } catch (invoiceError) {
              console.error('Invoice generation error:', invoiceError);
            }

            // 7️⃣ REDIRECT TO SUCCESS PAGE
            toast.success('✅ Payment successful! Order placed.');
            setTimeout(() => {
              navigate('/checkout/success', {
                state: paymentData,
                replace: true,
              });
            }, 1500);

          } catch (error) {
            console.error('Error processing payment callback:', error);
            toast.error('Payment verified but order processing failed. Please contact support.');
          }
        },

        // On payment error
        onError: (error: any) => {
          console.error('❌ Payment failed:', error);
          toast.dismiss();
          setPaymentError(`Payment failed: ${error.message}`);
          toast.error(`Payment failed: ${error.message}`);
        },
      });

    } catch (error: any) {
      console.error('❌ Error initiating payment:', error);
      setPaymentError(error.message || 'Failed to initiate payment. Please try again.');
      toast.error(error.message || 'Failed to initiate payment.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper function to map payment method to Razorpay format
  const getMappedPaymentMethod = (method: PaymentMethod): 'upi' | 'card' | 'netbanking' | 'all' => {
    if (method === 'upi') return 'upi';
    if (method === 'netbanking') return 'netbanking';
    if (method === 'debit-card' || method === 'credit-card') return 'card';
    return 'all';
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="pt-24 sm:pt-32 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <Link to="/services" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 sm:mb-8 text-sm sm:text-base">
            <ArrowLeft size={18} />
            Back to Services
          </Link>

          {/* Auto-Applied Coupon Banner */}
          {isAutoApplied && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 sm:mb-8 p-4 sm:p-5 bg-success/10 border border-success/30 rounded-xl flex items-start gap-3"
            >
              <AlertCircle size={18} className="text-success flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-success mb-1 text-sm sm:text-base">
                  {influencerName ? `Coupon auto-applied from ${influencerName}` : 'Coupon auto-applied'}
                </h3>
                <p className="text-success/80 text-xs sm:text-sm">
                  You're getting {appliedCoupon} applied automatically. No code needed!
                </p>
              </div>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-5 gap-6 sm:gap-8">
            {/* Order Summary */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-2 order-2 lg:order-1"
            >
              <div className="glass-card p-5 sm:p-6 sticky top-24">
                <h2 className="font-display text-lg sm:text-xl font-bold mb-4 sm:mb-6">Order Summary</h2>
                
                <div className="border-b border-border pb-4 sm:pb-6 mb-4 sm:mb-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2">{service.name}</h2>
                      <p className="text-muted-foreground text-xs sm:text-sm">{service.shortDescription}</p>
                    </div>
                  </div>
                  
                  <ul className="mt-4 space-y-2">
                    {service.features.slice(0, 3).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-muted-foreground">
                        <Check size={14} className="text-success flex-shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pricing Info - Shows only if customer came through influencer */}
                <div className="mb-4 sm:mb-6">
                  {referralCode ? (
                    <>
                      <label className="text-xs sm:text-sm font-medium text-foreground mb-2 block">✓ Influencer Discount Applied</label>
                      <div className="flex items-center justify-between p-3 bg-success/10 rounded-lg border border-success/20">
                        <div className="flex items-center gap-2">
                          <Tag size={16} className="text-success" />
                          <div>
                            <span className="text-success font-medium text-sm">{appliedCoupon}</span>
                            <span className="text-xs text-success/70 ml-1">({discountPercent}% off)</span>
                            {influencerName && <p className="text-xs text-success/60 mt-0.5">Via {influencerName}</p>}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 sm:space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">{formatPrice(service.price)}</span>
                  </div>
                  {referralCode && appliedCoupon && (
                    <div className="flex justify-between text-success">
                      <span>Discount ({discountPercent}%)</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-border">
                    <span className="font-semibold text-foreground text-base">Total</span>
                    <span className="font-bold text-xl sm:text-2xl text-foreground">{formatPrice(finalPrice)}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Checkout Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-3 order-1 lg:order-2"
            >
              <div className="glass-card p-5 sm:p-8">
                <h2 className="font-display text-xl sm:text-2xl font-bold mb-6 sm:mb-8">Complete Your Order</h2>

                <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                  {/* Contact Details */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-foreground text-sm sm:text-base">Contact Information</h3>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">
                          Full Name <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="input-styled text-sm"
                          placeholder="John Doe"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">
                          Email <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="input-styled text-sm"
                          placeholder="john@company.com"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">
                          Phone <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="input-styled text-sm"
                          placeholder="+91 98765 43210"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">
                          Company Name
                        </label>
                        <input
                          type="text"
                          name="company"
                          value={formData.company}
                          onChange={handleInputChange}
                          className="input-styled text-sm"
                          placeholder="Your Startup Inc."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-foreground text-sm sm:text-base">Payment Method</h3>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('upi')}
                        className={`p-3 sm:p-4 rounded-xl border-2 flex flex-col items-center gap-1 sm:gap-2 transition-all ${
                          paymentMethod === 'upi' 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <Smartphone size={20} className={paymentMethod === 'upi' ? 'text-primary' : 'text-muted-foreground'} />
                        <span className="text-xs sm:text-sm font-medium">UPI</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('debit-card')}
                        className={`p-3 sm:p-4 rounded-xl border-2 flex flex-col items-center gap-1 sm:gap-2 transition-all ${
                          paymentMethod === 'debit-card' 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <CreditCard size={20} className={paymentMethod === 'debit-card' ? 'text-primary' : 'text-muted-foreground'} />
                        <span className="text-xs sm:text-sm font-medium">Debit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('credit-card')}
                        className={`p-3 sm:p-4 rounded-xl border-2 flex flex-col items-center gap-1 sm:gap-2 transition-all ${
                          paymentMethod === 'credit-card' 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <CreditCard size={20} className={paymentMethod === 'credit-card' ? 'text-primary' : 'text-muted-foreground'} />
                        <span className="text-xs sm:text-sm font-medium">Credit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('netbanking')}
                        className={`p-3 sm:p-4 rounded-xl border-2 flex flex-col items-center gap-1 sm:gap-2 transition-all ${
                          paymentMethod === 'netbanking' 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <Building2 size={20} className={paymentMethod === 'netbanking' ? 'text-primary' : 'text-muted-foreground'} />
                        <span className="text-xs sm:text-sm font-medium">Banking</span>
                      </button>
                    </div>

                    {/* Error Message */}
                    {paymentError && (
                      <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
                        <p className="text-sm text-destructive">{paymentError}</p>
                      </div>
                    )}

                    {/* UPI ID Input */}
                    {paymentMethod === 'upi' && (
                      <div>
                        <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">UPI ID</label>
                        <input
                          type="text"
                          name="upiId"
                          value={formData.upiId}
                          onChange={handleInputChange}
                          className="input-styled text-sm"
                          placeholder="yourname@upi"
                        />
                        <p className="text-xs text-muted-foreground mt-2">You'll be redirected to your UPI app (GPay, PhonePe, Paytm, BHIM)</p>
                      </div>
                    )}

                    {/* Debit Card Fields */}
                    {(paymentMethod === 'debit-card' || paymentMethod === 'credit-card') && (
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">Card Number</label>
                          <input
                            type="text"
                            name="cardNumber"
                            value={formData.cardNumber.replace(/(.{4})/g, '$1 ').trim()}
                            onChange={handleInputChange}
                            maxLength={19}
                            className="input-styled text-sm font-mono"
                            placeholder="1234 5678 9012 3456"
                          />
                        </div>
                        
                        <div>
                          <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">Name on Card</label>
                          <input
                            type="text"
                            name="cardName"
                            value={formData.cardName}
                            onChange={handleInputChange}
                            className="input-styled text-sm"
                            placeholder="John Doe"
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">Expiry (MM/YY)</label>
                            <input
                              type="text"
                              name="cardExpiry"
                              value={formData.cardExpiry}
                              onChange={handleInputChange}
                              maxLength={5}
                              className="input-styled text-sm font-mono"
                              placeholder="12/27"
                            />
                          </div>
                          <div>
                            <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">CVV</label>
                            <input
                              type="password"
                              name="cardCVV"
                              value={formData.cardCVV}
                              onChange={handleInputChange}
                              maxLength={4}
                              className="input-styled text-sm font-mono"
                              placeholder="123"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Net Banking Fields */}
                    {paymentMethod === 'netbanking' && (
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">Select Your Bank</label>
                          <select
                            name="bankName"
                            value={formData.bankName}
                            onChange={handleInputChange}
                            className="w-full p-2.5 rounded-lg border border-border bg-background text-foreground text-sm"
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
                          <label className="text-xs sm:text-sm font-medium text-foreground mb-1.5 block">Account Number</label>
                          <input
                            type="text"
                            name="accountNumber"
                            value={formData.accountNumber}
                            onChange={handleInputChange}
                            className="input-styled text-sm font-mono"
                            placeholder="0123456789"
                          />
                        </div>
                        
                        <p className="text-xs text-muted-foreground">You'll be redirected to your bank's secure login page</p>
                      </div>
                    )}
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full btn-hero disabled:opacity-50 disabled:cursor-not-allowed !text-base"
                  >
                    {isProcessing ? 'Processing...' : `Pay ${formatPrice(finalPrice)}`}
                  </button>

                  <p className="text-xs text-center text-muted-foreground">
                    By completing this purchase, you agree to our Terms of Service and Privacy Policy.
                    You'll receive an invoice via email.
                  </p>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Checkout;
