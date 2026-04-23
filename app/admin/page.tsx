"use client";

import { useEffect, useState } from "react";

const ADMIN_TOKEN =
  typeof window !== "undefined"
    ? localStorage.getItem("admin_token") || ""
    : "";

interface Stats {
  overview: {
    totalUsers: number;
    todayUsers: number;
    weekUsers: number;
    paidUsers: number;
    conversionRate: number;
    totalRoasts: number;
    todayRoasts: number;
    weekRoasts: number;
    avgScore: number;
    totalRevenue: number;
    todayRevenue: number;
    weekRevenue: number;
    monthRevenue: number;
  };
  categoryBreakdown: Record<string, number>;
  planBreakdown: Record<string, { count: number; revenue: number }>;
  scoreDistribution: Record<string, number>;
  dailyChart: { date: string; roasts: number; users: number; revenue: number }[];
  referrals: { total: number; creditsAwarded: number };
  recentActivity: {
    roasts: {
      id: string;
      category: string;
      score: number;
      userId: string;
      createdAt: string;
      isPaid: boolean;
    }[];
    users: {
      id: string;
      name: string;
      email: string;
      credits: number;
      totalRoasts: number;
      isPro: boolean;
      createdAt: string;
      referralCode: string;
    }[];
  };
}

function StatCard({
  label,
  value,
  sub,
  color,
  icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  icon: string;
}) {
  return (
    <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-brand-muted">{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <p className={`text-2xl font-black ${color || "text-white"}`}>{value}</p>
      {sub && <p className="text-xs text-brand-muted mt-1">{sub}</p>}
    </div>
  );
}

