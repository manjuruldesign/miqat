"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Sms, Lock, Eye, EyeSlash } from "@/lib/iconsax";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { SplitAuthLayout } from "@/components/auth/split-auth-layout";
import { GoogleGlyph } from "@/components/auth/google-glyph";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INCORRECT_CREDENTIALS_MESSAGE = "Incorrect email or password. Please try again.";

interface FieldErrors {
  email?: string;
  password?: string;
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!email.trim()) errors.email = "Email address is required.";
    else if (!EMAIL_RE.test(email.trim())) errors.email = "Please enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    const supabase = createClient({ persistSession: rememberMe });
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);

    if (error) {
      setFieldErrors({ password: INCORRECT_CREDENTIALS_MESSAGE });
      return;
    }

    router.replace("/");
    router.refresh();
  }

  async function handleGoogle() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/` },
    });
  }

  return (
    <SplitAuthLayout>
      <Image src="/logo-large.png" alt="MIQAT" width={83} height={40} priority unoptimized />

      <div className="flex w-full flex-col items-center gap-2 text-center tracking-[var(--tracking-regular)]">
        <h1 className="w-full text-[length:var(--text-display-sm)] leading-[var(--leading-display-sm)] font-medium text-[#0c0a20]">
          Welcome back
        </h1>
        <p className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] text-[#6d6c79]">
          Log in to continue your thoughtful Islamic lifestyle.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col items-center gap-6">
        <div className="flex w-full flex-col items-start gap-3">
          <Input
            label="Email address"
            id="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }));
            }}
            leadingIcon={<Sms variant="Bulk" size={20} color="currentColor" />}
            error={fieldErrors.email}
          />
          <Input
            label="Password"
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }));
            }}
            leadingIcon={<Lock variant="Bulk" size={20} color="currentColor" />}
            trailingIcon={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="flex"
              >
                {showPassword ? (
                  <Eye variant="Bulk" size={20} color="currentColor" />
                ) : (
                  <EyeSlash variant="Bulk" size={20} color="currentColor" />
                )}
              </button>
            }
            error={fieldErrors.password}
          />
        </div>

        <div className="flex w-full items-center justify-between">
          <Checkbox
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            label="Remember me"
          />
          <Link href="/forgot-password" className="text-[16px] font-medium text-black">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-brand-bg-subtle,#dc696e)] px-5 py-4 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>

        <p className="flex items-center justify-center gap-3 text-[16px]">
          <span className="text-[#6d6c79]">Don&apos;t have an account?</span>
          <Link href="/signup" className="font-medium text-[#0c0a20]">
            Sign up
          </Link>
        </p>

        <div className="flex w-full items-center justify-center gap-3">
          <div className="h-0 w-full border-t border-[var(--color-border-default)]" />
          <p className="shrink-0 text-[14px] text-[#85848f]">OR</p>
          <div className="h-0 w-full border-t border-[var(--color-border-default)]" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border-default)] bg-white px-5 py-4 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] transition-opacity hover:opacity-90"
        >
          <GoogleGlyph />
          Continue with Google
        </button>
      </form>
    </SplitAuthLayout>
  );
}
