// ============================================
// POST /api/roast — Generate a roast (auth-aware, credit-based, AI-powered)
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deductCredit, saveRoast, getUserById } from "@/lib/db";
import { generateRoast } from "@/lib/ai";
import { Roast } from "@/lib/types";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const isAnonymous = !session?.user;
    let userId: string | null = null;

    // Check credits for logged-in users
    if (!isAnonymous) {
      userId = session.user.id;
      const user = getUserById(userId);
      if (!user || user.credits <= 0) {
        return NextResponse.json(
          {
            error: "No credits remaining",
            needsCredits: true,
            message: "You've used all your roasts. Buy more or refer a friend.",
          },
          { status: 402 }
        );
      }
      deductCredit(userId);
    }

    const body = await req.json();
    const { category, content } = body;

    // Validation
    if (!category || !content) {
      return NextResponse.json(
        { error: "Missing category or content" },
        { status: 400 }
      );
    }

    if (content.length < 50) {
      return NextResponse.json(
        { error: "Content too short. Minimum 50 characters." },
        { status: 400 }
      );
    }

    if (content.length > 10000) {
      return NextResponse.json(
        { error: "Content too long. Maximum 10,000 characters." },
        { status: 400 }
      );
    }

    // Generate roast with AI (falls back to mock if no API key)
    const result = await generateRoast(category, content);

    const roastId = randomUUID().slice(0, 12);
    const roast: Roast = {
      id: roastId,
      userId: userId || "anonymous",
      category,
      score: result.score,
      summary: result.summary,
      categoryScores: result.categoryScores,
      roasts: result.roasts,
      wordCount: content.split(/\s+/).length,
      createdAt: new Date().toISOString(),
      isPaid: !isAnonymous,
      sharedOnTwitter: false,
    };

    // Save to database
    if (userId) {
      saveRoast(roast);
    }

    return NextResponse.json({
      ...roast,
      isAnonymous,
      creditsRemaining: isAnonymous ? 0 : (getUserById(userId!)?.credits ?? 0),
    });
  } catch (error: any) {
    console.error("Roast error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate roast" },
      { status: 500 }
    );
  }
}
