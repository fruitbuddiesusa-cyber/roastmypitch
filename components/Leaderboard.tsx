"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface LeaderboardEntry {
  rank: number;
  id: string;
  score: number;
  category: string;
  preview: string;
  created_at: string;
}

const CATEGORY_BADGES: Record<string, string> = {
  pitch: "🎤",
  landing: "🌐",
  linkedin: "💼",
  resume: "📄",
  email: "📧",
  custom: "🔥",
};

function ScoreBadge({ score }: { score: number }) {
  const color =
    score < 30
      ? "text-brand-red"
      : score < 50
        ? "text-brand-orange"
        : score < 70
          ? "text-brand-yellow"
          : "text-brand-green";

  return (
    <span className={`text-lg font-black font-mono ${color}`}>{score}</span>
  );
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard?limit=5&period=week")
      .then((r) => r.json())
      .then((data) => {
        setEntries(data.pitches || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="shimmer h-14 rounded-xl" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) return null;

  return (
    <div className="bg-brand-card/80 border border-brand-border rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-brand-border/50 flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <span>🏆</span> Top Roasts This Week
        </h3>
        <Link
          href="/leaderboard"
          className="text-xs text-brand-orange hover:underline"
        >
          View all →
        </Link>
      </div>
      <div className="divide-y divide-brand-border/30">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="px-5 py-3 flex items-center gap-3 hover:bg-white/[0.02] transition-colors"
          >
            <span className="text-xs font-mono text-brand-muted w-6 text-center">
              #{entry.rank}
            </span>
            <ScoreBadge score={entry.score} />
            <span className="text-sm shrink-0">
              {CATEGORY_BADGES[entry.category] || "🔥"}
            </span>
            <p className="text-xs text-brand-muted truncate flex-1">
              {entry.preview}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
