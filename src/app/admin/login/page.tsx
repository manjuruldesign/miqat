"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M2.5 5.833c0-.92.746-1.666 1.667-1.666h11.666c.92 0 1.667.746 1.667 1.666v8.334c0 .92-.746 1.666-1.667 1.666H4.167c-.92 0-1.667-.746-1.667-1.666V5.833Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="m3.333 5.833 5.721 4.001a1.667 1.667 0 0 0 1.912 0l5.721-4.001"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3.333" y="8.333" width="13.333" height="8.333" rx="1.667" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.25 8.333V6.25a3.75 3.75 0 1 1 7.5 0v2.083" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="12.5" r="1.25" fill="currentColor" />
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  if (!open) {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M2.5 10s2.917-5.833 7.5-5.833S17.5 10 17.5 10s-2.917 5.833-7.5 5.833S2.5 10 2.5 10Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="10" cy="10" r="2.083" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M2.5 10s2.917-5.833 7.5-5.833c1.52 0 2.85.439 3.976 1.063M17.5 10s-1.044 2.093-2.955 3.642M8.182 8.182a2.083 2.083 0 1 0 2.946 2.946"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M3.333 3.333 16.667 16.667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function MiqatLogo() {
  return (
    <div className="flex flex-col items-center gap-0.5 text-[#dc696e]">
      <span className="font-serif text-xl leading-none" dir="rtl">
        ميقات
      </span>
      <span className="text-sm font-semibold tracking-[0.3em]">MIQAT</span>
    </div>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f3e4da] px-6 py-16">
      {/* Backdrop: warm sky + soft cloud bands, standing in for the Figma
          background photo (not fetchable from this environment — see note). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, #f7e3d6 0%, #f1d6cb 45%, #e9c3c2 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-60"
        style={{
          background:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.35) 0px, rgba(255,255,255,0.35) 2px, transparent 2px, transparent 28px)",
        }}
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex w-full max-w-[440px] flex-col items-center gap-6 rounded-[24px] border border-[#f2f5f8] bg-white px-8 py-10 shadow-xl"
      >
        <MiqatLogo />

        <div className="flex w-full flex-col items-center gap-2 text-center">
          <h1 className="w-full text-[30px] font-medium leading-[38px] tracking-[-0.1px] text-[#181b25]">
            Admin sign in
          </h1>
          <p className="w-full text-base leading-6 text-[#525866]">
            Sign in to manage MIQAT&apos;s catalog, orders, and content.
          </p>
        </div>

        <div className="flex w-full flex-col items-start gap-4">
          <div className="flex w-full flex-col items-start gap-1.5">
            <label htmlFor="email" className="w-full text-base font-medium leading-6 text-[#181b25]">
              Email address
            </label>
            <div className="flex w-full items-center gap-2 rounded-full border border-[#e1e4ea] px-6 py-4">
              <span className="text-[#717784]">
                <MailIcon />
              </span>
              <input
                id="email"
                type="email"
                placeholder="admin@miqat.com"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full flex-1 bg-transparent text-base leading-6 text-[#181b25] placeholder:text-[#717784] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex w-full flex-col items-start gap-1.5">
            <label htmlFor="password" className="w-full text-base font-medium leading-6 text-[#181b25]">
              Password
            </label>
            <div className="flex w-full items-center gap-2 rounded-full border border-[#e1e4ea] px-6 py-4">
              <span className="text-[#717784]">
                <LockIcon />
              </span>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full flex-1 bg-transparent text-base leading-6 text-[#181b25] placeholder:text-[#717784] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="text-[#717784]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          <label className="flex w-full items-center gap-2 text-base leading-6 text-[#181b25]">
            <input
              type="checkbox"
              checked={keepSignedIn}
              onChange={(e) => setKeepSignedIn(e.target.checked)}
              className="size-5 rounded-[6px] border border-[#e1e4ea]"
            />
            Keep me signed in
          </label>
        </div>

        {error && <p className="w-full text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#dc696e] px-5 py-4 text-base font-medium text-white transition-opacity disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
