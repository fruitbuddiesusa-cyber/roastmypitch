// ============================================
// GET /api/admin/users — List all users with details
// POST /api/admin/users — Admin actions (add credits, ban, etc.)
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { getUsers, updateUser, addCredits, getPaymentsByUser, getRoastsByUser } from "@/lib/db";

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
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search") || "";

    let filtered = users;
    if (search) {
      const q = search.toLowerCase();
      filtered = users.filter(
        (u) =>
          u.email.toLowerCase().includes(q) ||
          u.name.toLowerCase().includes(q) ||
          u.referralCode.toLowerCase().includes(q)
      );
    }

    const total = filtered.length;
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return NextResponse.json({
      users: paginated.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        credits: u.credits,
        totalRoasts: u.totalRoasts,
        isPro: u.isPro,
        referralCode: u.referralCode,
        referredBy: u.referredBy,
        createdAt: u.createdAt,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { action, userId, amount } = await req.json();

    switch (action) {
      case "add_credits": {
        if (!userId || !amount) {
          return NextResponse.json({ error: "Missing userId or amount" }, { status: 400 });
        }
        const user = addCredits(userId, amount);
        if (!user) {
          return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
        return NextResponse.json({ success: true, user: { id: user.id, credits: user.credits } });
      }

      case "toggle_pro": {
        if (!userId) {
          return NextResponse.json({ error: "Missing userId" }, { status: 400 });
        }
        const user = getUsers().find((u) => u.id === userId);
        if (!user) {
          return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
        updateUser(userId, { isPro: !user.isPro });
        return NextResponse.json({ success: true, isPro: !user.isPro });
      }

      case "get_user_detail": {
        if (!userId) {
          return NextResponse.json({ error: "Missing userId" }, { status: 400 });
        }
        const user = getUsers().find((u) => u.id === userId);
        if (!user) {
          return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
        const userPayments = getPaymentsByUser(userId);
        const userRoasts = getRoastsByUser(userId);
        return NextResponse.json({
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            credits: user.credits,
            totalRoasts: user.totalRoasts,
            isPro: user.isPro,
            referralCode: user.referralCode,
            referredBy: user.referredBy,
            createdAt: user.createdAt,
          },
          payments: userPayments.map((p) => ({
            id: p.id,
            amount: p.amount / 100,
            plan: p.plan,
            status: p.status,
            createdAt: p.createdAt,
          })),
          roasts: userRoasts.slice(0, 10).map((r) => ({
            id: r.id,
            category: r.category,
            score: r.score,
            createdAt: r.createdAt,
          })),
        });
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to process action" }, { status: 500 });
  }
}
