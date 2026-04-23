// ============================================
// LEMONSQUEEZY — Global payments, no company needed
// Individual seller OK. They handle taxes. Free to start.
// Setup: lemonsqueezy.com → create account → get API key
// ============================================

import { PlanType } from "./types";

const LEMONSQUEEZY_API = "https://api.lemonsqueezy.com/v1";

function getApiKey(): string {
  return process.env.LEMONSQUEEZY_API_KEY || "";
}

function getStoreId(): string {
  return process.env.LEMONSQUEEZY_STORE_ID || "";
}

// LemonSqueezy product/variant IDs (create these in dashboard)
// These map to your pricing plans
const VARIANT_IDS: Record<PlanType, string> = {
  single: process.env.LEMONSQUEEZY_VARIANT_SINGLE || "",
  pack5: process.env.LEMONSQUEEZY_VARIANT_PACK5 || "",
  monthly: process.env.LEMONSQUEEZY_VARIANT_MONTHLY || "",
};

export async function createCheckout(
  plan: PlanType,
  userId: string,
  email: string,
  origin: string
) {
  const apiKey = getApiKey();
  const storeId = getStoreId();
  const variantId = VARIANT_IDS[plan];

  if (!apiKey || !storeId || !variantId) {
    throw new Error("LemonSqueezy not configured. Add API keys to .env.local");
  }

  const res = await fetch(`${LEMONSQUEEZY_API}/checkouts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: {
        type: "checkouts",
        attributes: {
          checkout_options: {
            embed: false,
            logo: true,
            dark: true,
          },
          checkout_data: {
            email,
            custom: {
              user_id: userId,
              plan,
            },
          },
          redirect_url: `${origin}/dashboard?payment=success`,
          cancel_url: `${origin}/dashboard?payment=cancelled`,
          product_options: {
            redirect_button_text: "Get Roasted!",
          },
        },
        relationships: {
          store: {
            data: { type: "stores", id: storeId },
          },
          variant: {
            data: { type: "variants", id: variantId },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`LemonSqueezy error: ${error}`);
  }

  const json = await res.json();
  const checkoutUrl = json.data.attributes.url;
  const checkoutId = json.data.id;

  return {
    checkoutId,
    url: checkoutUrl,
  };
}

export async function getCheckoutStatus(checkoutId: string) {
  const apiKey = getApiKey();

  const res = await fetch(`${LEMONSQUEEZY_API}/checkouts/${checkoutId}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/vnd.api+json",
    },
  });

  if (!res.ok) {
    throw new Error("Failed to get checkout status");
  }

  const json = await res.json();
  return {
    status: json.data.attributes.status,
    total: json.data.attributes.total,
    currency: json.data.attributes.currency,
  };
}

// Verify webhook signature (for production)
export function verifyWebhook(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require("crypto");
  const hmac = crypto.createHmac("sha256", secret);
  const digest = hmac.update(payload).digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(digest)
  );
}
