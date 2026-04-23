// ============================================
// POST /api/payment/verify — Verify Razorpay payment
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { updatePayment, addCredits, getPaymentByOrderId } from "@/lib/db";
import { PLANS } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment verification data" },
        { status: 400 }
      );
    }

    // Verify signature
    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // Get payment record
    const payment = getPaymentByOrderId(razorpay_order_id);
    if (!payment) {
      return NextResponse.json(
        { error: "Payment record not found" },
        { status: 404 }
      );
    }

    // Update payment status
    updatePayment(razorpay_order_id, {
      razorpayPaymentId: razorpay_payment_id,
      status: "paid",
    });

    // Add credits to user
    const planConfig = PLANS[payment.plan];
    addCredits(payment.userId, planConfig.credits);

    return NextResponse.json({
      success: true,
      creditsAdded: planConfig.credits,
      plan: planConfig.name,
    });
  } catch (error: any) {
    console.error("Payment verify error:", error);
    return NextResponse.json(
      { error: error.message || "Payment verification failed" },
      { status: 500 }
    );
  }
}
