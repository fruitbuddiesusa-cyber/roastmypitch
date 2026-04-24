// ============================================
// POST /api/payment/verify — Verify Razorpay payment
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { updatePayment, grantCreditsForPayment, getPaymentByOrderId } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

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

    // Update payment status
    const updated = await updatePayment(razorpay_order_id, {
      status: "paid",
      provider_payment_id: razorpay_payment_id,
    } as any);

    if (!updated) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    // Grant credits to user
    await grantCreditsForPayment(updated);

    return NextResponse.json({ success: true, payment: updated });
  } catch (error: any) {
    console.error("Payment verify error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to verify payment" },
      { status: 500 }
    );
  }
}
