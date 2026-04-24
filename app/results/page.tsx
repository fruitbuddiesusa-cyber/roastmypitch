"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import RoastCard from "@/components/RoastCard";

interface RoastItem {
  severity: "critical" | "major" | "minor";
  title: string;
  detail: string;
  fix: string;
}

interface CategoryScore {
  label: string;
  score: number;
  maxScore: number;
}

interface RoastResult {
  id: string;
  score: number;
  summary: string;
  categoryScores: CategoryScore[];
  roasts: RoastItem[];
  category: string;
  timestamp: string;
  wordCount: number;
  percentile?: number;
  creditsRemaining?: number | null;
}

const SEVERITY_CONFIG = {
  critical: {
    color: "text-brand-red",
    bg: "bg-brand-red/10",
    border: "border-brand-red/30",
    icon: "🚨",
    label: "CRITICAL",
  },
  major: {
    color: "text-brand-orange",
    bg: "bg-brand-orange/10",
    border: "border-brand-orange/30",
    icon: "⚠️",
    label: "MAJOR",
  },
  minor: {
    color: "text-brand-yellow",
    bg: "bg-brand-yellow/10",
    border: "border-brand-yellow/30",
    icon: "💡",
    label: "MINOR",
  },
};

function ScoreRing({ score }: { score: number }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (s: number) => {
    if (s < 30) return "#ff3333";
    if (s < 50) return "#ff6b35";
    if (s < 70) return "#ffd700";
    return "#00ff88";
  };

  const getLabel = (s: number) => {
    if (s < 20) return "RIP 💀";
    if (s < 40) return "Needs Work 🔧";
    if (s < 60) return "Getting There 📈";
    if (s < 80) return "Solid 💪";
    return "Elite 🏆";
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="180" height="180" className="-rotate-90">
        <circle
          cx="90"
          cy="90"
          r={radius}
          stroke="#1a1a1a"
          strokeWidth="12"
          fill="none"
        />
        <circle
          cx="90"
          cy="90"
          r={radius}
          stroke={getColor(score)}
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="score-ring"
          style={{
            filter: `drop-shadow(0 0 10px ${getColor(score)}40)`,
          }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          className="text-5xl font-black font-mono"
          style={{ color: getColor(score) }}
        >
          {score}
        </span>
        <span className="text-xs text-brand-muted mt-1">out of 100</span>
        <span
          className="text-xs font-semibold mt-1"
          style={{ color: getColor(score) }}
        >
          {getLabel(score)}
        </span>
      </div>
    </div>
  );
}

function CategoryBar({
  label,
  score,
  maxScore,
}: {
  label: string;
  score: number;
  maxScore: number;
}) {
  const pct = (score / maxScore) * 100;
  const getColor = (p: number) => {
    if (p < 30) return "bg-brand-red";
    if (p < 50) return "bg-brand-orange";
    if (p < 70) return "bg-brand-yellow";
    return "bg-brand-green";
  };

  return (
    <div className="flex items-center gap-3 group">
      <span className="text-xs text-brand-muted w-36 shrink-0 text-right group-hover:text-white transition-colors">
        {label}
      </span>
      <div className="flex-1 h-2 bg-brand-dark rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${getColor(pct)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-mono text-brand-muted w-8">
        {score}/{maxScore}
      </span>
    </div>
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<RoastResult | null>(null);
  const [expandedRoast, setExpandedRoast] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [leaderboardPos, setLeaderboardPos] = useState<number | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("roastResult");
    if (stored) {
      const parsed = JSON.parse(stored);
      setResult(parsed);

      // Check leaderboard position
      fetch(`/api/leaderboard?limit=50&period=all`)
        .then((r) => r.json())
        .then((data) => {
          const pos = data.pitches?.findIndex(
            (p: any) => p.id === parsed.id
          );
          if (pos !== undefined && pos >= 0) {
            setLeaderboardPos(pos + 1);
          }
        })
        .catch(() => {});
    } else {
      router.push("/");
    }
  }, [router]);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="shimmer w-64 h-8 rounded-lg" />
      </div>
    );
  }

  const criticalCount = result.roasts.filter(
    (r) => r.severity === "critical"
  ).length;
  const majorCount = result.roasts.filter(
    (r) => r.severity === "major"
  ).length;

  const handleShare = () => {
    const percentileText = result.percentile
      ? `\nBetter than ${result.percentile}% of pitches`
      : "";
    const text = `I just got my pitch roasted by AI 💀🔥\n\nScore: ${result.score}/100${percentileText}\n${criticalCount} critical issues found\n\nGet yours free → roastmypitch.ai`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(
      `https://roastmypitch.ai/results?id=${result.id}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen">
      {/* NAV */}
      <nav className="border-b border-brand-border/50 backdrop-blur-md bg-brand-black/80 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
          <div className="flex items-center gap-3">
            <Link
              href="/leaderboard"
              className="text-xs text-brand-muted hover:text-white transition-colors bg-brand-dark px-3 py-1.5 rounded-lg border border-brand-border"
            >
              🏆 Leaderboard
            </Link>
            <button
              onClick={handleCopyLink}
              className="text-xs text-brand-muted hover:text-white transition-colors bg-brand-dark px-3 py-1.5 rounded-lg border border-brand-border"
            >
              {copied ? "✓ Copied" : "🔗 Copy Link"}
            </button>
            <button
              onClick={handleShare}
              className="text-xs bg-brand-orange/20 text-brand-orange px-3 py-1.5 rounded-lg border border-brand-orange/30 hover:bg-brand-orange/30 transition-colors font-semibold"
            >
              🐦 Share Score
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* SCORE HEADER */}
        <div className="text-center mb-12">
          <p className="text-xs text-brand-muted uppercase tracking-widest mb-6">
            Your Roast Report •{" "}
            {new Date(result.timestamp).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>

          <ScoreRing score={result.score} />

          {/* Percentile */}
          {result.percentile !== undefined && (
            <div className="mt-4 mb-2">
              <span className="text-lg font-bold text-white">
                Better than{" "}
                <span className="text-brand-orange">{result.percentile}%</span>{" "}
                of pitches
              </span>
            </div>
          )}

          {/* Credits remaining */}
          {result.creditsRemaining !== null &&
            result.creditsRemaining !== undefined && (
              <div className="mb-2">
                <span className="text-xs text-brand-muted font-mono">
                  {result.creditsRemaining} credits remaining
                </span>
              </div>
            )}

          {/* Leaderboard position */}
          {leaderboardPos && (
            <div className="mb-4">
              <span className="bg-brand-orange/10 text-brand-orange text-xs font-bold px-3 py-1 rounded-full border border-brand-orange/30">
                🏆 #{leaderboardPos} on the leaderboard
              </span>
            </div>
          )}

          <p className="text-brand-muted text-sm sm:text-base max-w-lg mx-auto mt-6 leading-relaxed">
            {result.summary}
          </p>

          {/* Quick stats */}
          <div className="flex items-center justify-center gap-4 mt-6 text-xs">
            <span className="bg-brand-red/10 text-brand-red px-3 py-1 rounded-full border border-brand-red/20">
              {criticalCount} critical
            </span>
            <span className="bg-brand-orange/10 text-brand-orange px-3 py-1 rounded-full border border-brand-orange/20">
              {majorCount} major
            </span>
            <span className="text-brand-muted font-mono">
              {result.wordCount} words analyzed
            </span>
          </div>
        </div>

        {/* CATEGORY SCORES */}
        <div className="bg-brand-card/80 border border-brand-border rounded-2xl p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <span>📊</span> Score Breakdown
          </h2>
          <div className="space-y-3">
            {result.categoryScores.map((cs, i) => (
              <CategoryBar key={i} {...cs} />
            ))}
          </div>
        </div>

        {/* ROASTS — ALL visible on free tier */}
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <span>🔥</span> The Roasts
          </h2>
          <div className="space-y-4">
            {result.roasts.map((roast, i) => {
              const config = SEVERITY_CONFIG[roast.severity];
              const isExpanded = expandedRoast === i;

              return (
                <div
                  key={i}
                  className={`${config.bg} border ${config.border} rounded-xl overflow-hidden transition-all`}
                >
                  <button
                    onClick={() =>
                      setExpandedRoast(isExpanded ? null : i)
                    }
                    className="w-full p-4 sm:p-5 text-left flex items-start gap-3 cursor-pointer hover:bg-white/[0.02]"
                  >
                    <span className="text-lg shrink-0">{config.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-bold ${config.color} bg-white/5 px-1.5 py-0.5 rounded`}
                        >
                          {config.label}
                        </span>
                        <span
                          className={`font-semibold text-sm ${config.color}`}
                        >
                          {roast.title}
                        </span>
                      </div>
                      {isExpanded && (
                        <div className="mt-3 space-y-3 text-sm">
                          <div>
                            <p className="text-brand-muted/70 text-xs uppercase tracking-wider mb-1">
                              The Problem
                            </p>
                            <p className="text-brand-muted">{roast.detail}</p>
                          </div>
                          <div>
                            <p className="text-brand-green/70 text-xs uppercase tracking-wider mb-1">
                              How to Fix
                            </p>
                            <p className="text-brand-green/90">{roast.fix}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <span className="text-brand-muted/30 text-xs shrink-0">
                      {isExpanded ? "▲" : "▼"}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* SHARE CARD */}
        <div className="bg-brand-card/80 border border-brand-border rounded-2xl p-6 sm:p-8 mb-8">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span>🎴</span> Your Roast Card
          </h3>
          <RoastCard
            score={result.score}
            roasts={result.roasts}
            category={result.category}
            isPaid={false}
          />
        </div>

        {/* PAYWALL — for unbranded card + badge */}
        <div className="bg-gradient-to-br from-brand-orange/10 to-brand-red/10 border border-brand-orange/30 rounded-2xl p-6 sm:p-8 mb-8 text-center">
          <div className="text-4xl mb-4">🔓</div>
          <h3 className="text-xl font-bold mb-2">Upgrade Your Roast Card</h3>
          <p className="text-brand-muted text-sm mb-6 max-w-md mx-auto">
            Get an unbranded shareable card + verified badge image for your
            website, pitch deck, or LinkedIn.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
            <button className="w-full sm:w-auto bg-brand-orange text-white font-bold px-8 py-3 rounded-xl hover:bg-brand-orange/90 transition-colors text-lg">
              ₹149 — Unbranded Card
            </button>
            <button className="w-full sm:w-auto bg-brand-dark border border-brand-border text-white font-semibold px-8 py-3 rounded-xl hover:bg-brand-card transition-colors">
              ₹499 — 5 Roast Pack
            </button>
          </div>

          <p className="text-xs text-brand-muted/40">
            Razorpay • Instant access • No subscription
          </p>
        </div>

        {/* ANOTHER ROAST CTA */}
        <div className="text-center pb-12 space-y-4">
          <button
            onClick={() => router.push("/")}
            className="text-brand-muted hover:text-white transition-colors text-sm"
          >
            ← Roast something else
          </button>
          <div>
            <Link
              href="/leaderboard"
              className="text-brand-orange hover:underline text-sm"
            >
              🏆 See the leaderboard →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
