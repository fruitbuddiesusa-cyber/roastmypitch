// ============================================
// MIDDLEWARE — Rate limiting + Auth guards
// Runs in Edge Runtime (no Node.js modules)
// ============================================

import { NextRequest, NextResponse } from "next/server";

// Simple in-memory rate limiter (Edge-compatible)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function getRateLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count++;
  return true;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "unknown";

  // ---- Rate limit API routes ----
  if (pathname.startsWith("/api/")) {
    // Roast API: 10 requests per minute
    if (pathname.startsWith("/api/roast")) {
      if (!getRateLimit(`roast:${ip}`, 10, 60 * 1000)) {
        return NextResponse.json(
          { error: "Too many requests. Slow down." },
          { status: 429 }
        );
      }
    }

    // Payment API: 5 requests per minute
    if (pathname.startsWith("/api/payment")) {
      if (!getRateLimit(`payment:${ip}`, 5, 60 * 1000)) {
        return NextResponse.json(
          { error: "Too many payment requests." },
          { status: 429 }
        );
      }
    }

    // Auth API: 20 requests per minute
    if (pathname.startsWith("/api/auth")) {
      if (!getRateLimit(`auth:${ip}`, 20, 60 * 1000)) {
        return NextResponse.json(
          { error: "Too many attempts. Try again later." },
          { status: 429 }
        );
      }
    }

    // General API: 30 requests per minute
    if (!getRateLimit(`api:${ip}`, 30, 60 * 1000)) {
      return NextResponse.json(
        { error: "Rate limit exceeded." },
        { status: 429 }
      );
    }
  }

  // ---- Auth guard for protected pages ----
  // Check for session cookie (NextAuth uses next-auth.session-token)
  const protectedPaths = ["/dashboard", "/settings"];
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));

  if (isProtected) {
    const sessionToken =
      request.cookies.get("next-auth.session-token")?.value ||
      request.cookies.get("__Secure-next-auth.session-token")?.value;

    if (!sessionToken) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ---- Admin page protection ----
  if (pathname.startsWith("/admin")) {
    // Admin page itself handles auth via token input
    // But block direct API access without token
  }

  // ---- Security headers ----
  const response = NextResponse.next();

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  return response;
}

export const config = {
  matcher: ["/api/:path*", "/dashboard/:path*", "/settings/:path*"],
};
