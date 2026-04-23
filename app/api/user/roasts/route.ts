// ============================================
// GET /api/user/roasts — Get user's roast history
// ============================================

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getRoastsByUser } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const roasts = getRoastsByUser(session.user.id);

    return NextResponse.json({
      roasts: roasts.map((r) => ({
        id: r.id,
        category: r.category,
        score: r.score,
        summary: r.summary,
        wordCount: r.wordCount,
        createdAt: r.createdAt,
        isPaid: r.isPaid,
        roastCount: r.roasts.length,
        criticalCount: r.roasts.filter((x) => x.severity === "critical").length,
      })),
      total: roasts.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to get roasts" },
      { status: 500 }
    );
  }
}
