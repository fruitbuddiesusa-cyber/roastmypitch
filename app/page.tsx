"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Leaderboard from "@/components/Leaderboard";

const CATEGORIES = [
  {
    id: "pitch",
    label: "🎤 Pitch Deck",
    placeholder:
      "Paste your pitch deck text, elevator pitch, or pitch script here...\n\nExample: We are building an AI-powered tool that helps small businesses automate their accounting. Our target market is...",
  },
  {
    id: "landing",
    label: "🌐 Landing Page",
    placeholder:
      "Paste your landing page copy here...\n\nInclude: headline, subheadline, features, CTA, social proof...",
  },
  {
    id: "linkedin",
    label: "💼 LinkedIn Profile",
    placeholder:
      "Paste your LinkedIn headline, about section, and experience...\n\nExample: Headline: CEO @ StartupX | Building the future of...",
  },
  {
    id: "resume",
    label: "📄 Resume / CV",
    placeholder:
      "Paste your resume content here...\n\nInclude: summary, experience, skills, education...",
  },
  {
    id: "email",
    label: "📧 Cold Email",
    placeholder:
      "Paste your cold outreach email here...\n\nSubject: ...\nBody: ...",
  },
  {
    id: "custom",
    label: "🔥 Anything Else",
    placeholder:
      "Paste any text you want roasted...\n\nBusiness plan, ad copy, tweet thread, product description, anything.",
  },
];

