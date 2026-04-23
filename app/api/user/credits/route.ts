// ============================================
// GET /api/user/credits — Get user's credit balance
// POST /api/user/credits — Add credits (referral bonus etc.)
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUserById, addCredits } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const user = getUserById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      credits: user.credits,
      isPro: user.isPro,
      totalRoasts: user.totalRoasts,
      referralCode: user.referralCode,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to get credits" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { amount, reason } = await req.json();

    if (!amount || amount < 1 || amount > 10) {
      return NextResponse.json({ error: "Invalid credit amount" }, { status: 400 });
    }

    const user = addCredits(session.user.id, amount);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      credits: user.credits,
      added: amount,
      reason: reason || "manual",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to add credits" },
      { status: 500 }
    );
  }
}
