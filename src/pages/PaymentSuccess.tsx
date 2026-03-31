import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Download, Mail, Home, Eye } from 'lucide-react';
import { generateInvoicePDF } from '@/lib/invoiceGenerator';
import logo from '@/assets/ImpactfulPitchLogo.svg';

interface PaymentSuccessData {
  orderId: string;
  serviceName: string;
  serviceId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  originalPrice: number;
  discountAmount: number;
  discountPercent: number;
  finalPrice: number;
  couponCode?: string;
  influencerName?: string;
  paymentMethod: string;
  timestamp: string;
}

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [paymentData, setPaymentData] = useState<PaymentSuccessData | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    // Get payment data from location state first
    const state = location.state as PaymentSuccessData | null;
    
    if (state) {
      setPaymentData(state);
      // Store in localStorage as backup
      localStorage.setItem('lastPaymentData', JSON.stringify(state));
      return;
    }
    
    // Try to get from localStorage if direct navigation
    const storedData = localStorage.getItem('lastPaymentData');
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData) as PaymentSuccessData;
        setPaymentData(parsedData);
        return;
      } catch (e) {
        console.error('Failed to parse stored payment data:', e);
      }
    }
    
    // No data found, redirect to home
    navigate('/');
  }, [location, navigate]);

  const handleDownloadInvoice = async () => {
    if (!paymentData) return;

    setIsDownloading(true);
    try {
      // Generate and download invoice PDF
      const invoiceData = {
        orderId: paymentData.orderId,
        customerName: paymentData.customerName,
        email: paymentData.customerEmail,
        phone: paymentData.customerPhone,
        date: new Date(paymentData.timestamp).toLocaleDateString('en-IN'),
        amount: paymentData.finalPrice,
        serviceName: paymentData.serviceName,
        influencerName: paymentData.influencerName,
        paymentMethod: paymentData.paymentMethod as any,
        transactionId: paymentData.orderId,
      };

      await generateInvoicePDF(invoiceData);
    } catch (error) {
      console.error('Error generating invoice:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  if (!paymentData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 flex justify-center"
        >
          <img 
            src={logo} 
            alt="Impactful Pitch - Bringing Impact to your Pitch" 
            className="h-24 sm:h-32 md:h-40 w-auto max-w-full object-contain drop-shadow-md hover:drop-shadow-lg transition-all duration-300"
          />
        </motion.div>

        {/* Success Animation */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <motion.div
            className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <Check className="w-12 h-12 text-green-600" />
          </motion.div>

          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Payment Successful! 🎉
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Thank you for your purchase, {paymentData.customerName}!
          </p>
          <p className="text-gray-500">
            Your order has been processed and confirmed.
          </p>
        </motion.div>

        {/* Order Details */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
        >
          {/* Order Info Card */}
          <Card className="border-2 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-900">
                <Check className="w-5 h-5" />
                Order Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Order ID</p>
                <p className="text-lg font-mono font-bold text-gray-900">{paymentData.orderId}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Service</p>
                <p className="text-lg font-semibold text-gray-900">{paymentData.serviceName}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Date & Time</p>
                <p className="text-gray-900">
                  {paymentData.timestamp ? new Date(paymentData.timestamp).toLocaleString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                  }) : 'Just now'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Payment Method</p>
                <Badge className="bg-blue-600">
                  {paymentData.paymentMethod === 'card' && '💳 Card'}
                  {paymentData.paymentMethod === 'upi' && '📱 UPI'}
                  {paymentData.paymentMethod === 'bank_transfer' && '🏦 Bank Transfer'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Price Breakdown Card */}
          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-900">Price Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-700">Original Price:</span>
                <span className="font-semibold text-gray-900">
                  ₹{paymentData.originalPrice.toLocaleString('en-IN')}
                </span>
              </div>

              {paymentData.discountAmount > 0 && (
                <>
                  <div className="flex justify-between text-green-700">
                    <span>Discount ({paymentData.discountPercent}%):</span>
                    <span className="font-semibold">
                      -₹{paymentData.discountAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {paymentData.couponCode && (
                    <div className="pt-2 border-t border-green-300">
                      <p className="text-sm text-green-700">
                        ✓ Coupon Applied: <span className="font-bold">{paymentData.couponCode}</span>
                      </p>
                    </div>
                  )}
                </>
              )}

              <div className="pt-4 border-t-2 border-blue-200 flex justify-between">
                <span className="text-lg font-bold text-blue-900">Total Paid:</span>
                <span className="text-2xl font-bold text-green-600">
                  ₹{paymentData.finalPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Customer Info */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="text-lg font-semibold text-gray-900">{paymentData.customerName}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="text-gray-900">{paymentData.customerEmail}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="text-gray-900">{paymentData.customerPhone}</p>
              </div>

              {paymentData.influencerName && (
                <div>
                  <p className="text-sm text-gray-600">Referred By</p>
                  <p className="text-gray-900 font-semibold">{paymentData.influencerName}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-8"
        >
          <Button
            onClick={handleDownloadInvoice}
            disabled={isDownloading}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            size="lg"
          >
            <Download className="w-5 h-5" />
            {isDownloading ? 'Generating Invoice...' : 'Download Invoice PDF'}
          </Button>

          <Button
            onClick={() => {
              // Send email reminder
              const subject = `Your Invoice - ${paymentData.orderId}`;
              const body = `Check your invoice for order ${paymentData.orderId} totaling ₹${paymentData.finalPrice.toLocaleString('en-IN')}`;
              window.location.href = `mailto:${paymentData.customerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            }}
            variant="outline"
            className="flex items-center gap-2"
            size="lg"
          >
            <Mail className="w-5 h-5" />
            Send Invoice to Email
          </Button>
        </motion.div>

        {/* What's Next */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mb-12"
        >
          <Card className="bg-purple-50 border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="text-purple-900">What's Next?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                    1
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-purple-900">Check Your Email</p>
                  <p className="text-purple-700 text-sm">
                    We've sent your invoice and service details to {paymentData.customerEmail}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                    2
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-purple-900">Download Invoice</p>
                  <p className="text-purple-700 text-sm">
                    Click the button above to save your invoice for your records
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                    3
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-purple-900">Access Your Service</p>
                  <p className="text-purple-700 text-sm">
                    Your service materials and documents will be available within 24 hours
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                    4
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-purple-900">Contact Support</p>
                  <p className="text-purple-700 text-sm">
                    Questions? Reach out to support@pitchpowerhouse.com anytime
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Navigation Buttons */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            onClick={() => navigate('/')}
            className="bg-gray-900 hover:bg-gray-800 text-white flex items-center gap-2"
            size="lg"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </Button>

          <Button
            onClick={() => navigate('/services')}
            variant="outline"
            className="flex items-center gap-2"
            size="lg"
          >
            <Eye className="w-5 h-5" />
            Browse More Services
          </Button>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentSuccess;
