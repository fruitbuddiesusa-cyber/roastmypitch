// ============================================
// GET /api/leaderboard — Public leaderboard data
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "all";
    const period = searchParams.get("period") || "week";
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);

    const pitches = await getLeaderboard(category, period, limit);

    return NextResponse.json({
      pitches: pitches.map((p, idx) => ({
        rank: idx + 1,
        id: p.id,
        score: p.score,
        category: p.category,
        preview: p.content_preview,
        summary: p.summary,
        created_at: p.created_at,
      })),
      category,
      period,
      total: pitches.length,
    });
  } catch (error: any) {
    console.error("Leaderboard error:", error);
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
