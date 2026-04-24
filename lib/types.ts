// ============================================
// TYPES — Single source of truth for RoastMyPitch
// ============================================

export interface Profile {
  id: string; // matches Supabase Auth user id
  email: string;
  credits: number;
  total_roasts: number;
  is_pro: boolean;
  created_at: string;
}

export interface Pitch {
  id: string;
  score: number;
  category: string;
  content_preview: string;
  summary: string;
  category_scores: CategoryScore[];
  roasts: RoastItem[];
  word_count: number;
  user_id: string | null;
  anonymous_id: string;
  is_public: boolean;
  created_at: string;
  ip_hash: string | null;
}

export interface CategoryScore {
  label: string;
  score: number;
  maxScore: number;
}

export interface RoastItem {
  severity: "critical" | "major" | "minor";
  title: string;
  detail: string;
  fix: string;
}

export interface Payment {
  id: string;
  user_id: string | null;
  anonymous_id: string | null;
  amount: number;
  currency: string;
  plan: string;
  status: string;
  provider: "razorpay" | "lemonsqueezy";
  provider_order_id: string;
  provider_payment_id: string | null;
  created_at: string;
}

export type PlanType = "single" | "pack5" | "monthly";
export type PaymentProvider = "razorpay" | "lemonsqueezy";

export const PLANS: Record<
  PlanType,
  {
    name: string;
    price: number; // paise (INR) for Razorpay
    priceUsd: number; // cents (USD) for LemonSqueezy
    credits: number;
    description: string;
    lemonsqueezyVariantId: string; // LemonSqueezy variant ID
  }
> = {
  single: {
    name: "Single Roast",
    price: 14900,
    priceUsd: 499,
    credits: 1,
    description: "1 full roast report",
    lemonsqueezyVariantId: "", // Fill from LemonSqueezy dashboard
  },
  pack5: {
    name: "5-Roast Pack",
    price: 49900,
    priceUsd: 1499,
    credits: 5,
    description: "5 roasts, any category",
    lemonsqueezyVariantId: "",
  },
  monthly: {
    name: "Unlimited Monthly",
    price: 99900,
    priceUsd: 2999,
    credits: 999,
    description: "Unlimited for 30 days",
    lemonsqueezyVariantId: "",
  },
};
