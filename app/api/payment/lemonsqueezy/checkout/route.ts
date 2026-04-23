// ============================================
// POST /api/payment/lemonsqueezy/checkout
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createCheckout } from "@/lib/lemonsqueezy";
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

    const origin = req.headers.get("origin") || "https://roastmypitch.ai";
    const result = await createCheckout(
      plan as PlanType,
      session.user.id,
      session.user.email,
      origin
    );

    // Save pending payment
    savePayment({
      id: randomUUID(),
      userId: session.user.id,
      razorpayOrderId: `ls_${result.checkoutId}`,
      razorpayPaymentId: null,
      amount: PLANS[plan as PlanType].price,
      currency: "usd",
      status: "created",
      plan: plan as PlanType,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ url: result.url });
  } catch (error: any) {
    console.error("LemonSqueezy checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create checkout" },
      { status: 500 }
    );
  }
}
