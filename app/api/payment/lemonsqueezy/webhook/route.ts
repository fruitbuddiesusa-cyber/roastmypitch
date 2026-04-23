// ============================================
// POST /api/payment/lemonsqueezy/webhook
// LemonSqueezy sends payment confirmations here
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { addCredits, updatePayment } from "@/lib/db";
import { PLANS, PlanType } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-signature") || "";
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || "";

    // Verify webhook (in production)
    if (secret) {
      const crypto = require("crypto");
      const hmac = crypto.createHmac("sha256", secret);
      const digest = hmac.update(body).digest("hex");
      if (signature !== digest) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const event = JSON.parse(body);
    const eventName = event.meta?.event_name;

    // Handle order_paid event
    if (eventName === "order_paid") {
      const customData = event.data?.attributes?.custom_data || {};
      const userId = customData.user_id as string;
      const plan = customData.plan as PlanType;

      if (userId && plan && PLANS[plan]) {
        // Add credits
        addCredits(userId, PLANS[plan].credits);

        // Update payment record
        const checkoutId = event.data?.id;
        if (checkoutId) {
          updatePayment(`ls_${checkoutId}`, {
            razorpayPaymentId: event.data?.attributes?.order_id?.toString(),
            status: "paid",
          });
        }

        console.log(`✅ Payment confirmed: user=${userId}, plan=${plan}, credits=${PLANS[plan].credits}`);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("LemonSqueezy webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 400 }
    );
  }
}
