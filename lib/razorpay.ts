// ============================================
// RAZORPAY — Payment gateway integration
// ============================================

import Razorpay from "razorpay";
import crypto from "crypto";
import { PLANS, PlanType } from "./types";

// Initialize Razorpay (use env vars in production)
function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "placeholder_secret";

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

export async function createOrder(plan: PlanType, userId: string, email: string) {
  const razorpay = getRazorpay();
  const planConfig = PLANS[plan];

  if (!planConfig) {
    throw new Error("Invalid plan");
  }

  const order = await razorpay.orders.create({
    amount: planConfig.price, // in paise
    currency: "INR",
    receipt: `roast_${userId.slice(0, 8)}_${Date.now()}`,
    notes: {
      userId,
      email,
      plan,
      planName: planConfig.name,
    },
  });

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    plan: planConfig,
  };
}

export function verifyPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "placeholder_secret";

  const body = razorpayOrderId + "|" + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(body)
    .digest("hex");

  return expectedSignature === razorpaySignature;
}

export function getRazorpayKeyId(): string {
  return process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder";
}
