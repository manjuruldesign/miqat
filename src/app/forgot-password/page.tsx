"use client";

import { useState } from "react";
import Link from "next/link";
import { Sms, Lock, Eye, EyeSlash, ArrowLeft, ArrowRight, TickCircle } from "@/lib/iconsax";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { CenteredAuthLayout, FeaturedIcon } from "@/components/auth/centered-auth-layout";
import { OtpInput } from "@/components/auth/otp-input";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Step = "request" | "verify" | "reset" | "success";

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [step, setStep] = useState<Step>("request");

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [resetting, setResetting] = useState(false);

  async function handleRequestEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setEmailError("Enter your email.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError("Enter a valid email.");
      return;
    }

    setEmailError(undefined);
    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false },
    });
    setSending(false);

    if (error) {
      setEmailError("No account found with this email.");
      return;
    }

    setStep("verify");
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length < 5) return;

    setVerifying(true);
    setOtpError(false);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otp,
      type: "email",
    });
    setVerifying(false);

    if (error) {
      setOtpError(true);
      return;
    }

    setStep("reset");
  }

  async function handleResend() {
    setResending(true);
    await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false } });
    setResending(false);
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords don't match. Please try again.");
      return;
    }

    setPasswordError(undefined);
    setResetting(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setResetting(false);

    if (error) {
      setPasswordError(error.message);
      return;
    }

    setStep("success");
  }

  if (step === "verify") {
    return (
      <CenteredAuthLayout>
        <FeaturedIcon>
          <Sms variant="Bold" size={28} color="var(--color-brand-500, #89122e)" />
        </FeaturedIcon>

        <div className="flex w-full flex-col items-center gap-2 text-center tracking-[var(--tracking-regular)]">
          <h1 className="w-full text-[length:var(--text-display-sm)] leading-[var(--leading-display-sm)] font-medium text-[#0c0a20]">
            Verify your email
          </h1>
          <p className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] text-[#6d6c79]">
            We sent a 5-digit code to {email}. Enter it below to continue.
          </p>
        </div>

        <form onSubmit={handleVerify} className="flex w-full flex-col items-center gap-6">
          <OtpInput
            value={otp}
            onChange={(v) => {
              setOtp(v);
              if (otpError) setOtpError(false);
            }}
            error={otpError}
            disabled={verifying}
          />
          {otpError && (
            <p className="w-full text-center text-[length:var(--text-sm,14px)] text-[var(--color-error-500)]">
              That code isn't right. Check it and try again.
            </p>
          )}

          <div className="flex w-full flex-col items-center gap-6">
            <button
              type="submit"
              disabled={verifying || otp.length < 5}
              className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-brand-500,#89122e)] px-5 py-4 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#f9d4cc] disabled:text-white disabled:opacity-100 disabled:shadow-none disabled:hover:bg-[#f9d4cc]"
            >
              {verifying ? "Verifying…" : "Verify code"}
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-[#181b25] disabled:opacity-60"
            >
              {resending ? "Sending…" : "Send the code again"}
            </button>
          </div>
        </form>
      </CenteredAuthLayout>
    );
  }

  if (step === "reset") {
    return (
      <CenteredAuthLayout>
        <FeaturedIcon>
          <Lock variant="Bold" size={28} color="var(--color-brand-500, #89122e)" />
        </FeaturedIcon>

        <div className="flex w-full flex-col items-center gap-2 text-center tracking-[var(--tracking-regular)]">
          <h1 className="w-full text-[length:var(--text-display-sm)] leading-[var(--leading-display-sm)] font-medium text-[#0c0a20]">
            Set a new password
          </h1>
          <p className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] text-[#6d6c79]">
            Your new password must be different from your previous ones.
          </p>
        </div>

        <form onSubmit={handleReset} className="flex w-full flex-col items-center gap-6">
          <div className="flex w-full flex-col items-start gap-3">
            <Input
              label="New password"
              id="newPassword"
              type={showNewPassword ? "text" : "password"}
              placeholder="Enter a new password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordError) setPasswordError(undefined);
              }}
              leadingIcon={<Lock variant="Bulk" size={20} color="currentColor" />}
              trailingIcon={
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                  className="flex"
                >
                  {showNewPassword ? (
                    <Eye variant="Bulk" size={20} color="currentColor" />
                  ) : (
                    <EyeSlash variant="Bulk" size={20} color="currentColor" />
                  )}
                </button>
              }
              error={passwordError && newPassword !== confirmPassword ? passwordError : undefined}
            />
            <Input
              label="Confirm new password"
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Enter the new password again"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordError) setPasswordError(undefined);
              }}
              leadingIcon={<Lock variant="Bulk" size={20} color="currentColor" />}
              trailingIcon={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="flex"
                >
                  {showConfirmPassword ? (
                    <Eye variant="Bulk" size={20} color="currentColor" />
                  ) : (
                    <EyeSlash variant="Bulk" size={20} color="currentColor" />
                  )}
                </button>
              }
              error={passwordError}
            />
          </div>

          <button
            type="submit"
            disabled={resetting || !newPassword || !confirmPassword}
            className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-brand-500,#89122e)] hover:bg-[#750d2e] px-5 py-4 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#f9d4cc] disabled:text-white disabled:opacity-100 disabled:shadow-none disabled:hover:bg-[#f9d4cc]"
          >
            {resetting ? "Resetting…" : "Reset password"}
          </button>
        </form>
      </CenteredAuthLayout>
    );
  }

  if (step === "success") {
    return (
      <CenteredAuthLayout maxWidthClassName="max-w-[420px]">
        <FeaturedIcon tone="success">
          <TickCircle variant="Bold" size={28} color="#5a7d12" />
        </FeaturedIcon>

        <div className="flex w-full flex-col items-center gap-2 text-center tracking-[var(--tracking-regular)]">
          <h1 className="w-full text-[length:var(--text-display-sm)] leading-[var(--leading-display-sm)] font-medium whitespace-nowrap text-[#0c0a20]">
            Password reset
          </h1>
          <p className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] text-[#6d6c79]">
            Your password is changed. You can now log in with the new one.
          </p>
        </div>

        <Link
          href="/login"
          className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-brand-500,#89122e)] px-5 py-4 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-white transition-opacity hover:opacity-90"
        >
          Go to login
          <ArrowRight variant="Linear" size={20} color="currentColor" />
        </Link>
      </CenteredAuthLayout>
    );
  }

  return (
    <CenteredAuthLayout>
      <FeaturedIcon>
        <Lock variant="Bold" size={28} color="var(--color-brand-500, #89122e)" />
      </FeaturedIcon>

      <div className="flex w-full flex-col items-center gap-2 text-center tracking-[var(--tracking-regular)]">
        <h1 className="w-full text-[length:var(--text-display-sm)] leading-[var(--leading-display-sm)] font-medium text-[#0c0a20]">
          Forgot your password?
        </h1>
        <p className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] text-[#6d6c79]">
          No worries. Enter your account email and we'll send a reset code.
        </p>
      </div>

      <form
        onSubmit={handleRequestEmail}
        noValidate
        className="flex w-full flex-col items-center gap-6"
      >
        <Input
          label="Email"
          id="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(undefined);
          }}
          leadingIcon={<Sms variant="Bulk" size={20} color="currentColor" />}
          error={emailError}
        />

        <div className="flex w-full flex-col items-center gap-6">
          <button
            type="submit"
            disabled={sending || !email.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-brand-500,#89122e)] px-5 py-4 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#f9d4cc] disabled:text-white disabled:opacity-100 disabled:shadow-none disabled:hover:bg-[#f9d4cc]"
          >
            {sending ? "Sending…" : "Send reset code"}
          </button>
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-[#181b25]"
          >
            <ArrowLeft variant="Linear" size={20} color="currentColor" />
            Back to login
          </Link>
        </div>
      </form>
    </CenteredAuthLayout>
  );
}
