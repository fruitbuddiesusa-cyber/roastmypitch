// ============================================
// DATABASE — Supabase operations
// ============================================

import { supabaseAdmin } from "./supabase";
import { Pitch, Payment, Profile } from "./types";

// ============================================
// PROFILES
// ============================================

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) return null;
  return data as Profile;
}

export async function createProfile(
  profile: Omit<Profile, "created_at">
): Promise<Profile> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .insert(profile)
    .select()
    .single();

  if (error) throw new Error(`Failed to create profile: ${error.message}`);
  return data as Profile;
}

export async function deductCredit(userId: string): Promise<boolean> {
  const profile = await getProfile(userId);
  if (!profile || profile.credits <= 0) return false;

  const { error } = await supabaseAdmin
    .from("profiles")
    .update({
      credits: profile.credits - 1,
      total_roasts: profile.total_roasts + 1,
    })
    .eq("id", userId);

  return !error;
}

export async function addCredits(
  userId: string,
  amount: number
): Promise<Profile | null> {
  const profile = await getProfile(userId);
  if (!profile) return null;

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update({ credits: profile.credits + amount })
    .eq("id", userId)
    .select()
    .single();

  if (error) return null;
  return data as Profile;
}

// ============================================
// PITCHES
// ============================================

export async function savePitch(
  pitch: Omit<Pitch, "created_at">
): Promise<Pitch> {
  const { data, error } = await supabaseAdmin
    .from("pitches")
    .insert({
      id: pitch.id,
      score: pitch.score,
      category: pitch.category,
      content_preview: pitch.content_preview,
      summary: pitch.summary,
      category_scores: pitch.category_scores,
      roasts: pitch.roasts,
      word_count: pitch.word_count,
      user_id: pitch.user_id,
      anonymous_id: pitch.anonymous_id,
      is_public: pitch.is_public,
      ip_hash: pitch.ip_hash,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save pitch: ${error.message}`);
  return data as Pitch;
}

export async function getPitchById(id: string): Promise<Pitch | null> {
  const { data, error } = await supabaseAdmin
    .from("pitches")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Pitch;
}

export async function getLeaderboard(
  category: string = "all",
  period: string = "week",
  limit: number = 50
): Promise<Pitch[]> {
  let query = supabaseAdmin
    .from("pitches")
    .select(
      "id, score, category, content_preview, summary, created_at, anonymous_id"
    )
    .eq("is_public", true)
    .order("score", { ascending: false })
    .limit(limit);

  if (category !== "all") {
    query = query.eq("category", category);
  }

  if (period === "today") {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    query = query.gte("created_at", today.toISOString());
  } else if (period === "week") {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    query = query.gte("created_at", weekAgo.toISOString());
  }

  const { data, error } = await query;
  if (error) throw new Error(`Failed to fetch leaderboard: ${error.message}`);
  return (data || []) as Pitch[];
}

export async function getPercentile(score: number): Promise<number> {
  const { count: total } = await supabaseAdmin
    .from("pitches")
    .select("*", { count: "exact", head: true })
    .eq("is_public", true);

  if (!total || total === 0) return 100;

  const { count: below } = await supabaseAdmin
    .from("pitches")
    .select("*", { count: "exact", head: true })
    .eq("is_public", true)
    .lt("score", score);

  return Math.round(((below || 0) / total) * 100);
}

export async function getLeaderboardPosition(
  score: number
): Promise<number | null> {
  const { count } = await supabaseAdmin
    .from("pitches")
    .select("*", { count: "exact", head: true })
    .eq("is_public", true)
    .gte("score", score);

  if (!count || count > 50) return null;
  return count;
}

// ============================================
// STATS
// ============================================

export async function getStats() {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const [totalResult, todayResult, avgResult] = await Promise.all([
    supabaseAdmin
      .from("pitches")
      .select("*", { count: "exact", head: true }),
    supabaseAdmin
      .from("pitches")
      .select("*", { count: "exact", head: true })
      .gte("created_at", todayStart.toISOString()),
    supabaseAdmin.from("pitches").select("score, category"),
  ]);

  const totalPitches = totalResult.count || 0;
  const todayPitches = todayResult.count || 0;

  const scores = (avgResult.data || []).map((p: any) => p.score);
  const avgScore =
    scores.length > 0
      ? Math.round(
          scores.reduce((a: number, b: number) => a + b, 0) / scores.length
        )
      : 0;

  const categories: Record<string, number> = {};
  (avgResult.data || []).forEach((p: any) => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });
  const topCategory =
    Object.entries(categories).sort((a, b) => b[1] - a[1])[0]?.[0] || "pitch";

  return { totalPitches, todayPitches, avgScore, topCategory };
}

// ============================================
// PAYMENTS (supports both Razorpay + LemonSqueezy)
// ============================================

export async function savePayment(
  payment: Omit<Payment, "created_at">
): Promise<Payment> {
  const { data, error } = await supabaseAdmin
    .from("payments")
    .insert({
      id: payment.id,
      user_id: payment.user_id,
      anonymous_id: payment.anonymous_id,
      amount: payment.amount,
      currency: payment.currency,
      plan: payment.plan,
      status: payment.status,
      provider: payment.provider,
      provider_order_id: payment.provider_order_id,
      provider_payment_id: payment.provider_payment_id,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save payment: ${error.message}`);
  return data as Payment;
}

export async function updatePayment(
  providerOrderId: string,
  updates: Partial<Payment>
): Promise<Payment | null> {
  const { data, error } = await supabaseAdmin
    .from("payments")
    .update(updates)
    .eq("provider_order_id", providerOrderId)
    .select()
    .single();

  if (error) return null;
  return data as Payment;
}

export async function getPaymentByOrderId(
  orderId: string
): Promise<Payment | null> {
  const { data, error } = await supabaseAdmin
    .from("payments")
    .select("*")
    .eq("provider_order_id", orderId)
    .single();

  if (error) return null;
  return data as Payment;
}

// Grant credits after successful payment
export async function grantCreditsForPayment(
  payment: Payment
): Promise<void> {
  if (!payment.user_id) return;

  const planCredits: Record<string, number> = {
    single: 1,
    pack5: 5,
    monthly: 999,
  };

  const credits = planCredits[payment.plan] || 1;
  await addCredits(payment.user_id, credits);
}
