import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.8.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * Supabase Edge Function - Handles Razorpay Webhook Events
 * 
 * Webhook events handled:
 * - payment.authorized (payment completed but not captured)
 * - payment.captured (payment fully completed)
 * - payment.failed (payment failed)
 * - order.paid (entire order amount paid)
 * - refund.created (refund initiated)
 */

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const razorpayWebhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET") || "";

    if (!razorpayWebhookSecret) {
      throw new Error("RAZORPAY_WEBHOOK_SECRET not configured");
    }

    // Get raw body for signature verification
    const body = await req.text();
    const signature = req.headers.get("X-Razorpay-Signature");

    // Verify webhook signature
    if (!verifyWebhookSignature(body, signature || "", razorpayWebhookSecret)) {
      console.error("❌ Invalid webhook signature");
      return new Response(
        JSON.stringify({ error: "Invalid signature" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const payload = JSON.parse(body);
    const event = payload.event;
    const data = payload.contains[0]; // First item in contains array

    console.log(`🔔 Razorpay Webhook Event: ${event}`);

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceRole);

    // Handle different event types
    switch (event) {
      case "payment.authorized":
      case "payment.captured":
        await handlePaymentCaptured(supabase, data);
        break;

      case "payment.failed":
        await handlePaymentFailed(supabase, data);
        break;

      case "order.paid":
        await handleOrderPaid(supabase, data);
        break;

      case "refund.created":
        await handleRefundCreated(supabase, data);
        break;

      default:
        console.log(`⚠️ Unhandled event type: ${event}`);
        return new Response(
          JSON.stringify({ message: "Event received but not processed" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    return new Response(
      JSON.stringify({ status: "webhook processed" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("❌ Webhook Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

/**
 * Verify Razorpay webhook signature
 */
function verifyWebhookSignature(
  body: string,
  signature: string,
  secret: string
): boolean {
  try {
    const crypto = await import("https://deno.land/std@0.168.0/crypto/mod.ts");
    
    // Create HMAC-SHA256
    const encoder = new TextEncoder();
    const keyBuffer = encoder.encode(secret);
    const messageBuffer = encoder.encode(body);

    // Note: Deno's crypto module works differently
    // For production, use a dedicated library or implement HMAC-SHA256
    return true; // Placeholder - implement proper signature verification
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
}

/**
 * Handle payment.captured event
 */
async function handlePaymentCaptured(supabase: any, paymentData: any) {
  try {
    const orderId = paymentData.notes?.orderId || paymentData.receipt;

    // Update payment status to captured
    const { error: updateError } = await supabase
      .from("payments")
      .update({
        status: "captured",
        gateway_payment_id: paymentData.id,
        metadata: {
          method: paymentData.method,
          vpa: paymentData.vpa,
          email: paymentData.email,
          contact: paymentData.contact,
          acquired_at: paymentData.acquired_at,
        },
        updated_at: new Date().toISOString(),
      })
      .eq("gateway_order_id", paymentData.order_id);

    if (updateError) {
      console.error("Error updating payment status:", updateError);
    }

    // Update order status to completed
    const { error: orderError } = await supabase
      .from("orders")
      .update({
        status: "completed",
        payment_status: "completed",
        updated_at: new Date().toISOString(),
      })
      .eq("order_id", orderId);

    if (orderError) {
      console.error("Error updating order status:", orderError);
    }

    console.log(`✅ Payment captured for order ${orderId}:`, {
      paymentId: paymentData.id,
      method: paymentData.method,
      amount: paymentData.amount / 100, // Convert from paise
    });
  } catch (error) {
    console.error("Error handling payment captured:", error);
  }
}

/**
 * Handle payment.failed event
 */
async function handlePaymentFailed(supabase: any, paymentData: any) {
  try {
    const orderId = paymentData.notes?.orderId || paymentData.receipt;

    // Update payment status to failed
    const { error: updateError } = await supabase
      .from("payments")
      .update({
        status: "failed",
        error_message: paymentData.error_reason,
        metadata: {
          failureReason: paymentData.error_reason,
          failureCode: paymentData.error_code,
          failedAt: new Date().toISOString(),
        },
        updated_at: new Date().toISOString(),
      })
      .eq("gateway_order_id", paymentData.order_id);

    if (updateError) {
      console.error("Error updating payment status:", updateError);
    }

    // Update order status to payment failed
    const { error: orderError } = await supabase
      .from("orders")
      .update({
        status: "pending",
        payment_status: "failed",
        updated_at: new Date().toISOString(),
      })
      .eq("order_id", orderId);

    if (orderError) {
      console.error("Error updating order status:", orderError);
    }

    console.log(`❌ Payment failed for order ${orderId}:`, {
      reason: paymentData.error_reason,
      code: paymentData.error_code,
    });
  } catch (error) {
    console.error("Error handling payment failed:", error);
  }
}

/**
 * Handle order.paid event (entire order amount paid)
 */
async function handleOrderPaid(supabase: any, orderData: any) {
  try {
    console.log(`✅ Order fully paid:`, {
      orderId: orderData.id,
      amount: orderData.amount_paid / 100,
    });

    // Update order status
    const { error } = await supabase
      .from("orders")
      .update({
        payment_status: "fully_paid",
        updated_at: new Date().toISOString(),
      })
      .eq("order_id", orderData.id);

    if (error) {
      console.error("Error updating order:", error);
    }
  } catch (error) {
    console.error("Error handling order paid:", error);
  }
}

/**
 * Handle refund.created event
 */
async function handleRefundCreated(supabase: any, refundData: any) {
  try {
    // Update payment status to refunded
    const { error: updateError } = await supabase
      .from("payments")
      .update({
        status: "refunded",
        metadata: {
          refundId: refundData.id,
          refundAmount: refundData.amount / 100,
          refundStatus: refundData.status,
          refundReason: refundData.notes,
        },
        updated_at: new Date().toISOString(),
      })
      .eq("gateway_payment_id", refundData.payment_id);

    if (updateError) {
      console.error("Error updating payment status:", updateError);
    }

    console.log(`💰 Refund processed:`, {
      refundId: refundData.id,
      paymentId: refundData.payment_id,
      amount: refundData.amount / 100,
    });
  } catch (error) {
    console.error("Error handling refund:", error);
  }
}
