// ============================================
// POST /api/roast — Generate a roast (anonymous, AI-powered, Supabase)
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { generateRoast } from "@/lib/ai";
import { getAnonymousId, setAnonymousIdCookie, hashIp } from "@/lib/anonymous";
import { savePitch, getPercentile } from "@/lib/db";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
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

    // Get or create anonymous ID
    const anonymousId = getAnonymousId();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const ipHash = hashIp(ip);

    // Generate roast with AI (falls back to mock if no API key)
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
      anonymous_id: anonymousId,
      is_public: true,
      ip_hash: ipHash,
    });

    // Calculate percentile
    const percentile = await getPercentile(result.score);

    // Build response
    const response = NextResponse.json({
      id: pitchId,
      score: result.score,
      summary: result.summary,
      categoryScores: result.categoryScores,
      roasts: result.roasts,
      percentile,
      wordCount,
      category,
      timestamp: pitch.created_at || new Date().toISOString(),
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
