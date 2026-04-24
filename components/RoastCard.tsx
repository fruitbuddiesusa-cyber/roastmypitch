"use client";

import { useRef, useState } from "react";

interface RoastItem {
  severity: "critical" | "major" | "minor";
  title: string;
  detail: string;
  fix: string;
}

interface RoastCardProps {
  score: number;
  roasts: RoastItem[];
  category: string;
  isPaid: boolean;
  onDownload?: () => void;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: "#ff3333",
  major: "#ff6b35",
  minor: "#ffd700",
};

export default function RoastCard({
  score,
  roasts,
  category,
  isPaid,
  onDownload,
}: RoastCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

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

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);

    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(cardRef.current, {
        backgroundColor: "#0a0a0a",
        pixelRatio: 2,
      });

      const link = document.createElement("a");
      link.download = `roast-score-${score}.png`;
      link.href = dataUrl;
      link.click();

      onDownload?.();
    } catch (err) {
      console.error("Failed to generate image:", err);
    } finally {
      setDownloading(false);
    }
  };

  const topRoasts = roasts.slice(0, 3);

  return (
    <div className="space-y-4">
      {/* The card */}
      <div
        ref={cardRef}
        className="bg-[#0a0a0a] rounded-2xl p-8 border border-[#2a2a2a] max-w-sm mx-auto"
        style={{ fontFamily: "Inter, system-ui, sans-serif" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💀</span>
            <span className="font-bold text-base text-white">
              RoastMy<span style={{ color: "#ff6b35" }}>Pitch</span>.ai
            </span>
          </div>
          <div
            className="text-4xl font-black font-mono"
            style={{ color: getColor(score) }}
          >
            {score}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-[#2a2a2a] mb-5" />

        {/* Label */}
        <div
          className="text-sm font-semibold mb-4"
          style={{ color: getColor(score) }}
        >
          {getLabel(score)}
        </div>

        {/* Top issues */}
        <div className="space-y-2 mb-6">
          {topRoasts.map((roast, i) => (
            <div
              key={i}
              className="flex items-center gap-2 text-xs"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: SEVERITY_COLORS[roast.severity] }}
              />
              <span className="text-white truncate">{roast.title}</span>
            </div>
          ))}
        </div>

        {/* Category */}
        <div className="text-xs text-[#888888] mb-4 capitalize">
          Category: {category}
        </div>

        {/* Footer */}
        {!isPaid && (
          <div className="border-t border-[#2a2a2a] pt-4 mt-4">
            <p className="text-xs text-[#888888]">roastmypitch.ai</p>
          </div>
        )}
      </div>

      {/* Download button */}
      <div className="text-center">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="bg-brand-orange text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-brand-orange/90 transition-colors disabled:opacity-50"
        >
          {downloading ? "Generating..." : "📥 Download Roast Card"}
        </button>
        {!isPaid && (
          <p className="text-xs text-brand-muted/50 mt-2">
            Free card includes branding • Upgrade for unbranded
          </p>
        )}
      </div>
    </div>
  );
}
