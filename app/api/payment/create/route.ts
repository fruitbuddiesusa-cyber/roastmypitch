// ============================================
// POST /api/payment/create — Create Razorpay order
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/razorpay";
import { getAnonymousId, setAnonymousIdCookie } from "@/lib/anonymous";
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

    const anonymousId = getAnonymousId();

    const order = await createOrder(plan, anonymousId, "");

    const paymentId = crypto.randomUUID();
    await savePayment({
      id: paymentId,
      anonymous_id: anonymousId,
      amount: Number(order.amount),
      currency: String(order.currency),
      plan,
      status: "created",
      razorpay_order_id: order.orderId,
      razorpay_payment_id: null,
    });

    const response = NextResponse.json({
      orderId: order.orderId,
      amount: Number(order.amount),
      currency: String(order.currency),
      plan: order.plan,
      keyId: process.env.RAZORPAY_KEY_ID,
    });

    const existingCookie = req.cookies.get("rmp_id")?.value;
    if (!existingCookie) {
      response.cookies.set("rmp_id", anonymousId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }

    return response;
  } catch (error: any) {
    console.error("Payment create error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 }
    );
  }
}
