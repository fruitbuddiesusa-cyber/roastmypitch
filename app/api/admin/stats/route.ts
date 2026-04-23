// ============================================
// GET /api/admin/stats — Full admin dashboard data
// Auth: Bearer token from env ADMIN_TOKEN
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { getUsers, getRoasts, getPayments, getReferrals } from "@/lib/db";

function checkAdmin(req: NextRequest): boolean {
  const authHeader = req.headers.get("authorization");
  const adminToken = process.env.ADMIN_TOKEN || "admin-secret-token";
  return authHeader === `Bearer ${adminToken}`;
}

export async function GET(req: NextRequest) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = getUsers();
    const roasts = getRoasts();
    const payments = getPayments();
    const referrals = getReferrals();
    const now = new Date();
    const today = now.toDateString();
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // ---- Revenue ----
    const paidPayments = payments.filter((p) => p.status === "paid");
    const totalRevenue = paidPayments.reduce((s, p) => s + p.amount, 0) / 100;
    const todayRevenue = paidPayments
      .filter((p) => new Date(p.createdAt).toDateString() === today)
      .reduce((s, p) => s + p.amount, 0) / 100;
    const weekRevenue = paidPayments
      .filter((p) => new Date(p.createdAt) >= thisWeek)
      .reduce((s, p) => s + p.amount, 0) / 100;
    const monthRevenue = paidPayments
      .filter((p) => new Date(p.createdAt) >= thisMonth)
      .reduce((s, p) => s + p.amount, 0) / 100;

    // ---- Users ----
    const totalUsers = users.length;
    const todayUsers = users.filter(
      (u) => new Date(u.createdAt).toDateString() === today
    ).length;
    const weekUsers = users.filter(
      (u) => new Date(u.createdAt) >= thisWeek
    ).length;
    const paidUsers = new Set(paidPayments.map((p) => p.userId)).size;
    const conversionRate = totalUsers > 0 ? ((paidUsers / totalUsers) * 100).toFixed(1) : "0";

    // ---- Roasts ----
    const totalRoasts = roasts.length;
    const todayRoasts = roasts.filter(
      (r) => new Date(r.createdAt).toDateString() === today
    ).length;
    const weekRoasts = roasts.filter(
      (r) => new Date(r.createdAt) >= thisWeek
    ).length;
    const scores = roasts.map((r) => r.score);
    const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    // ---- Category breakdown ----
    const categoryBreakdown: Record<string, number> = {};
    roasts.forEach((r) => {
      categoryBreakdown[r.category] = (categoryBreakdown[r.category] || 0) + 1;
    });

    // ---- Plan breakdown ----
    const planBreakdown: Record<string, { count: number; revenue: number }> = {};
    paidPayments.forEach((p) => {
      if (!planBreakdown[p.plan]) {
        planBreakdown[p.plan] = { count: 0, revenue: 0 };
      }
      planBreakdown[p.plan].count += 1;
      planBreakdown[p.plan].revenue += p.amount / 100;
    });

    // ---- Daily chart (last 14 days) ----
    const dailyChart = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toDateString();
      const dayRoasts = roasts.filter(
        (r) => new Date(r.createdAt).toDateString() === dateStr
      ).length;
      const dayUsers = users.filter(
        (u) => new Date(u.createdAt).toDateString() === dateStr
      ).length;
      const dayRevenue = paidPayments
        .filter((p) => new Date(p.createdAt).toDateString() === dateStr)
        .reduce((s, p) => s + p.amount, 0) / 100;

      dailyChart.push({
        date: date.toISOString().split("T")[0],
        roasts: dayRoasts,
        users: dayUsers,
        revenue: dayRevenue,
      });
    }

    // ---- Score distribution ----
    const scoreDistribution = {
      "0-20": 0,
      "21-40": 0,
      "41-60": 0,
      "61-80": 0,
      "81-100": 0,
    };
    scores.forEach((s) => {
      if (s <= 20) scoreDistribution["0-20"]++;
      else if (s <= 40) scoreDistribution["21-40"]++;
      else if (s <= 60) scoreDistribution["41-60"]++;
      else if (s <= 80) scoreDistribution["61-80"]++;
      else scoreDistribution["81-100"]++;
    });

    // ---- Referral stats ----
    const totalReferrals = referrals.length;
    const referralCreditsAwarded = referrals.reduce((s, r) => s + r.creditsAwarded, 0);

    // ---- Recent activity (last 20) ----
    const recentRoasts = roasts
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20)
      .map((r) => ({
        id: r.id,
        category: r.category,
        score: r.score,
        userId: r.userId,
        createdAt: r.createdAt,
        isPaid: r.isPaid,
      }));

    const recentUsers = users
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20)
      .map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        credits: u.credits,
        totalRoasts: u.totalRoasts,
        isPro: u.isPro,
        createdAt: u.createdAt,
        referralCode: u.referralCode,
      }));

    return NextResponse.json({
      overview: {
        totalUsers,
        todayUsers,
        weekUsers,
        paidUsers,
        conversionRate: parseFloat(conversionRate),
        totalRoasts,
        todayRoasts,
        weekRoasts,
        avgScore,
        totalRevenue,
        todayRevenue,
        weekRevenue,
        monthRevenue,
      },
      categoryBreakdown,
      planBreakdown,
      scoreDistribution,
      dailyChart,
      referrals: {
        total: totalReferrals,
        creditsAwarded: referralCreditsAwarded,
      },
      recentActivity: {
        roasts: recentRoasts,
        users: recentUsers,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
