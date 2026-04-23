// ============================================
// TYPES — Single source of truth
// ============================================

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  credits: number;
  totalRoasts: number;
  createdAt: string;
  referralCode: string;
  referredBy: string | null;
  isPro: boolean;
}

export interface Roast {
  id: string;
  userId: string;
  category: string;
  score: number;
  summary: string;
  categoryScores: CategoryScore[];
  roasts: RoastItem[];
  wordCount: number;
  createdAt: string;
  isPaid: boolean;
  sharedOnTwitter: boolean;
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
  userId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  amount: number;
  currency: string;
  status: "created" | "paid" | "failed";
  plan: "single" | "pack5" | "monthly";
  createdAt: string;
}

export interface Referral {
  id: string;
  referrerId: string;
  referredId: string;
  creditsAwarded: number;
  createdAt: string;
}

export type PlanType = "single" | "pack5" | "monthly";

export const PLANS: Record<PlanType, { name: string; price: number; credits: number; description: string }> = {
  single: { name: "Single Roast", price: 14900, credits: 1, description: "1 full roast report" },
  pack5:  { name: "5-Roast Pack", price: 49900, credits: 5, description: "5 roasts, any category" },
  monthly: { name: "Unlimited Monthly", price: 99900, credits: 999, description: "Unlimited for 30 days" },
};
