// ============================================
// POST /api/roast — Generate a roast (auth-aware, credit-based, AI-powered)
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { generateRoast } from "@/lib/ai";
import { getAuthUser } from "@/lib/auth";
import { getAnonymousId, hashIp } from "@/lib/anonymous";
import { savePitch, getProfile, deductCredit } from "@/lib/db";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { category, content, clientAnonymousId } = body;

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

    // Check if user is authenticated
    const user = await getAuthUser(req);
    let userId: string | null = null;
    let creditsRemaining: number | null = null;

    if (user) {
      // Authenticated user — check credits
      const profile = await getProfile(user.id);
      if (!profile) {
        return NextResponse.json(
          { error: "Profile not found. Please sign up first." },
          { status: 400 }
        );
      }

      if (profile.credits <= 0) {
        return NextResponse.json(
          {
            error: "No credits remaining",
            needsCredits: true,
            message:
              "You've used all your roasts. Buy more to continue.",
          },
          { status: 402 }
        );
      }

      // Deduct credit
      await deductCredit(user.id);
      userId = user.id;

      const updatedProfile = await getProfile(user.id);
      creditsRemaining = updatedProfile?.credits ?? 0;
    }

    // Get anonymous ID — prefer cookie, fallback to client-provided
    const cookieAnonId = getAnonymousId();
    const anonymousId = cookieAnonId || clientAnonymousId || crypto.randomUUID();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const ipHash = hashIp(ip);

    // Generate roast with AI
    const result = await generateRoast(category, content);

    const pitchId = crypto.randomUUID();
    const wordCount = content.split(/\s+/).length;
    const contentPreview = content.slice(0, 150);

    // Save to Supabase
    const pitch = await savePitch({
      id: pitchId,
      score: result.score,
      category,
      content_preview: contentPreview,
      summary: result.summary,
      category_scores: result.categoryScores,
      roasts: result.roasts,
      word_count: wordCount,
      user_id: userId,
      anonymous_id: anonymousId,
      is_public: true,
      ip_hash: ipHash,
    });

    // Build response — include anonymousId so client can sync
    const response = NextResponse.json({
      id: pitchId,
      score: result.score,
      summary: result.summary,
      categoryScores: result.categoryScores,
      roasts: result.roasts,
      wordCount,
      category,
      timestamp: pitch.created_at || new Date().toISOString(),
      creditsRemaining,
      anonymousId, // Return so client can sync to localStorage
    });

    // Set cookie if new anonymous ID
    const existingCookie = req.cookies.get("rmp_id")?.value;
    if (!existingCookie) {
      response.cookies.set("rmp_id", anonymousId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }

    return response;
  } catch (error: any) {
    console.error("Roast error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate roast" },
      { status: 500 }
    );
  }
}
