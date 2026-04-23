"use client";

import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, Suspense } from "react";
import Navbar from "@/components/Navbar";

export const dynamic = "force-dynamic";

interface RoastSummary {
  id: string;
  category: string;
  score: number;
  summary: string;
  wordCount: number;
  createdAt: string;
  isPaid: boolean;
  roastCount: number;
  criticalCount: number;
}

interface UserData {
  credits: number;
  isPro: boolean;
  totalRoasts: number;
  referralCode: string;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="shimmer w-48 h-8 rounded-lg" /></div>}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "roasts";

  const [userData, setUserData] = useState<UserData | null>(null);
  const [roasts, setRoasts] = useState<RoastSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyingPlan, setBuyingPlan] = useState<string | null>(null);
  const [referralCopied, setReferralCopied] = useState(false);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");

  const fetchData = useCallback(async () => {
    try {
      const [creditsRes, roastsRes] = await Promise.all([
        fetch("/api/user/credits"),
        fetch("/api/user/roasts"),
      ]);

      if (creditsRes.ok) {
        const creditsData = await creditsRes.json();
        setUserData(creditsData);
      }

      if (roastsRes.ok) {
        const roastsData = await roastsRes.json();
        setRoasts(roastsData.roasts || []);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/dashboard");
    }
    if (status === "authenticated") {
      fetchData();
    }
  }, [status, router, fetchData]);

  const handleBuyPlan = async (plan: string) => {
    setBuyingPlan(plan);
    try {
      if (currency === "USD") {
        // ---- LemonSqueezy (International — no company needed) ----
        const res = await fetch("/api/payment/lemonsqueezy/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to create checkout");
        }
        const data = await res.json();
        window.location.href = data.url;
      } else {
        // ---- Razorpay (India) ----
        const res = await fetch("/api/payment/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to create payment");
        }
        const data = await res.json();
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
          const options = {
            key: data.keyId,
            amount: data.amount,
            currency: data.currency,
            name: "RoastMyPitch.ai",
            description: data.plan.name,
            order_id: data.orderId,
            handler: async function (response: any) {
              const verifyRes = await fetch("/api/payment/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(response),
              });
              if (verifyRes.ok) {
                const verifyData = await verifyRes.json();
                alert(`✅ Payment successful! ${verifyData.creditsAdded} credits added.`);
                fetchData();
              } else {
                alert("Payment verification failed. Contact support.");
              }
            },
            prefill: { email: session?.user?.email, name: session?.user?.name },
            theme: { color: "#ff6b35" },
          };
          const razorpay = new (window as any).Razorpay(options);
          razorpay.open();
        };
        document.head.appendChild(script);
      }
    } catch (err: any) {
      alert(err.message || "Payment failed");
    } finally {
      setBuyingPlan(null);
    }
  };

  const copyReferral = () => {
    if (userData?.referralCode) {
      navigator.clipboard.writeText(
        `https://roastmypitch.ai?ref=${userData.referralCode}`
      );
      setReferralCopied(true);
      setTimeout(() => setReferralCopied(false), 2000);
    }
  };

  if (status === "loading" || loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="shimmer w-48 h-8 rounded-lg" />
        </div>
      </>
    );
  }

  if (!session) return null;

  const getCategoryEmoji = (cat: string) =>
    ({ pitch: "🎤", landing: "🌐", linkedin: "💼", resume: "📄", email: "📧", custom: "🔥" }[cat] || "📝");

  const getScoreColor = (score: number) => {
    if (score < 30) return "text-brand-red";
    if (score < 50) return "text-brand-orange";
    if (score < 70) return "text-brand-yellow";
    return "text-brand-green";
  };

  const tabs = [
    { id: "roasts", label: "🔥 My Roasts", count: roasts.length },
    { id: "credits", label: "💳 Credits" },
    { id: "referrals", label: "🔗 Referrals" },
  ];

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Hey, {session.user.name} 👋
          </h1>
          <p className="text-brand-muted">
            Manage your roasts, credits, and referrals from here.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="bg-brand-card/80 border border-brand-border rounded-xl p-4">
            <p className="text-xs text-brand-muted mb-1">Credits</p>
            <p className="text-2xl font-black text-brand-orange">
              {userData?.credits ?? 0}
            </p>
          </div>
          <div className="bg-brand-card/80 border border-brand-border rounded-xl p-4">
            <p className="text-xs text-brand-muted mb-1">Total Roasts</p>
            <p className="text-2xl font-black">{userData?.totalRoasts ?? 0}</p>
          </div>
          <div className="bg-brand-card/80 border border-brand-border rounded-xl p-4">
            <p className="text-xs text-brand-muted mb-1">Status</p>
            <p className="text-lg font-bold">
              {userData?.isPro ? (
                <span className="text-brand-green">Pro ✨</span>
              ) : (
                <span className="text-brand-muted">Free</span>
              )}
            </p>
          </div>
          <div className="bg-brand-card/80 border border-brand-border rounded-xl p-4">
            <p className="text-xs text-brand-muted mb-1">Avg Score</p>
            <p className="text-2xl font-black">
              {roasts.length > 0
                ? Math.round(roasts.reduce((s, r) => s + r.score, 0) / roasts.length)
                : "—"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-brand-border/30 pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => router.push(`/dashboard?tab=${tab.id}`)}
              className={`px-4 py-2 text-sm rounded-lg transition-all ${
                activeTab === tab.id
                  ? "bg-brand-orange/15 text-brand-orange border border-brand-orange/30 font-semibold"
                  : "text-brand-muted hover:text-white hover:bg-brand-card"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1.5 text-xs opacity-60">({tab.count})</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "roasts" && (
          <div>
            {/* Quick action */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Your Roasts</h2>
              <button
                onClick={() => router.push("/")}
                className="bg-brand-orange text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-brand-orange/90 transition-colors"
              >
                + New Roast
              </button>
            </div>

            {roasts.length === 0 ? (
              <div className="bg-brand-card/50 border border-brand-border/50 rounded-xl p-12 text-center">
                <div className="text-5xl mb-4">🔥</div>
                <h3 className="text-lg font-bold mb-2">No roasts yet</h3>
                <p className="text-brand-muted text-sm mb-4">
                  You have {userData?.credits ?? 0} free credits. Go roast
                  something!
                </p>
                <button
                  onClick={() => router.push("/")}
                  className="bg-brand-orange text-white font-semibold px-6 py-2 rounded-lg hover:bg-brand-orange/90 transition-colors"
                >
                  Get Started →
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {roasts.map((roast) => (
                  <div
                    key={roast.id}
                    onClick={() => {
                      sessionStorage.setItem(
                        "roastResult",
                        JSON.stringify(roast)
                      );
                      router.push("/results");
                    }}
                    className="bg-brand-card/50 border border-brand-border/50 rounded-xl p-4 cursor-pointer hover:bg-brand-card/80 hover:border-brand-border transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">
                          {getCategoryEmoji(roast.category)}
                        </span>
                        <div>
                          <p className="font-semibold text-sm group-hover:text-brand-orange transition-colors">
                            {roast.category.charAt(0).toUpperCase() +
                              roast.category.slice(1)}{" "}
                            Roast
                          </p>
                          <p className="text-xs text-brand-muted">
                            {new Date(roast.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                            {" • "}
                            {roast.wordCount} words
                            {roast.criticalCount > 0 && (
                              <>
                                {" • "}
                                <span className="text-brand-red">
                                  {roast.criticalCount} critical
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {roast.isPaid && (
                          <span className="text-[10px] bg-brand-green/10 text-brand-green px-2 py-0.5 rounded-full border border-brand-green/20">
                            PAID
                          </span>
                        )}
                        <span
                          className={`text-xl font-black font-mono ${getScoreColor(
                            roast.score
                          )}`}
                        >
                          {roast.score}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "credits" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Buy Credits</h2>
              {/* Currency toggle */}
              <div className="flex bg-brand-dark rounded-lg p-1 border border-brand-border">
                <button
                  onClick={() => setCurrency("INR")}
                  className={`px-3 py-1.5 text-xs rounded-md transition-all ${
                    currency === "INR"
                      ? "bg-brand-card text-white font-semibold shadow"
                      : "text-brand-muted hover:text-white"
                  }`}
                >
                  🇮🇳 INR
                </button>
                <button
                  onClick={() => setCurrency("USD")}
                  className={`px-3 py-1.5 text-xs rounded-md transition-all ${
                    currency === "USD"
                      ? "bg-brand-card text-white font-semibold shadow"
                      : "text-brand-muted hover:text-white"
                  }`}
                >
                  🇺🇸 USD
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Single Roast */}
              <div className="bg-brand-card/80 border border-brand-border rounded-2xl p-6 hover:border-brand-orange/30 transition-colors">
                <p className="text-brand-muted text-sm mb-1">Single Roast</p>
                <p className="text-3xl font-black mb-1">
                  {currency === "INR" ? "₹149" : "$4.99"}
                </p>
                <p className="text-xs text-brand-muted mb-6">1 credit</p>
                <ul className="text-sm space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> Full report + fixes
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> Shareable card
                  </li>
                </ul>
                <button
                  onClick={() => handleBuyPlan("single")}
                  disabled={buyingPlan === "single"}
                  className="w-full py-2.5 bg-brand-orange text-white rounded-lg font-semibold hover:bg-brand-orange/90 disabled:opacity-50 transition-all"
                >
                  {buyingPlan === "single" ? "Loading..." : `Buy 1 Credit →`}
                </button>
              </div>

              {/* 5-Pack */}
              <div className="bg-brand-card border-2 border-brand-orange rounded-2xl p-6 relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-xs font-bold px-3 py-0.5 rounded-full">
                  BEST VALUE
                </div>
                <p className="text-brand-muted text-sm mb-1">5-Roast Pack</p>
                <p className="text-3xl font-black mb-1">
                  {currency === "INR" ? "₹499" : "$14.99"}
                </p>
                <p className="text-xs text-brand-muted mb-6">
                  {currency === "INR" ? "₹100" : "$3.00"}/credit
                </p>
                <ul className="text-sm space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> 5 credits
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> Any category
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> Compare scores
                  </li>
                </ul>
                <button
                  onClick={() => handleBuyPlan("pack5")}
                  disabled={buyingPlan === "pack5"}
                  className="w-full py-2.5 bg-brand-orange text-white rounded-lg font-semibold hover:bg-brand-orange/90 disabled:opacity-50 transition-all"
                >
                  {buyingPlan === "pack5" ? "Loading..." : "Buy 5 Credits →"}
                </button>
              </div>

              {/* Monthly */}
              <div className="bg-brand-card/80 border border-brand-border rounded-2xl p-6 hover:border-brand-purple/30 transition-colors">
                <p className="text-brand-muted text-sm mb-1">Unlimited Monthly</p>
                <p className="text-3xl font-black mb-1">
                  {currency === "INR" ? "₹999" : "$29.99"}
                </p>
                <p className="text-xs text-brand-muted mb-6">30 days</p>
                <ul className="text-sm space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> Unlimited roasts
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> Priority queue
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand-green">✓</span> All categories
                  </li>
                </ul>
                <button
                  onClick={() => handleBuyPlan("monthly")}
                  disabled={buyingPlan === "monthly"}
                  className="w-full py-2.5 border border-brand-border rounded-lg hover:bg-brand-card disabled:opacity-50 transition-all"
                >
                  {buyingPlan === "monthly" ? "Loading..." : "Go Unlimited →"}
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-brand-muted/40 mt-6">
              {currency === "INR"
                ? "🇮🇳 Payments via Razorpay • UPI, Cards, Net Banking • Instant activation"
                : "🇺🇸 Payments via Stripe • Credit/Debit Cards • Instant activation"}
            </p>
          </div>
        )}

        {activeTab === "referrals" && (
          <div>
            <h2 className="text-lg font-bold mb-2">Refer & Earn</h2>
            <p className="text-brand-muted text-sm mb-6">
              Share your referral link. When someone signs up, you both get +1
              credit.
            </p>

            <div className="bg-brand-card/80 border border-brand-border rounded-2xl p-6 mb-6">
              <p className="text-xs text-brand-muted mb-2">Your referral link</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={`https://roastmypitch.ai?ref=${userData?.referralCode || ""}`}
                  readOnly
                  className="flex-1 bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm font-mono text-brand-orange"
                />
                <button
                  onClick={copyReferral}
                  className="bg-brand-orange text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-brand-orange/90 transition-colors shrink-0"
                >
                  {referralCopied ? "✓ Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="bg-brand-card/80 border border-brand-border rounded-2xl p-6">
              <p className="text-xs text-brand-muted mb-2">Your referral code</p>
              <p className="text-2xl font-black font-mono text-brand-orange">
                {userData?.referralCode || "Loading..."}
              </p>
              <p className="text-xs text-brand-muted mt-2">
                Share this code with friends. They enter it during signup.
              </p>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
