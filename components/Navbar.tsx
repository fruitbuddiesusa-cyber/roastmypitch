"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface UserProfile {
  id: string;
  email: string;
  credits: number;
  is_pro: boolean;
}

export default function Navbar() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("sb_access_token");
    if (!token) {
      setLoading(false);
      return;
    }

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.profile) setUser(data.profile);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("sb_access_token");
    localStorage.removeItem("sb_refresh_token");
    setUser(null);
    setShowDropdown(false);
    window.location.reload();
  };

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
          <Link
            href="/leaderboard"
            className="text-xs text-brand-muted hover:text-white transition-colors bg-brand-dark px-3 py-1.5 rounded-lg border border-brand-border"
          >
            🏆 Leaderboard
          </Link>

          {loading ? (
            <div className="w-20 h-8 shimmer rounded-lg" />
          ) : user ? (
            /* Logged in */
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 bg-brand-dark border border-brand-border rounded-lg px-3 py-1.5 hover:bg-brand-card transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-orange to-brand-red flex items-center justify-center text-xs font-bold">
                  {user.email[0]?.toUpperCase() || "?"}
                </div>
                <span className="text-xs font-mono bg-brand-orange/20 text-brand-orange px-1.5 py-0.5 rounded">
                  {user.credits} credits
                </span>
              </button>

              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-brand-card border border-brand-border rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-3 border-b border-brand-border/50">
                      <p className="text-xs text-brand-muted truncate">
                        {user.email}
                      </p>
                      <p className="text-xs text-brand-orange font-mono mt-1">
                        {user.credits} credits remaining
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/#pricing"
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2 text-sm text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
                      >
                        💳 Buy Credits
                      </Link>
                    </div>
                    <div className="py-1 border-t border-brand-border/50">
                      <button
                        onClick={handleLogout}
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
                href="/login?tab=signup"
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
