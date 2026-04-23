// ============================================
// POST /api/payment/create — Create Razorpay order
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createOrder } from "@/lib/razorpay";
import { savePayment } from "@/lib/db";
import { PlanType, PLANS } from "@/lib/types";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { plan } = await req.json();

    if (!plan || !PLANS[plan as PlanType]) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const order = await createOrder(
      plan as PlanType,
      session.user.id,
      session.user.email
    );

    // Save payment record
    savePayment({
      id: randomUUID(),
      userId: session.user.id,
      razorpayOrderId: order.orderId,
      razorpayPaymentId: null,
      amount: Number(order.amount),
      currency: String(order.currency),
      status: "created",
      plan: plan as PlanType,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      orderId: order.orderId,
      amount: order.amount,
      currency: order.currency,
      plan: order.plan,
      keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
      userEmail: session.user.email,
      userName: session.user.name,
    });
  } catch (error: any) {
    console.error("Payment create error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create payment" },
      { status: 500 }
    );
  }
}
