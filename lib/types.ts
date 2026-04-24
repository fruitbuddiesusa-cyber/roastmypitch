// ============================================
// TYPES — Single source of truth for RoastMyPitch
// ============================================

export interface Pitch {
  id: string;
  score: number;
  category: string;
  content_preview: string;
  summary: string;
  category_scores: CategoryScore[];
  roasts: RoastItem[];
  word_count: number;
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
  anonymous_id: string;
  amount: number;
  currency: string;
  plan: string;
  status: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  created_at: string;
}

export type PlanType = "single" | "pack5" | "monthly";

export const PLANS: Record<
  PlanType,
  { name: string; price: number; credits: number; description: string }
> = {
  single: {
    name: "Single Roast",
    price: 14900,
    credits: 1,
    description: "1 full roast report",
  },
  pack5: {
    name: "5-Roast Pack",
    price: 49900,
    credits: 5,
    description: "5 roasts, any category",
  },
  monthly: {
    name: "Unlimited Monthly",
    price: 99900,
    credits: 999,
    description: "Unlimited for 30 days",
  },
};
