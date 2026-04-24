"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface LeaderboardEntry {
  rank: number;
  id: string;
  score: number;
  category: string;
  preview: string;
  summary: string;
  created_at: string;
}

const CATEGORIES = [
  { id: "all", label: "🔥 All" },
  { id: "pitch", label: "🎤 Pitch Deck" },
  { id: "landing", label: "🌐 Landing Page" },
  { id: "linkedin", label: "💼 LinkedIn" },
  { id: "resume", label: "📄 Resume" },
  { id: "email", label: "📧 Cold Email" },
  { id: "custom", label: "✨ Custom" },
];

const PERIODS = [
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "all", label: "All Time" },
];

function ScoreBadge({ score }: { score: number }) {
  const color =
    score < 30
      ? "text-brand-red bg-brand-red/10 border-brand-red/30"
      : score < 50
        ? "text-brand-orange bg-brand-orange/10 border-brand-orange/30"
        : score < 70
          ? "text-brand-yellow bg-brand-yellow/10 border-brand-yellow/30"
          : "text-brand-green bg-brand-green/10 border-brand-green/30";

  return (
    <span
      className={`text-sm font-black font-mono px-3 py-1 rounded-lg border ${color}`}
    >
      {score}
    </span>
  );
}

function CategoryBadge({ category }: { category: string }) {
  const badges: Record<string, { icon: string; color: string }> = {
    pitch: { icon: "🎤", color: "bg-brand-purple/10 text-brand-purple border-brand-purple/30" },
    landing: { icon: "🌐", color: "bg-brand-blue/10 text-brand-blue border-brand-blue/30" },
    linkedin: { icon: "💼", color: "bg-brand-blue/10 text-brand-blue border-brand-blue/30" },
    resume: { icon: "📄", color: "bg-brand-green/10 text-brand-green border-brand-green/30" },
    email: { icon: "📧", color: "bg-brand-yellow/10 text-brand-yellow border-brand-yellow/30" },
    custom: { icon: "✨", color: "bg-brand-orange/10 text-brand-orange border-brand-orange/30" },
  };

  const badge = badges[category] || badges.custom;

  return (
    <span
      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.color}`}
    >
      {badge.icon} {category}
    </span>
  );
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [period, setPeriod] = useState("week");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?category=${category}&period=${period}&limit=50`)
      .then((r) => r.json())
      .then((data) => {
        setEntries(data.pitches || []);
        setTotal(data.total || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category, period]);

  return (
    <main className="min-h-screen">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-black mb-3">
            🏆{" "}
            <span className="bg-gradient-to-r from-brand-orange to-brand-yellow bg-clip-text text-transparent">
              Leaderboard
            </span>
          </h1>
          <p className="text-brand-muted text-sm">
            The best (and worst) pitches roasted by our AI. Updated in
            real-time.
          </p>
          <div className="mt-4">
            <Link
              href="/"
              className="bg-brand-orange text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-brand-orange/90 transition-colors inline-block"
            >
              Submit Yours →
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 flex-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  category === cat.id
                    ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                    : "border-brand-border text-brand-muted hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Period filter */}
          <div className="flex gap-2">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  period === p.id
                    ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                    : "border-brand-border text-brand-muted hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p className="text-xs text-brand-muted mb-4">
          {loading ? "Loading..." : `${total} pitches found`}
        </p>

        {/* Leaderboard entries */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="shimmer h-20 rounded-xl" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🤷</p>
            <p className="text-brand-muted text-sm">
              No pitches found for this filter.
            </p>
            <Link
              href="/"
              className="text-brand-orange text-sm hover:underline mt-2 inline-block"
            >
              Be the first →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="bg-brand-card/80 border border-brand-border rounded-xl p-4 sm:p-5 flex items-start gap-4 hover:border-brand-border/80 transition-colors"
              >
                {/* Rank */}
                <div className="shrink-0 w-10 text-center">
                  {entry.rank <= 3 ? (
                    <span className="text-2xl">
                      {entry.rank === 1
                        ? "🥇"
                        : entry.rank === 2
                          ? "🥈"
                          : "🥉"}
                    </span>
                  ) : (
                    <span className="text-sm font-mono text-brand-muted">
                      #{entry.rank}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <ScoreBadge score={entry.score} />
                    <CategoryBadge category={entry.category} />
                    <span className="text-[10px] text-brand-muted font-mono">
                      {new Date(entry.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-brand-muted line-clamp-2">
                    {entry.preview}
                    {entry.preview.length >= 150 ? "..." : ""}
                  </p>
                  {entry.summary && (
                    <p className="text-xs text-brand-muted/60 mt-1 line-clamp-1">
                      {entry.summary}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="text-center mt-12 py-8 border-t border-brand-border/30">
          <p className="text-brand-muted text-sm mb-4">
            Think you can do better?
          </p>
          <Link
            href="/"
            className="bg-gradient-to-r from-brand-orange to-brand-red text-white font-bold px-8 py-3 rounded-xl hover:shadow-lg hover:shadow-brand-orange/25 transition-all inline-block"
          >
            💀 Roast My Pitch
          </Link>
        </div>
      </div>
    </main>
  );
}