export default function Home() {
  const router = useRouter();
  const [category, setCategory] = useState("pitch");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [todayCount, setTodayCount] = useState<number | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [needsPayment, setNeedsPayment] = useState(false);

  const activeCategory = CATEGORIES.find((c) => c.id === category);

  useEffect(() => {
    // Fetch stats
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => setTodayCount(data.todayPitches || 0))
      .catch(() => {});

    // Check auth state
    const token = localStorage.getItem("sb_access_token");
    if (token) {
      fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.profile) {
            setCredits(data.profile.credits);
            setIsLoggedIn(true);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError(
        "You gotta give me something to roast! Paste your content above."
      );
      return;
    }
    if (content.trim().length < 50) {
      setError(
        "That's too short to roast properly. Give me at least 50 characters."
      );
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("sb_access_token");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/roast", {
        method: "POST",
        headers,
        body: JSON.stringify({ category, content: content.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (res.status === 402) {
          setNeedsPayment(true);
          setError("No credits remaining. Buy more to continue roasting.");
          setIsSubmitting(false);
          return;
        }
        throw new Error(data.error || "Something went wrong");
      }

      const data = await res.json();

      // Update credits
      if (data.creditsRemaining !== null) {
        setCredits(data.creditsRemaining);
      }

      // Store result and navigate
      sessionStorage.setItem("roastResult", JSON.stringify(data));
      router.push("/results");
    } catch (err: any) {
      setError(err.message || "Failed to roast. Try again.");
      setIsSubmitting(false);
    }
  };

  const handleRazorpayPayment = async (plan: string) => {
    try {
      const token = localStorage.getItem("sb_access_token");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers,
        body: JSON.stringify({ plan }),
      });

      if (!res.ok) throw new Error("Failed to create order");

      const data = await res.json();

      // Open Razorpay checkout
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "RoastMyPitch.ai",
        description: data.plan.name,
        order_id: data.orderId,
        handler: async (response: any) => {
          // Verify payment
          const verifyRes = await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });

          if (verifyRes.ok) {
            setNeedsPayment(false);
            // Refresh credits
            const meRes = await fetch("/api/auth/me", {
              headers: { Authorization: `Bearer ${token}` },
            });
            const meData = await meRes.json();
            if (meData.profile) setCredits(meData.profile.credits);
            alert("Payment successful! Credits added.");
          }
        },
        prefill: {
          email: "",
        },
        theme: {
          color: "#ff6b35",
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (err: any) {
      setError(err.message || "Payment failed");
    }
  };

  const handleLemonSqueezyPayment = async (plan: string) => {
    try {
      const token = localStorage.getItem("sb_access_token");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/payment/lemonsqueezy/checkout", {
        method: "POST",
        headers,
        body: JSON.stringify({ plan }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create checkout");
      }

      const data = await res.json();
      window.open(data.checkoutUrl, "_blank");
    } catch (err: any) {
      setError(err.message || "Payment failed");
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />

      {/* Load Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />

      {/* HERO */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 pt-12 pb-8">
        <div className="text-center mb-10 max-w-3xl mx-auto">
          <div className="text-7xl sm:text-8xl mb-6 animate-float fire-text select-none">
            💀🔥
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-4 leading-[1.1]">
            <span className="glitch-text" data-text="Get Your Pitch">
              Get Your Pitch
            </span>
            <br />
            <span className="bg-gradient-to-r from-brand-orange via-brand-red to-brand-purple bg-clip-text text-transparent">
              Roasted by AI
            </span>
          </h1>

          <p className="text-brand-muted text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            Paste your pitch, landing page, resume, or{" "}
            <span className="text-white">literally anything</span>. Our AI will
            give you a brutally honest score, point out every flaw, and tell you
            exactly how to fix it.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs text-brand-muted">
            <span className="flex items-center gap-1.5 bg-brand-dark/80 px-3 py-1.5 rounded-full border border-brand-border">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-green animate-pulse" />
              {isLoggedIn ? `${credits ?? 0} credits left` : "Free first roast"}
            </span>
            <span className="flex items-center gap-1.5 bg-brand-dark/80 px-3 py-1.5 rounded-full border border-brand-border">
              ⚡ Results in 30 seconds
            </span>
            <span className="flex items-center gap-1.5 bg-brand-dark/80 px-3 py-1.5 rounded-full border border-brand-border">
              📊 Score out of 100
            </span>
            {todayCount !== null && todayCount > 0 && (
              <span className="flex items-center gap-1.5 bg-brand-dark/80 px-3 py-1.5 rounded-full border border-brand-border">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
                Live: {todayCount} roasts today
              </span>
            )}
          </div>
        </div>

        {/* FORM CARD */}
        <div className="w-full max-w-3xl mx-auto">
          <div className="bg-brand-card/80 backdrop-blur-xl border border-brand-border rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/50">
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`category-tab text-xs sm:text-sm px-3 py-1.5 rounded-lg border transition-all ${
                    category === cat.id
                      ? "active border-brand-orange bg-brand-orange/10 text-brand-orange"
                      : "border-brand-border text-brand-muted hover:text-white hover:border-brand-border/80"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Text Area */}
            <div className="relative mb-6">
              <textarea
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setError("");
                }}
                placeholder={activeCategory?.placeholder}
                className="w-full h-56 sm:h-64 bg-brand-dark/80 border border-brand-border rounded-xl p-4 text-white text-sm font-mono leading-relaxed resize-none placeholder:text-brand-muted/50 transition-all"
                disabled={isSubmitting}
              />
              <div className="absolute bottom-3 right-3 text-xs text-brand-muted/50 font-mono">
                {content.length} chars
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 p-3 bg-brand-red/10 border border-brand-red/30 rounded-lg text-brand-red text-sm flex items-center gap-2">
                <span>⚠️</span>
                {error}
              </div>
            )}

            {/* No credits — show payment options */}
            {needsPayment && !error && (
              <div className="mb-4 p-4 bg-brand-orange/10 border border-brand-orange/30 rounded-xl">
                <p className="text-sm font-semibold text-brand-orange mb-3">
                  🔓 No credits remaining
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => handleRazorpayPayment("single")}
                    className="py-2 px-4 bg-brand-dark border border-brand-border rounded-lg text-sm hover:bg-brand-card transition-colors"
                  >
                    💳 ₹149 — Razorpay (India)
                  </button>
                  <button
                    onClick={() => handleLemonSqueezyPayment("single")}
                    className="py-2 px-4 bg-brand-dark border border-brand-border rounded-lg text-sm hover:bg-brand-card transition-colors"
                  >
                    🌍 $4.99 — Card/Intl
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !content.trim()}
              className="pulse-btn w-full py-4 bg-gradient-to-r from-brand-orange to-brand-red text-white font-bold text-base sm:text-lg rounded-xl transition-all hover:shadow-lg hover:shadow-brand-orange/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Roasting your pitch... 🔥</span>
                </>
              ) : (
                <>
                  <span>💀</span>
                  <span>
                    Roast My{" "}
                    {activeCategory?.label.split(" ").slice(1).join(" ")}
                  </span>
                  {isLoggedIn ? (
                    <span className="text-white/60 text-sm">
                      ({credits} credits)
                    </span>
                  ) : (
                    <span className="text-white/60 text-sm">(Free)</span>
                  )}
                </>
              )}
            </button>

            <p className="text-center text-xs text-brand-muted/40 mt-3">
              {isLoggedIn
                ? "1 credit per roast. Buy more in pricing section below."
                : "No signup required for free roast. Sign up for 2 free roasts."}
            </p>
          </div>
        </div>

        {/* LEADERBOARD PREVIEW */}
        <div className="w-full max-w-3xl mx-auto mt-12">
          <Leaderboard />
        </div>

        {/* SOCIAL PROOF */}
        <div className="mt-16 text-center max-w-4xl mx-auto px-4">
          <p className="text-xs text-brand-muted/60 uppercase tracking-widest mb-8">
            What founders say
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                score: 34,
                text: "My landing page was a disaster. The AI roast was harsh but exactly what I needed. Rewrote it and conversions went up 3x.",
                author: "SaaS Founder",
                type: "Landing Page",
              },
              {
                score: 67,
                text: "Got a 67/100 on my pitch deck. The feedback on my go-to-market section was spot on. Nailed my next investor meeting.",
                author: "Startup Founder",
                type: "Pitch Deck",
              },
              {
                score: 52,
                text: "My resume had 12 issues I never noticed. Fixed them all based on the roast. Got 3 interview calls the next week.",
                author: "Job Seeker",
                type: "Resume",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-brand-dark/50 border border-brand-border/50 rounded-xl p-5 text-left"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono text-brand-muted">
                    {item.type}
                  </span>
                  <span
                    className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full ${
                      item.score < 40
                        ? "bg-brand-red/20 text-brand-red"
                        : item.score < 60
                          ? "bg-brand-yellow/20 text-brand-yellow"
                          : "bg-brand-green/20 text-brand-green"
                    }`}
                  >
                    {item.score}/100
                  </span>
                </div>
                <p className="text-sm text-brand-muted leading-relaxed mb-3">
                  &ldquo;{item.text}&rdquo;
                </p>
                <p className="text-xs text-brand-muted/50">— {item.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            Simple, Honest Pricing
          </h2>
          <p className="text-brand-muted mb-2">
            First roast is free. No tricks. No credit card.
          </p>
          <p className="text-xs text-brand-muted/60 mb-10">
            Pay with Razorpay (India) or Card (International)
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Free */}
            <div className="bg-brand-dark/50 border border-brand-border rounded-2xl p-6">
              <p className="text-brand-muted text-sm mb-1">Starter</p>
              <p className="text-3xl font-black mb-1">Free</p>
              <p className="text-xs text-brand-muted mb-6">1 roast</p>
              <ul className="text-sm text-left space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Full score out of
                  100
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> All roasts
                  visible
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Percentile rank
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Branded share
                  card
                </li>
              </ul>
              <button className="w-full py-2.5 border border-brand-border rounded-lg text-sm hover:bg-brand-card transition-colors">
                Try Free →
              </button>
            </div>

            {/* Single */}
            <div className="bg-brand-card border-2 border-brand-orange rounded-2xl p-6 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-xs font-bold px-3 py-0.5 rounded-full">
                POPULAR
              </div>
              <p className="text-brand-muted text-sm mb-1">Single Roast</p>
              <p className="text-3xl font-black mb-1">₹149</p>
              <p className="text-xs text-brand-muted mb-6">
                $4.99 USD • one-time
              </p>
              <ul className="text-sm text-left space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Everything free
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Unbranded share
                  card
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Verified badge
                  image
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Priority
                  processing
                </li>
              </ul>
              <div className="space-y-2">
                <button
                  onClick={() =>
                    isLoggedIn
                      ? handleRazorpayPayment("single")
                      : router.push("/login?tab=signup")
                  }
                  className="w-full py-2.5 bg-brand-orange text-white rounded-lg text-sm font-semibold hover:bg-brand-orange/90 transition-colors"
                >
                  ₹149 — Razorpay 🇮🇳
                </button>
                <button
                  onClick={() =>
                    isLoggedIn
                      ? handleLemonSqueezyPayment("single")
                      : router.push("/login?tab=signup")
                  }
                  className="w-full py-2.5 bg-brand-dark border border-brand-border text-white rounded-lg text-sm hover:bg-brand-card transition-colors"
                >
                  $4.99 — Card 🌍
                </button>
              </div>
            </div>

            {/* Pack */}
            <div className="bg-brand-dark/50 border border-brand-border rounded-2xl p-6">
              <p className="text-brand-muted text-sm mb-1">5-Roast Pack</p>
              <p className="text-3xl font-black mb-1">₹499</p>
              <p className="text-xs text-brand-muted mb-6">
                $14.99 USD • ₹100/roast
              </p>
              <ul className="text-sm text-left space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Everything in
                  Single
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> 5 roasts, any
                  category
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Compare scores
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-brand-green">✓</span> Priority
                  processing
                </li>
              </ul>
              <div className="space-y-2">
                <button
                  onClick={() =>
                    isLoggedIn
                      ? handleRazorpayPayment("pack5")
                      : router.push("/login?tab=signup")
                  }
                  className="w-full py-2.5 border border-brand-border rounded-lg text-sm hover:bg-brand-card transition-colors"
                >
                  ₹499 — Razorpay 🇮🇳
                </button>
                <button
                  onClick={() =>
                    isLoggedIn
                      ? handleLemonSqueezyPayment("pack5")
                      : router.push("/login?tab=signup")
                  }
                  className="w-full py-2.5 bg-brand-dark border border-brand-border text-white rounded-lg text-sm hover:bg-brand-card transition-colors"
                >
                  $14.99 — Card 🌍
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-brand-border/30 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-brand-muted">
            <span>💀</span>
            <span>RoastMyPitch.ai</span>
            <span className="text-brand-muted/30">•</span>
            <span>Built in a hackathon</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-brand-muted/40">
            <a
              href="/leaderboard"
              className="hover:text-white transition-colors"
            >
              Leaderboard
            </a>
            <span>AI-powered feedback. Not financial advice.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
