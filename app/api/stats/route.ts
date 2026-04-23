// ============================================
// GET /api/stats — Public stats for n8n + landing page
// ============================================

import { NextResponse } from "next/server";
import { getStats, getRoasts } from "@/lib/db";

export async function GET() {
  try {
    const stats = getStats();
    const roasts = getRoasts();
    const scores = roasts.map((r) => r.score);

    return NextResponse.json({
      ...stats,
      avgScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
      worstScore: scores.length > 0 ? Math.min(...scores) : 0,
      bestScore: scores.length > 0 ? Math.max(...scores) : 0,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to get stats" },
      { status: 500 }
    );
  }
}
