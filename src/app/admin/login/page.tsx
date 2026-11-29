"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";
import { MailIcon, LockIcon, EyeIcon, EyeSlashIcon, MiqatLogo } from "@/components/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Generic copy for Supabase's "Invalid login credentials" (and similarly
 * opaque auth) errors — matches the Figma "Incorrect credentials" state
 * exactly rather than surfacing Supabase's raw error string.
 */
const INCORRECT_CREDENTIALS_MESSAGE = "Incorrect email or password. Please try again.";

interface FieldErrors {
  email?: string;
  password?: string;
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  // "Signed out" toast — shown once after `/admin/login?loggedOut=1` (the
  // redirect a future sign-out action lands on). Read lazily from the URL
  // on first render rather than in an effect, since this is deriving
  // initial state, not reacting to an external change.
  const [showSignedOutToast, setShowSignedOutToast] = useState(
    () => searchParams.get("loggedOut") === "1"
  );

  // Drop the query param from the URL once shown, so a refresh doesn't
  // re-trigger it. This is a genuine side effect (not state derivation),
  // so it stays in an effect.
  useEffect(() => {
    if (searchParams.get("loggedOut") === "1") {
      router.replace("/admin/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!email.trim()) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_RE.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
    }
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const errors = validate();
    if (errors.email || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    const supabase = createClient({ persistSession: keepSignedIn });
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);

    if (error) {
      setFieldErrors({ password: INCORRECT_CREDENTIALS_MESSAGE });
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f3e4da] px-4 py-10 sm:px-6 sm:py-16">
      {/* Backdrop: warm sky + soft cloud bands, standing in for the Figma
          background photo (figma.com asset downloads are blocked in this
          sandbox — see the icons.tsx note for the same constraint). */}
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

      {showSignedOutToast && (
        <div className="absolute top-6 right-4 z-20 sm:top-10 sm:right-10">
          <Alert
            status="success"
            size="large"
            title="You've logged out"
            description="See you soon. Sign in again whenever you're ready."
            onDismiss={() => setShowSignedOutToast(false)}
          />
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 flex w-full flex-col items-center gap-5 rounded-[var(--radius-4xl)] border border-[var(--color-border-subtle)] bg-white p-6 shadow-xl sm:max-w-[440px] sm:gap-6 sm:px-8 sm:py-10"
      >
        <MiqatLogo />

        <div className="flex w-full flex-col items-center gap-2 text-center">
          <h1 className="w-full text-[length:var(--text-display-sm)] leading-[var(--leading-display-sm)] font-medium tracking-[var(--tracking-regular)] text-[var(--color-text-primary)]">
            Admin sign in
          </h1>
          <p className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] text-[var(--color-text-secondary)]">
            Sign in to manage MIQAT&apos;s catalog, orders, and content.
          </p>
        </div>

        <div className="flex w-full flex-col items-start gap-4">
          <Input
            label="Email address"
            id="email"
            type="email"
            placeholder="admin@miqat.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }));
            }}
            leadingIcon={<MailIcon />}
            error={fieldErrors.email}
          />

          <Input
            label="Password"
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }));
            }}
            leadingIcon={<LockIcon />}
            trailingIcon={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="flex"
              >
                {showPassword ? <EyeIcon /> : <EyeSlashIcon />}
              </button>
            }
            error={fieldErrors.password}
          />

          <Checkbox
            checked={keepSignedIn}
            onChange={(e) => setKeepSignedIn(e.target.checked)}
            label="Keep me signed in"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-brand-bg-subtle)] px-5 py-4 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium tracking-[var(--tracking-regular)] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
