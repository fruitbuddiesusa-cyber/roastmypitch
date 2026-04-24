// ============================================
// ANONYMOUS ID — Cookie-based, no auth needed
// ============================================

import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "rmp_id";
const ONE_YEAR = 60 * 60 * 24 * 365;

export function getAnonymousId(): string {
  const cookieStore = cookies();
  const existing = cookieStore.get(COOKIE_NAME)?.value;
  if (existing) return existing;
  return crypto.randomUUID();
}

export function setAnonymousIdCookie(id: string) {
  const cookieStore = cookies();
  cookieStore.set(COOKIE_NAME, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ONE_YEAR,
    path: "/",
  });
}

export function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
}