function MiniChart({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-0.5 h-12">
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t"
          style={{
            height: `${(v / max) * 100}%`,
            backgroundColor: color,
            opacity: 0.3 + (v / max) * 0.7,
            minWidth: "3px",
          }}
        />
      ))}
    </div>
  );
}

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const fetchStats = async (authToken: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        throw new Error("Invalid token or unauthorized");
      }
      const data = await res.json();
      setStats(data);
      setIsAuthed(true);
      localStorage.setItem("admin_token", authToken);
    } catch (err: any) {
      setError(err.message || "Failed to authenticate");
      setIsAuthed(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("admin_token");
    if (saved) {
      setToken(saved);
      fetchStats(saved);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStats(token);
  };

  const getScoreColor = (s: number) => {
    if (s < 30) return "text-brand-red";
    if (s < 50) return "text-brand-orange";
    if (s < 70) return "text-brand-yellow";
    return "text-brand-green";
  };

  // ---- Login screen ----
  if (!isAuthed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <span className="text-4xl">🔐</span>
            <h1 className="text-2xl font-bold mt-4">Admin Panel</h1>
            <p className="text-brand-muted text-sm mt-1">
              Enter your admin token
            </p>
          </div>
          <form
            onSubmit={handleLogin}
            className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4"
          >
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Admin token"
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-brand-orange"
            />
            {error && (
              <p className="text-brand-red text-sm">⚠️ {error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-brand-orange text-white font-semibold rounded-lg hover:bg-brand-orange/90 disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "🔓 Access Admin"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!stats) return null;

  const chartRoasts = stats.dailyChart.map((d) => d.roasts);
  const chartUsers = stats.dailyChart.map((d) => d.users);
  const chartRevenue = stats.dailyChart.map((d) => d.revenue);

  return (
    <main className="min-h-screen bg-brand-black">
      {/* Admin nav */}
      <nav className="border-b border-brand-border/50 bg-brand-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg">⚙️</span>
            <span className="font-bold">Admin Panel</span>
            <span className="text-xs text-brand-muted font-mono bg-brand-card px-2 py-0.5 rounded">
              RoastMyPitch.ai
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchStats(token)}
              className="text-xs text-brand-muted hover:text-white transition-colors"
            >
              🔄 Refresh
            </button>
            <button
              onClick={() => {
                localStorage.removeItem("admin_token");
                setIsAuthed(false);
              }}
              className="text-xs text-brand-red hover:text-brand-red/80"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: "overview", label: "📊 Overview" },
            { id: "users", label: "👥 Users" },
            { id: "roasts", label: "🔥 Roasts" },
            { id: "revenue", label: "💰 Revenue" },
            { id: "growth", label: "📈 Growth" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm rounded-lg transition-all ${
                activeTab === tab.id
                  ? "bg-brand-orange/15 text-brand-orange border border-brand-orange/30 font-semibold"
                  : "text-brand-muted hover:text-white hover:bg-brand-card"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Top stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                icon="👥"
                label="Total Users"
                value={stats.overview.totalUsers}
                sub={`+${stats.overview.todayUsers} today`}
              />
              <StatCard
                icon="🔥"
                label="Total Roasts"
                value={stats.overview.totalRoasts}
                sub={`+${stats.overview.todayRoasts} today`}
                color="text-brand-orange"
              />
              <StatCard
                icon="💰"
                label="Revenue"
                value={`₹${stats.overview.totalRevenue.toLocaleString()}`}
                sub={`₹${stats.overview.todayRevenue} today`}
                color="text-brand-green"
              />
              <StatCard
                icon="📊"
                label="Conversion"
                value={`${stats.overview.conversionRate}%`}
                sub={`${stats.overview.paidUsers} paid users`}
                color="text-brand-purple"
              />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-xs text-brand-muted mb-1">Roasts (14 days)</p>
                <p className="text-xl font-bold mb-3">{stats.overview.weekRoasts} this week</p>
                <MiniChart data={chartRoasts} color="#ff6b35" />
              </div>
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-xs text-brand-muted mb-1">New Users (14 days)</p>
                <p className="text-xl font-bold mb-3">{stats.overview.weekUsers} this week</p>
                <MiniChart data={chartUsers} color="#3b82f6" />
              </div>
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-xs text-brand-muted mb-1">Revenue (14 days)</p>
                <p className="text-xl font-bold mb-3">₹{stats.overview.weekRevenue} this week</p>
                <MiniChart data={chartRevenue} color="#00ff88" />
              </div>
            </div>

            {/* Score distribution + Category breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-sm font-bold mb-4">📊 Score Distribution</p>
                <div className="space-y-2">
                  {Object.entries(stats.scoreDistribution).map(([range, count]) => {
                    const total = stats.overview.totalRoasts || 1;
                    const pct = ((count as number) / total) * 100;
                    return (
                      <div key={range} className="flex items-center gap-3">
                        <span className="text-xs font-mono w-12 text-brand-muted">{range}</span>
                        <div className="flex-1 h-3 bg-brand-dark rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor:
                                range === "0-20"
                                  ? "#ff3333"
                                  : range === "21-40"
                                  ? "#ff6b35"
                                  : range === "41-60"
                                  ? "#ffd700"
                                  : range === "61-80"
                                  ? "#00ff88"
                                  : "#a855f7",
                            }}
                          />
                        </div>
                        <span className="text-xs font-mono w-8 text-right">{count as number}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-sm font-bold mb-4">📂 Category Breakdown</p>
                <div className="space-y-2">
                  {Object.entries(stats.categoryBreakdown)
                    .sort((a, b) => (b[1] as number) - (a[1] as number))
                    .map(([cat, count]) => {
                      const total = stats.overview.totalRoasts || 1;
                      const pct = ((count as number) / total) * 100;
                      const emoji =
                        { pitch: "🎤", landing: "🌐", linkedin: "💼", resume: "📄", email: "📧", custom: "🔥" }[cat] || "📝";
                      return (
                        <div key={cat} className="flex items-center gap-3">
                          <span className="text-sm">{emoji}</span>
                          <span className="text-xs capitalize w-20">{cat}</span>
                          <div className="flex-1 h-3 bg-brand-dark rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-brand-orange"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono w-8 text-right">{count as number}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Plan breakdown + Referrals */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-sm font-bold mb-4">💳 Plan Breakdown</p>
                <div className="space-y-3">
                  {Object.entries(stats.planBreakdown).map(([plan, data]) => (
                    <div key={plan} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold capitalize">{plan}</p>
                        <p className="text-xs text-brand-muted">{(data as any).count} sales</p>
                      </div>
                      <p className="text-sm font-bold text-brand-green">
                        ₹{(data as any).revenue.toLocaleString()}
                      </p>
                    </div>
                  ))}
                  {Object.keys(stats.planBreakdown).length === 0 && (
                    <p className="text-xs text-brand-muted">No paid plans yet</p>
                  )}
                </div>
              </div>
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-sm font-bold mb-4">🔗 Referrals</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-black">{stats.referrals.total}</p>
                    <p className="text-xs text-brand-muted">Total referrals</p>
                  </div>
                  <div>
                    <p className="text-2xl font-black">{stats.referrals.creditsAwarded}</p>
                    <p className="text-xs text-brand-muted">Credits awarded</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === "users" && (
          <div>
            <h2 className="text-lg font-bold mb-4">👥 Recent Users</h2>
            <div className="bg-brand-card/80 border border-brand-border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-border/50">
                    <th className="text-left p-3 text-xs text-brand-muted font-normal">User</th>
                    <th className="text-left p-3 text-xs text-brand-muted font-normal hidden sm:table-cell">Email</th>
                    <th className="text-center p-3 text-xs text-brand-muted font-normal">Credits</th>
                    <th className="text-center p-3 text-xs text-brand-muted font-normal">Roasts</th>
                    <th className="text-center p-3 text-xs text-brand-muted font-normal hidden sm:table-cell">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentActivity.users.map((user) => (
                    <tr key={user.id} className="border-b border-brand-border/20 hover:bg-white/[0.02]">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-orange to-brand-red flex items-center justify-center text-xs font-bold shrink-0">
                            {user.name[0]?.toUpperCase() || "?"}
                          </div>
                          <div>
                            <p className="font-semibold text-xs">{user.name}</p>
                            <p className="text-[10px] text-brand-muted sm:hidden">{user.email}</p>
                          </div>
                          {user.isPro && (
                            <span className="text-[10px] bg-brand-purple/20 text-brand-purple px-1.5 py-0.5 rounded">
                              PRO
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-xs text-brand-muted hidden sm:table-cell">{user.email}</td>
                      <td className="p-3 text-center font-mono text-xs">{user.credits}</td>
                      <td className="p-3 text-center font-mono text-xs">{user.totalRoasts}</td>
                      <td className="p-3 text-center text-xs text-brand-muted hidden sm:table-cell">
                        {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ROASTS TAB */}
        {activeTab === "roasts" && (
          <div>
            <h2 className="text-lg font-bold mb-4">🔥 Recent Roasts</h2>
            <div className="space-y-2">
              {stats.recentActivity.roasts.map((roast) => {
                const emoji =
                  { pitch: "🎤", landing: "🌐", linkedin: "💼", resume: "📄", email: "📧", custom: "🔥" }[roast.category] || "📝";
                return (
                  <div
                    key={roast.id}
                    className="bg-brand-card/50 border border-brand-border/50 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{emoji}</span>
                      <div>
                        <p className="text-sm font-semibold capitalize">{roast.category} Roast</p>
                        <p className="text-xs text-brand-muted">
                          {new Date(roast.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {" • "}
                          {roast.userId === "anonymous" ? "Anonymous" : `User ${roast.userId.slice(0, 8)}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {roast.isPaid && (
                        <span className="text-[10px] bg-brand-green/10 text-brand-green px-2 py-0.5 rounded-full">
                          PAID
                        </span>
                      )}
                      <span className={`text-xl font-black font-mono ${getScoreColor(roast.score)}`}>
                        {roast.score}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* REVENUE TAB */}
        {activeTab === "revenue" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon="💰" label="Today" value={`₹${stats.overview.todayRevenue}`} color="text-brand-green" />
              <StatCard icon="📅" label="This Week" value={`₹${stats.overview.weekRevenue}`} color="text-brand-green" />
              <StatCard icon="📆" label="This Month" value={`₹${stats.overview.monthRevenue}`} color="text-brand-green" />
              <StatCard icon="🏆" label="All Time" value={`₹${stats.overview.totalRevenue.toLocaleString()}`} color="text-brand-green" />
            </div>

            <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
              <p className="text-sm font-bold mb-4">💰 Revenue by Plan</p>
              <div className="space-y-3">
                {Object.entries(stats.planBreakdown).map(([plan, data]) => (
                  <div key={plan} className="flex items-center justify-between p-3 bg-brand-dark/50 rounded-lg">
                    <div>
                      <p className="font-semibold capitalize">{plan}</p>
                      <p className="text-xs text-brand-muted">{(data as any).count} sales</p>
                    </div>
                    <p className="text-lg font-bold text-brand-green">₹{(data as any).revenue.toLocaleString()}</p>
                  </div>
                ))}
                {Object.keys(stats.planBreakdown).length === 0 && (
                  <p className="text-brand-muted text-sm text-center py-8">No revenue yet. Keep pushing! 🚀</p>
                )}
              </div>
            </div>

            <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
              <p className="text-sm font-bold mb-4">📊 Conversion Funnel</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total visitors</span>
                  <span className="font-mono text-brand-muted">—</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Signed up</span>
                  <span className="font-mono">{stats.overview.totalUsers}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Generated roast</span>
                  <span className="font-mono">{stats.overview.totalRoasts}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Paid</span>
                  <span className="font-mono text-brand-green">{stats.overview.paidUsers}</span>
                </div>
                <div className="h-px bg-brand-border" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Conversion rate</span>
                  <span className="font-mono font-bold text-brand-orange">{stats.overview.conversionRate}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GROWTH TAB */}
        {activeTab === "growth" && (
          <div className="space-y-6">
            <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
              <p className="text-sm font-bold mb-4">📈 14-Day Trend</p>
              <div className="overflow-x-auto">
                <div className="flex gap-1 min-w-[500px]">
                  {stats.dailyChart.map((day) => (
                    <div key={day.date} className="flex-1 text-center">
                      <div className="h-32 flex items-end justify-center mb-2">
                        <div
                          className="w-full max-w-[20px] bg-brand-orange/30 rounded-t"
                          style={{ height: `${Math.max((day.roasts / Math.max(...chartRoasts, 1)) * 100, 4)}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-brand-muted font-mono">
                        {day.date.slice(5)}
                      </p>
                      <p className="text-[10px] font-mono">{day.roasts}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-sm font-bold mb-4">🎯 Key Metrics</p>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-brand-muted">Avg roasts per user</p>
                    <p className="text-xl font-bold">
                      {stats.overview.totalUsers > 0
                        ? (stats.overview.totalRoasts / stats.overview.totalUsers).toFixed(1)
                        : "0"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-brand-muted">Avg score</p>
                    <p className="text-xl font-bold">{stats.overview.avgScore}/100</p>
                  </div>
                  <div>
                    <p className="text-xs text-brand-muted">Revenue per user</p>
                    <p className="text-xl font-bold">
                      ₹{stats.overview.totalUsers > 0
                        ? Math.round(stats.overview.totalRevenue / stats.overview.totalUsers)
                        : 0}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-brand-card/80 border border-brand-border rounded-xl p-5">
                <p className="text-sm font-bold mb-4">🚀 Growth Actions</p>
                <div className="space-y-2">
                  <a
                    href="https://twitter.com/intent/tweet?text=RoastMyPitch.ai%20is%20live!%20Get%20your%20pitch%20roasted%20by%20AI%20🔥💀&url=https://roastmypitch.ai"
                    target="_blank"
                    className="block p-3 bg-brand-dark/50 rounded-lg text-sm hover:bg-brand-card transition-colors"
                  >
                    🐦 Tweet about RoastMyPitch
                  </a>
                  <a
                    href="https://www.producthunt.com/posts/roastmypitch-ai"
                    target="_blank"
                    className="block p-3 bg-brand-dark/50 rounded-lg text-sm hover:bg-brand-card transition-colors"
                  >
                    🚀 Submit to ProductHunt
                  </a>
                  <a
                    href="https://www.reddit.com/r/SideProject/submit"
                    target="_blank"
                    className="block p-3 bg-brand-dark/50 rounded-lg text-sm hover:bg-brand-card transition-colors"
                  >
                    📱 Post on Reddit
                  </a>
                  <button
                    onClick={() => {
                      const data = stats.dailyChart.map((d) =>
                        `${d.date},${d.users},${d.roasts},${d.revenue}`
                      ).join("\n");
                      const csv = `date,users,roasts,revenue\n${data}`;
                      const blob = new Blob([csv], { type: "text/csv" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "roastmypitch-stats.csv";
                      a.click();
                    }}
                    className="w-full text-left p-3 bg-brand-dark/50 rounded-lg text-sm hover:bg-brand-card transition-colors"
                  >
                    📥 Export CSV
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
