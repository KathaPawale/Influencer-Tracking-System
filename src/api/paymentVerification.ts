/**
 * Backend API Handler - Payment Verification
 * 
 * This should be set up as a Supabase Edge Function or deployed as a separate backend endpoint.
 * 
 * Endpoint: POST /api/verify-payment
 * or
 * Supabase Edge Function: http://localhost:54321/functions/v1/verify-payment
 */

import { createClient } from '@supabase/supabase-js';
import * as crypto from 'crypto';

interface VerifyPaymentRequest {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

/**
 * EXAMPLE IMPLEMENTATION FOR SUPABASE EDGE FUNCTION
 */
export async function verifyPaymentWebhook(req: Request) {
  try {
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    const body: VerifyPaymentRequest = await req.json();
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
    } = body;

    // Verify signature
    const secret = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
    const isSignatureValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      secret
    );

    if (!isSignatureValid) {
      return new Response(
        JSON.stringify({ error: 'Invalid payment signature' }),
        { status: 400 }
      );
    }

    // Get Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Update payment status in database
    const { error: updateError } = await supabase
      .from('payments')
      .update({
        status: 'captured',
        gateway_payment_id: razorpay_payment_id,
        updated_at: new Date().toISOString(),
      })
      .eq('gateway_order_id', razorpay_order_id);

    if (updateError) {
      console.error('Database update error:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update payment status' }),
        { status: 500 }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        status: 'verified',
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Verification error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500 }
    );
  }
}

/**
 * Verify Razorpay signature
 */
function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  try {
    const signatureInput = `${orderId}|${paymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(signatureInput)
      .digest('hex');

    return expectedSignature === signature;
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
}

/**
 * ---------------------------------------------------------------
 * ALTERNATIVE: EXPRESS.JS BACKEND IMPLEMENTATION
 * ---------------------------------------------------------------
 * 
 * If you're using Express.js or another Node backend:
 */

/*
import Express from 'express';
import * as crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const app = Express();
app.use(Express.json());

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

app.post('/api/verify-payment', async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    const signatureInput = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(signatureInput)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    // Update payment in database
    const { error } = await supabase
      .from('payments')
      .update({
        status: 'captured',
        gateway_payment_id: razorpay_payment_id,
        updated_at: new Date().toISOString(),
      })
      .eq('gateway_order_id', razorpay_order_id);

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to update payment' });
    }

    return res.status(200).json({
      success: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error) {
    console.error('Verification error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(3001, () => {
  console.log('Payment verification API running on port 3001');
});
*/
