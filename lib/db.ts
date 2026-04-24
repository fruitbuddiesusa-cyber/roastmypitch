// ============================================
// DATABASE — Supabase operations
// ============================================

import { getSupabaseAdmin } from "./supabase";
import { Pitch, Payment } from "./types";

// ---- Pitches ----

export async function savePitch(pitch: Omit<Pitch, "created_at">): Promise<Pitch> {
  const { data, error } = await getSupabaseAdmin()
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
  const { data, error } = await getSupabaseAdmin()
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
  let query = getSupabaseAdmin()
    .from("pitches")
    .select("id, score, category, content_preview, summary, created_at, anonymous_id")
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
  const { count: total } = await getSupabaseAdmin()
    .from("pitches")
    .select("*", { count: "exact", head: true })
    .eq("is_public", true);

  if (!total || total === 0) return 100;

  const { count: below } = await getSupabaseAdmin()
    .from("pitches")
    .select("*", { count: "exact", head: true })
    .eq("is_public", true)
    .lt("score", score);

  return Math.round(((below || 0) / total) * 100);
}

export async function getLeaderboardPosition(
  score: number
): Promise<number | null> {
  const { count } = await getSupabaseAdmin()
    .from("pitches")
    .select("*", { count: "exact", head: true })
    .eq("is_public", true)
    .gte("score", score);

  if (!count || count > 50) return null;
  return count;
}

// ---- Stats ----

export async function getStats() {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const db = getSupabaseAdmin();

  const [totalResult, todayResult, avgResult] = await Promise.all([
    db.from("pitches").select("*", { count: "exact", head: true }),
    db
      .from("pitches")
      .select("*", { count: "exact", head: true })
      .gte("created_at", todayStart.toISOString()),
    db.from("pitches").select("score, category"),
  ]);

  const totalPitches = totalResult.count || 0;
  const todayPitches = todayResult.count || 0;

  const scores = (avgResult.data || []).map((p: any) => p.score);
  const avgScore =
    scores.length > 0
      ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length)
      : 0;

  // Find top category
  const categories: Record<string, number> = {};
  (avgResult.data || []).forEach((p: any) => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });
  const topCategory =
    Object.entries(categories).sort((a, b) => b[1] - a[1])[0]?.[0] || "pitch";

  return { totalPitches, todayPitches, avgScore, topCategory };
}

// ---- Payments ----

export async function savePayment(
  payment: Omit<Payment, "created_at">
): Promise<Payment> {
  const { data, error } = await getSupabaseAdmin()
    .from("payments")
    .insert({
      id: payment.id,
      anonymous_id: payment.anonymous_id,
      amount: payment.amount,
      currency: payment.currency,
      plan: payment.plan,
      status: payment.status,
      razorpay_order_id: payment.razorpay_order_id,
      razorpay_payment_id: payment.razorpay_payment_id,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save payment: ${error.message}`);
  return data as Payment;
}

export async function updatePayment(
  razorpayOrderId: string,
  updates: Partial<Payment>
): Promise<Payment | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("payments")
    .update(updates)
    .eq("razorpay_order_id", razorpayOrderId)
    .select()
    .single();

  if (error) return null;
  return data as Payment;
}

export async function getPaymentByOrderId(
  orderId: string
): Promise<Payment | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("payments")
    .select("*")
    .eq("razorpay_order_id", orderId)
    .single();

  if (error) return null;
  return data as Payment;
}
