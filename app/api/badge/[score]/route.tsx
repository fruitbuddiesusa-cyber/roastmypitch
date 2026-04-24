// ============================================
// GET /api/badge/[score] — OG image badge generator
// ============================================

import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(
  req: NextRequest,
  { params }: { params: { score: string } }
) {
  const score = parseInt(params.score) || 0;

  const getColor = (s: number) => {
    if (s < 30) return "#ff3333";
    if (s < 50) return "#ff6b35";
    if (s < 70) return "#ffd700";
    return "#00ff88";
  };

  const getLabel = (s: number) => {
    if (s < 20) return "RIP";
    if (s < 40) return "Needs Work";
    if (s < 60) return "Getting There";
    if (s < 80) return "Solid";
    return "Elite";
  };

  const color = getColor(score);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0a",
          fontFamily: "Inter, system-ui, sans-serif",
          position: "relative",
        }}
      >
        {/* Gradient accent */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "4px",
            background: `linear-gradient(to right, ${color}, #ff6b35, #a855f7)`,
          }}
        />

        {/* Score */}
        <div
          style={{
            fontSize: "160px",
            fontWeight: 900,
            color,
            lineHeight: 1,
            textShadow: `0 0 60px ${color}40`,
          }}
        >
          {score}
        </div>

        <div
          style={{
            fontSize: "36px",
            fontWeight: 600,
            color: "#888888",
            marginTop: "8px",
          }}
        >
          / 100
        </div>

        {/* Label */}
        <div
          style={{
            fontSize: "42px",
            fontWeight: 700,
            color: "#ffffff",
            marginTop: "24px",
          }}
        >
          {getLabel(score)}
        </div>

        {/* Verified badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginTop: "32px",
            padding: "12px 28px",
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: "999px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <span style={{ fontSize: "24px", color: "#00ff88" }}>✓</span>
          <span
            style={{ fontSize: "22px", fontWeight: 600, color: "#ffffff" }}
          >
            RoastMyPitch Verified
          </span>
        </div>

        {/* Footer */}
        <div
          style={{
            position: "absolute",
            bottom: "32px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span style={{ fontSize: "28px" }}>💀</span>
          <span
            style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff" }}
          >
            roastmypitch.ai
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
