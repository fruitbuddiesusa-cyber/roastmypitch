// ============================================
// Admin middleware — simple token auth
// ============================================

import { NextRequest, NextResponse } from "next/server";

export function adminMiddleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin API routes check token internally
  // Admin pages check via client-side session
  return NextResponse.next();
}

export const adminConfig = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
