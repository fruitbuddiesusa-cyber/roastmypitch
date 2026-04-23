"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export const dynamic = "force-dynamic";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        name: mode === "signup" ? name : undefined,
        mode,
        referralCode: mode === "signup" ? referralCode : undefined,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="gradient-mesh" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <a href="/" className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl">💀</span>
            <span className="font-bold text-xl tracking-tight">
              RoastMy<span className="text-brand-orange">Pitch</span>
              <span className="text-brand-muted text-sm font-normal ml-1">.ai</span>
            </span>
          </a>
          <h1 className="text-2xl font-bold mb-1">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-brand-muted text-sm">
            {mode === "login"
              ? "Sign in to access your roasts and credits"
              : "Get 2 free roasts when you sign up"}
          </p>
        </div>

        {/* Form */}
        <div className="bg-brand-card/80 backdrop-blur-xl border border-brand-border rounded-2xl p-6 sm:p-8">
          {/* Mode Toggle */}
          <div className="flex bg-brand-dark rounded-lg p-1 mb-6">
            <button
              onClick={() => { setMode("login"); setError(""); }}
              className={`flex-1 py-2 text-sm rounded-md transition-all ${
                mode === "login"
                  ? "bg-brand-card text-white font-semibold shadow"
                  : "text-brand-muted hover:text-white"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => { setMode("signup"); setError(""); }}
              className={`flex-1 py-2 text-sm rounded-md transition-all ${
                mode === "signup"
                  ? "bg-brand-card text-white font-semibold shadow"
                  : "text-brand-muted hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name (signup only) */}
            {mode === "signup" && (
              <div>
                <label className="block text-xs text-brand-muted mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-brand-muted/40 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/20 transition-all"
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs text-brand-muted mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-brand-muted/40 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/20 transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs text-brand-muted mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-brand-muted/40 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/20 transition-all"
              />
            </div>

            {/* Referral (signup only) */}
            {mode === "signup" && (
              <div>
                <label className="block text-xs text-brand-muted mb-1.5">
                  Referral Code{" "}
                  <span className="text-brand-muted/40">(optional — get +1 bonus credit)</span>
                </label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="ROAST-XXXXXXXX"
                  className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-brand-muted/40 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/20 transition-all font-mono"
                />
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="p-3 bg-brand-red/10 border border-brand-red/30 rounded-lg text-brand-red text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-brand-orange to-brand-red text-white font-bold rounded-lg hover:shadow-lg hover:shadow-brand-orange/25 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {mode === "login" ? "Signing in..." : "Creating account..."}
                </>
              ) : (
                <>
                  {mode === "login" ? "💀 Sign In" : "🔥 Create Account & Get 2 Free Roasts"}
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-brand-border/50" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-brand-card px-3 text-xs text-brand-muted/50">
                or
              </span>
            </div>
          </div>

          {/* Quick actions */}
          <div className="text-center">
            <a
              href="/"
              className="text-sm text-brand-muted hover:text-white transition-colors"
            >
              ← Back to home
            </a>
          </div>
        </div>

        {/* Terms */}
        <p className="text-center text-xs text-brand-muted/30 mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="shimmer w-48 h-8 rounded-lg" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
