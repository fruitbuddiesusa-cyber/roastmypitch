// ============================================
// POST /api/payment/create — Create Razorpay order
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/razorpay";
import { getAuthUser } from "@/lib/auth";
import { getAnonymousId } from "@/lib/anonymous";
import { savePayment } from "@/lib/db";
import crypto from "crypto";
import { PlanType } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { plan } = body as { plan: PlanType };

    if (!plan || !["single", "pack5", "monthly"].includes(plan)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    // Get user if logged in, otherwise use anonymous ID
    const user = await getAuthUser(req);
    const anonymousId = user ? null : getAnonymousId();
    const userId = user?.id || "guest";
    const email = user?.email || "";

    const order = await createOrder(plan, userId, email);

    const paymentId = crypto.randomUUID();
    await savePayment({
      id: paymentId,
      user_id: user?.id || null,
      anonymous_id: anonymousId,
      amount: Number(order.amount),
      currency: String(order.currency),
      plan,
      status: "created",
      provider: "razorpay",
      provider_order_id: order.orderId,
      provider_payment_id: null,
    });

    return NextResponse.json({
      orderId: order.orderId,
      amount: Number(order.amount),
      currency: String(order.currency),
      plan: order.plan,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error("Payment create error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 }
    );
  }
}
