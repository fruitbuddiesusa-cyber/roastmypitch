"use client";

import Link from "next/link";

export default function Navbar() {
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
        </div>
      </div>
    </nav>
  );
}
