"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const { data: session, status } = useSession();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="border-b border-brand-border/50 backdrop-blur-md bg-brand-black/80 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <span className="text-2xl">💀</span>
          <span className="font-bold text-lg tracking-tight">
            RoastMy<span className="text-brand-orange">Pitch</span>
            <span className="text-brand-muted text-sm font-normal ml-1">
              .ai
            </span>
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Stats badge */}
          <span className="hidden sm:inline text-xs text-brand-muted font-mono bg-brand-dark px-3 py-1 rounded-full border border-brand-border">
            🔥 2,847 roasts served
          </span>

          {status === "loading" ? (
            <div className="w-20 h-8 shimmer rounded-lg" />
          ) : session ? (
            /* Logged in */
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 bg-brand-dark border border-brand-border rounded-lg px-3 py-1.5 hover:bg-brand-card transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-orange to-brand-red flex items-center justify-center text-xs font-bold">
                  {session.user.name?.[0]?.toUpperCase() || "?"}
                </div>
                <span className="text-sm hidden sm:inline">
                  {session.user.name}
                </span>
                <span className="text-xs font-mono bg-brand-orange/20 text-brand-orange px-1.5 py-0.5 rounded">
                  {session.user.credits} credits
                </span>
              </button>

              {/* Dropdown */}
              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-brand-card border border-brand-border rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-3 border-b border-brand-border/50">
                      <p className="text-sm font-semibold truncate">
                        {session.user.name}
                      </p>
                      <p className="text-xs text-brand-muted truncate">
                        {session.user.email}
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/dashboard"
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2 text-sm text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
                      >
                        📊 Dashboard
                      </Link>
                      <Link
                        href="/dashboard?tab=credits"
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2 text-sm text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
                      >
                        💳 Buy Credits
                      </Link>
                      <Link
                        href="/dashboard?tab=referrals"
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2 text-sm text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
                      >
                        🔗 Referrals
                      </Link>
                    </div>
                    <div className="py-1 border-t border-brand-border/50">
                      <button
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="w-full text-left px-4 py-2 text-sm text-brand-red hover:bg-brand-red/10 transition-colors"
                      >
                        🚪 Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            /* Logged out */
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="text-sm text-brand-muted hover:text-white transition-colors px-3 py-1.5"
              >
                Login
              </Link>
              <Link
                href="/login"
                className="text-sm bg-brand-orange text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-brand-orange/90 transition-colors"
              >
                Sign Up Free
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
