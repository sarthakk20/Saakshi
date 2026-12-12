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

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: `${window.location.origin}/callback?next=/households`,
        },
      });

      if (signupError) {
        setError(signupError.message);
        return;
      }

      // If email confirmation is disabled, a session may be returned.
      if (data.session) {
        router.push("/households");
        router.refresh();
        return;
      }

      // If email confirmation is enabled, ask the user to verify.
      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen bg-[#fafaf6]">
      {/* Left section */}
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
            Better together
          </p>

          <h1 className="text-5xl leading-tight font-semibold tracking-tight">
            Build trust through
            <span className="block text-[#b6cbb8]">shared clarity.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-white/70">
            Keep household expenses organized, record contributions, and make
            shared financial decisions with confidence.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Keep payment evidence organized",
              "Review and agree on shared expenses",
              "Understand everyone's contributions",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 size={19} className="text-[#b6cbb8]" />
                <span className="text-sm text-white/85">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/50">
          Shared expenses. Clear agreements.
        </p>

        {/* Decorative circles */}
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-white/4" />
      </section>

      {/* Right section */}
      <section className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link
            href="/"
            className="mb-12 flex items-center justify-center gap-2 lg:hidden"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174c38] font-bold text-white">
              <span className="text-lg font-semibold">S</span>
            </div>
            <span className="text-2xl font-semibold text-[#183c2e]">
              saakshi<span className="text-[#8b9c78]">.</span>
            </span>
          </Link>

          {success ? (
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e9f2e8] text-[#36734e]">
                <CheckCircle2 size={32} />
              </div>

              <h2 className="mt-7 text-3xl font-semibold text-[#193d2e]">
                Check your email
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#788579]">
                We&apos;ve created your signup request. If email confirmation is
                enabled, follow the verification link sent to{" "}
                <strong className="text-[#365443]">{email}</strong> to activate
                your account.
              </p>

              <Link
                href="/login"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-[#174c38] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#103b2b]"
              >
                Continue to login
                <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-9">
                <p className="text-sm font-medium text-[#789079]">
                  GET STARTED WITH SAAKSHI
                </p>

                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#193d2e] sm:text-4xl">
                  Create your account
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#899388]">
                  Start managing shared household expenses with clarity.
                </p>
              </div>

              <form onSubmit={handleSignup} className="space-y-5">
                {/* Full name */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-medium text-[#405747]"
                  >
                    Full name
                  </label>

                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="h-12 w-full rounded-xl border border-[#e1e6dd] bg-white px-4 text-sm text-[#294b3c] outline-none transition placeholder:text-[#adb5aa] focus:border-[#548267] focus:ring-4 focus:ring-[#548267]/10"
                  />
                </div>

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
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-[#405747]"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimum 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={8}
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
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-[#405747]"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="h-12 w-full rounded-xl border border-[#e1e6dd] bg-white px-4 pr-12 text-sm text-[#294b3c] outline-none transition placeholder:text-[#adb5aa] focus:border-[#548267] focus:ring-4 focus:ring-[#548267]/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      className="absolute top-1/2 right-4 -translate-y-1/2 text-[#89968a] hover:text-[#174c38]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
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

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#174c38] px-6 text-sm font-semibold text-white transition hover:bg-[#103b2b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 flex items-start gap-2 text-xs leading-5 text-[#899388]">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-[#548267]"
                />
                Your account is protected by Supabase authentication.
              </div>

              <p className="mt-8 text-center text-sm text-[#899388]">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#174c38] hover:underline"
                >
                  Log in
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
