"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        setError(loginError.message);
        return;
      }

      router.push("/households");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen bg-[#fafaf6]">

      {/* Left Section */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#174c38] p-12 text-white lg:flex">

        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-bold text-[#174c38]">
            S
          </div>

          <span className="text-2xl font-semibold tracking-tight">
            saakshi<span className="text-[#a9c4a2]">.</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">

          <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-[#b6cbb8]">
            Welcome back
          </p>

          <h1 className="text-5xl leading-tight font-semibold tracking-tight">
            Clarity starts
            <span className="block text-[#b6cbb8]">
              with trust.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-white/70">
            Your household finances, shared contributions,
            and important records — all in one place.
            Pick up right where you left off.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Access your household workspace",
              "Keep track of shared expenses",
              "Stay updated on contributions",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2
                  size={19}
                  className="text-[#b6cbb8]"
                />
                <span className="text-sm text-white/85">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/50">
          Shared expenses. Clear agreements.
        </p>

        {/* Decorative Circles */}
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-white/[0.04]" />

      </section>

      {/* Right Section */}
      <section className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <Link
            href="/"
            className="mb-12 flex items-center justify-center gap-2 lg:hidden"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174c38] font-bold text-white">
            <span className="text-lg font-semibold">स</span>
            </div>

            <span className="text-2xl font-semibold text-[#183c2e]">
              saakshi<span className="text-[#8b9c78]">.</span>
            </span>
          </Link>

          {/* Heading */}
          <div className="mb-9">

            <p className="text-sm font-medium text-[#789079]">
              WELCOME BACK TO SAAKSHI
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#193d2e] sm:text-4xl">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#899388]">
              Welcome back! Enter your details to continue.
            </p>

          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#405747]"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 w-full rounded-xl border border-[#e1e6dd] bg-white px-4 text-sm text-[#294b3c] outline-none transition placeholder:text-[#adb5aa] focus:border-[#548267] focus:ring-4 focus:ring-[#548267]/10"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">

                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-[#405747]"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#548267] transition hover:text-[#174c38] hover:underline"
                >
                  Forgot password?
                </Link>

              </div>

              <div className="relative">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 w-full rounded-xl border border-[#e1e6dd] bg-white px-4 pr-12 text-sm text-[#294b3c] outline-none transition placeholder:text-[#adb5aa] focus:border-[#548267] focus:ring-4 focus:ring-[#548267]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-[#89968a] hover:text-[#174c38]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">

              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-[#174c38]"
              />

              <label
                htmlFor="rememberMe"
                className="cursor-pointer text-sm text-[#899388]"
              >
                Remember me
              </label>

            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#174c38] px-6 text-sm font-semibold text-white transition hover:bg-[#103b2b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={17} />
                </>
              )}
            </button>

          </form>

          {/* Security Note */}
          <div className="mt-7 flex items-start gap-2 text-xs leading-5 text-[#899388]">

            <ShieldCheck
              size={17}
              className="mt-0.5 shrink-0 text-[#548267]"
            />

            Your account is protected by Supabase authentication.

          </div>

          {/* Signup Link */}
          <p className="mt-8 text-center text-sm text-[#899388]">
            Don't have an account?{" "}

            <Link
              href="/signup"
              className="font-semibold text-[#174c38] hover:underline"
            >
              Create an account
            </Link>
          </p>

        </div>

      </section>

    </main>
  );
}
